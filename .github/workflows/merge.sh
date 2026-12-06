#!/usr/bin/env bash
# Parçaları + sesi birleştirip out/final.mp4 üretir. (ffmpeg gerekir)
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p out
[ -s out/audio.aac ] || npx remotion render src/index.ts Main out/audio.aac --codec=aac ${BROWSER:+--browser-executable=$BROWSER} --log=warn
ls out/chunks/part_*.mp4 | sort | sed "s|^|file '$PWD/|; s|$|'|" > out/chunks/list.txt
ffmpeg -y -f concat -safe 0 -i out/chunks/list.txt -i out/audio.aac -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest out/final.mp4
echo "Hazır: out/final.mp4"
