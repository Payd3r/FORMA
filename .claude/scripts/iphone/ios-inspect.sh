#!/usr/bin/env bash
# Espone le tab Safari/PWA dell'iPhone collegato via USB come server CDP su http://localhost:9222
# (pymobiledevice3, supporta iOS 17+). Elenco: curl localhost:9222/json — frontend: http://localhost:9222/devtools/inspector.html?ws=localhost:9222/devtools/page/<id>
set -euo pipefail
ROOT="$(git rev-parse --show-toplevel)"; . "$ROOT/.claude/scripts/iphone/config.sh"
export PATH="$HOME/.local/bin:$PATH"; export LD_LIBRARY_PATH="$HOME/.local/lib:${LD_LIBRARY_PATH:-}"
PMD="$ROOT/.claude/tools/pmd3/bin/pymobiledevice3"
[ -x "$PMD" ] || { echo "Manca il venv: python3 -m venv .claude/tools/pmd3 && .claude/tools/pmd3/bin/pip install pymobiledevice3" >&2; exit 1; }
if [ -z "$(timeout 8 idevice_id -l 2>/dev/null || true)" ]; then
  echo "Nessun iPhone: provo a riavviare usbmuxd…" >&2
  sudo -n systemctl restart usbmuxd 2>/dev/null || true; sleep 4
  [ -n "$(timeout 8 idevice_id -l 2>/dev/null || true)" ] || { echo "Ricollega il cavo, sblocca l'iPhone e tocca «Autorizza»." >&2; exit 1; }
fi
echo "CDP su http://localhost:9222 — Ctrl+C per fermare. Tieni Safari/PWA aperta e l'iPhone sbloccato."
exec "$PMD" webinspector cdp
