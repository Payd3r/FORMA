#!/usr/bin/env bash
# Screenshot REALE dello schermo dell'iPhone (barra di stato, blur, overlay) via USB.
# Stampa solo il percorso del PNG (output/iphone/screen.png, sovrascritto). Uso: screen.sh [nome]
set -uo pipefail
ROOT="$(git rev-parse --show-toplevel)"; . "$ROOT/.claude/scripts/iphone/config.sh"
export LD_LIBRARY_PATH="$HOME/.local/lib:${LD_LIBRARY_PATH:-}" PATH="$HOME/.local/bin:$PATH"
PMD="$ROOT/.claude/tools/pmd3/bin/pymobiledevice3"
OUT="$ROOT/output/iphone/${1:-screen}.png"
mkdir -p "$ROOT/output/iphone"
seen() { [ -n "$(timeout 8 idevice_id -l 2>/dev/null)" ]; }
for try in 1 2 3; do
  seen && break
  sudo -n systemctl restart usbmuxd 2>/dev/null
  for _ in 1 2 3 4 5 6; do sleep 3; seen && break; done
done
seen || { echo "ERRORE: iPhone non visibile (cavo su USB 3.0, telefono sbloccato, «Autorizza»)" >&2; exit 1; }
rm -f "$OUT"
timeout 90 "$PMD" developer dvt screenshot "$OUT" >/dev/null 2>"$ROOT/output/iphone/.screen.err" || true
if [ ! -s "$OUT" ]; then
  echo "ERRORE: screenshot fallito: $(grep -iE 'error|locked|password|developer' "$ROOT/output/iphone/.screen.err" | tail -1 | cut -c1-160)" >&2
  exit 1
fi
echo "$OUT"
