#!/usr/bin/env bash
# Stage a checksum-pinned snapshot of binji/wasm-clang for static hosting.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p dist/wasm/assets
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
while read -r hash file; do
  if [[ -n "${WASM_SOURCE:-}" ]]; then
    cp "$WASM_SOURCE/$file" "$tmp/$file"
  else
    curl --fail --location --retry 3 "https://raw.githubusercontent.com/binji/wasm-clang/648c4a89997a351eef75cdaec3ef5b89d4937dec/$file" -o "$tmp/$file"
  fi
  echo "$hash  $tmp/$file" | sha256sum --check
  if [[ "$file" == shared.js ]]; then
    cp "$tmp/$file" dist/wasm/assets/
  else
    gzip -nc "$tmp/$file" > "dist/wasm/assets/$file.gz"
  fi
done <<'HASHES'
4de0be862bda1a7571c1f0632abe3c62c47a56e734cc6b703155805a4b160b1c  shared.js
2a466f0e990329d3230b869d04fc20803eae96a7feb3a3f6c93e25a77b8aed1d  clang
36419ed202011765222098d7701218378b67f634d50f0a4625059ae2c9860f48  lld
2c72ee42bd9430029dda8c6bafc9f37143f6fe88d5f1ea950a70259ab748bcfe  memfs
2435a7b549af30c2be7ec249c405bc2e911ab0c6003012f0909ec3c131bff867  sysroot.tar
HASHES
