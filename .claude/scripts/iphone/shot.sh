#!/usr/bin/env bash
# Screenshot in WebKit con profilo iPhone 15 Pro (393x852 @3x, touch, UA iOS Safari).
# Uso: shot.sh [URL] [nome-file] [--full-page]   → output/iphone/<nome>.png
set -euo pipefail
export PATH="$HOME/.local/bin:$PATH"
ROOT="$(git rev-parse --show-toplevel)"; . "$ROOT/.claude/scripts/iphone/config.sh"
URL="${1:-$APP_URL_LOCAL/}"   # app locale (config.sh)
NAME="${2:-shot-$(date +%H%M%S)}"
EXTRA="${3:-}"
mkdir -p "$ROOT/output/iphone"
OUT="$ROOT/output/iphone/${NAME%.png}.png"
# playwright pinnato: il browser webkit-2388 è quello scaricato da `npx playwright@1.65.2 install webkit`
npx -y playwright@1.65.2 screenshot --device="iPhone 15 Pro" --browser=webkit --wait-for-timeout=1500 $EXTRA "$URL" "$OUT"
echo "$OUT"
