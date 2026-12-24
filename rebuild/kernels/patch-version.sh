#!/usr/bin/env bash
set -euo pipefail

source_dir="${1:?usage: patch-version.sh <source_dir>}"
patch_file="${2:-}"

# 1. Coba apply .patch jika tersedia
if [[ -n "$patch_file" && -f "$patch_file" ]]; then
  if git -C "$source_dir" apply --check "$patch_file" 2>/dev/null; then
    git -C "$source_dir" apply "$patch_file"
    echo "Applied patch: $patch_file"
  else
    echo "WARN: $patch_file tidak cocok dengan upstream, beralih ke patch pola."
  fi
fi

# 2. Pastikan watermark tkg hilang dari localversion.10-pkgrel
find "$source_dir" -maxdepth 3 \( -name "PKGBUILD" -o -name "prepare" -o -name "*.sh" \) -type f | while read -r f; do
  if grep -q "localversion\.10-pkgrel" "$f"; then
    sed -i '/local _tkg_watermark=""/d' "$f"
    sed -i '/_tkg_watermark="tkg-"/d' "$f"
    sed -i 's/\${_tkg_watermark}//g' "$f"
    sed -i 's/-\$pkgrel-tkg-/-\$pkgrel-/g' "$f"
    sed -i 's/-${pkgrel}-tkg-/-${pkgrel}-/g' "$f"
    echo "Cleaned tkg tag in: $f"
  fi
done

# 3. Hilangkan -dirty pada scripts/setlocalversion jika src/ sudah diekstrak
for slv in "${source_dir}"/src/*/scripts/setlocalversion; do
  [[ -f "$slv" ]] || continue
  sed -i 's/-dirty//g' "$slv"
  echo "Cleaned -dirty in: $slv"
done