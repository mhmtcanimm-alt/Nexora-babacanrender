#!/usr/bin/env bash
# Tek komut: tek makinede her şey (parçalı + birleştirme).
set -euo pipefail
cd "$(dirname "$0")/.."
./render/render_chunks.sh
./render/merge.sh
