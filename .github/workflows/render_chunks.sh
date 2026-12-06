#!/usr/bin/env bash
# Videoyu parçalara bölerek render eder (birden çok makinede paralel kullanılabilir).
# Kullanım:
#   ./render/render_chunks.sh                 # hepsini sırayla bu makinede render et
#   ./render/render_chunks.sh 3               # sadece 3 numaralı parçayı (0'dan başlar)
# Ortam değişkenleri: GL (swangle|angle|egl), CHUNK (kare/parça, vars. 900), CONC (eşzamanlılık), CRF
set -euo pipefail
cd "$(dirname "$0")/.."
TOTAL=${TOTAL:-14706}; CHUNK=${CHUNK:-900}; GL=${GL:-swangle}; CONC=${CONC:-$(n=$(nproc 2>/dev/null || echo 1); [ $n -gt 4 ] && n=4; echo $n)}; CRF=${CRF:-18}
N=$(( (TOTAL + CHUNK - 1) / CHUNK ))
mkdir -p out/chunks
render_one() {
  local i=$1; local a=$(( i * CHUNK )); local b=$(( a + CHUNK - 1 )); [ $b -ge $TOTAL ] && b=$(( TOTAL - 1 ))
  local f; f=$(printf "out/chunks/part_%03d.mp4" "$i")
  if [ -s "$f" ]; then echo "[atla] $f zaten var"; return; fi
  echo "[render] parça $i  kare $a-$b"
  npx remotion render src/index.ts Main "$f.tmp.mp4" --frames=$a-$b --muted --codec=h264 --crf=$CRF --pixel-format=yuv420p --gl=$GL ${BROWSER:+--browser-executable=$BROWSER} --concurrency=$CONC --log=warn
  mv "$f.tmp.mp4" "$f"
}
if [ $# -ge 1 ]; then render_one "$1"; else for i in $(seq 0 $((N-1))); do render_one "$i"; done; fi
echo "Parça sayısı toplam: $N"
