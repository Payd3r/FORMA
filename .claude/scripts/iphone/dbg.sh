#!/usr/bin/env bash
# Debug compatto iPhone reale (USB). Avvia da solo il server CDP in background se serve.
# Uso: dbg.sh tabs | audit | console [sec] [--reload] | eval '<js>'   (opz. prima: --url-contains STR)
ROOT="$(git rev-parse --show-toplevel)"; . "$ROOT/.claude/scripts/iphone/config.sh"
export PATH="$HOME/.local/bin:$PATH"; export LD_LIBRARY_PATH="$HOME/.local/lib:${LD_LIBRARY_PATH:-}"
PY="$ROOT/.claude/tools/pmd3/bin/python"
up() { curl -fs -m 3 http://localhost:9222/json >/dev/null 2>&1; }
if ! up; then
  [ -n "$(timeout 8 idevice_id -l 2>/dev/null)" ] || sudo -n systemctl restart usbmuxd 2>/dev/null
  mkdir -p "$ROOT/output/iphone"
  nohup setsid timeout 1800 "$ROOT/.claude/tools/pmd3/bin/pymobiledevice3" webinspector cdp >"$ROOT/output/iphone/.cdp.log" 2>&1 &
  for _ in $(seq 1 20); do sleep 1; up && break; done
  up || { echo "ERRORE: CDP non parte (Ispezione web ON in Safari>Avanzate, telefono sbloccato). Log: output/iphone/.cdp.log" >&2; exit 1; }
fi
exec timeout 60 "$PY" "$ROOT/.claude/scripts/iphone/dbg.py" "$@"
