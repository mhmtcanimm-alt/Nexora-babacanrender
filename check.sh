#!/usr/bin/env bash
# Kurulum doğrulaması: 3 test karesi (başlangıç, kar canavarı, kapı) basar.
set -euo pipefail
cd "$(dirname "$0")/.."
GL=${GL:-swangle}
mkdir -p out/check
for f in 60 3120 7237; do npx remotion still src/index.ts Main out/check/frame_$f.png --frame=$f --gl=$GL; done
echo "Tamam: out/check/ içindeki PNG'leri kontrol et"
