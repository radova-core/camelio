#!/usr/bin/env bash
# Al Muhdil Karim <null@yuros.org>
set -euo pipefail

source_dirs="${1:?missing source dir}"
target_name="${2:-linux-radova-ikaria}"

kernel_dirs=""
for d in "${source_dirs}"/src/*; do
  if [[ -d "$d" && -f "$d/Makefile" && -f "$d/scripts/setlocalversion" ]]; then
    kernel_dirs="$d"
    break
  fi
done

if [[ -z "$kernel_dirs" ]]; then
  echo "WARN: kernel source dir not found yet; skipping uname post-patch"
  exit 0
fi

sed -i 's/-dirty//g' "${kernel_dirs}/scripts/setlocalversion"
printf '%s\n' "-${target_name}" > "${kernel_dirs}/localversion-radova"