#!/usr/bin/env bash
# Al Muhdil Karim <null@yuros.org>
set -euo pipefail

source_dirs="${1:?missing source dir}"
target_name="${2:-linux-radova-ikaria}"

# Cari direktori source kernel yang sudah di-extract oleh prepare() linux-tkg
kernel_dirs=""
for d in "${source_dirs}"/src/linux-* "${source_dirs}"/linux-*; do
  if [[ -d "$d" && -f "$d/Makefile" && -f "$d/scripts/setlocalversion" ]]; then
    kernel_dirs="$d"
    break
  fi
done

if [[ -z "$kernel_dirs" ]]; then
  echo "WARN: kernel source dir not found yet; skipping uname post-patch"
  exit 0
fi

# 1. Hilangkan penanda -dirty di setlocalversion milik tree kernel (bukan root linux-tkg)
sed -i 's/-dirty//g' "${kernel_dirs}/scripts/setlocalversion"

# 2. Pastikan tidak ada file localversion* sisa yang memicu suffix tak diinginkan
rm -f "${kernel_dirs}"/localversion*

# 3. Set localversion eksplisit agar uname -r / uname -a mengarah ke identitas Radova
printf '%s\n' "-${target_name}" > "${kernel_dirs}/localversion-radova"