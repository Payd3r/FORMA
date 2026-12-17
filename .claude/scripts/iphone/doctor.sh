#!/usr/bin/env bash
# Diagnostica dell'ambiente di debug iPhone da Linux. Non modifica nulla.
ROOT="$(git rev-parse --show-toplevel)"; . "$ROOT/.claude/scripts/iphone/config.sh"
export PATH="$HOME/.local/bin:$PATH"; export LD_LIBRARY_PATH="$HOME/.local/lib:${LD_LIBRARY_PATH:-}"
ok(){ printf '  [ok]   %s\n' "$1"; }; no(){ printf '  [--]   %s\n' "$1"; }
echo "== Emulazione (senza telefono) =="
ls -d "$HOME"/.cache/ms-playwright/webkit-2388 >/dev/null 2>&1 && ok "Playwright WebKit 2388" || no "manca: npx -y playwright@1.65.2 install webkit"
echo "== iPhone reale via USB =="
[ -x "$ROOT/.claude/tools/pmd3/bin/pymobiledevice3" ] && ok "venv pymobiledevice3" || no "manca venv: python3 -m venv .claude/tools/pmd3 && .claude/tools/pmd3/bin/pip install pymobiledevice3 websockets"
for b in idevice_id usbmuxd; do
  { command -v "$b" >/dev/null 2>&1 || [ -x "/usr/sbin/$b" ]; } && ok "$b" || no "$b mancante (sudo apt install libimobiledevice-utils usbmuxd)"
done
if command -v idevice_id >/dev/null 2>&1; then
  d="$(timeout 8 idevice_id -l 2>/dev/null)"; [ -n "$d" ] && ok "iPhone collegato: $d" || no "nessun iPhone (sblocca, collega, «Autorizza»)"
fi
echo "Su iPhone: Modalità Sviluppo ON (per lo screenshot) e Ispezione web ON (per CDP)."
