#!/usr/bin/env bash
# Collaudo compatto sul telefono REALE: naviga (SPA, senza reload) a ogni path e stampa l'audit in 1 riga/route.
# Uso: check.sh /tasks /projects ...   (solo letture: nessuna azione distruttiva)
D="$(dirname "$0")"
for p in "$@"; do
  timeout 30 "$D/dbg.sh" eval "history.pushState({},'','$p');dispatchEvent(new PopStateEvent('popstate'));'ok'" >/dev/null 2>&1
  sleep 2.5
  echo "== $p"
  timeout 40 "$D/dbg.sh" audit 2>&1 | python3 -c "import sys,json
try:
 a=json.loads(sys.stdin.read())
 print(json.dumps({k:a[k] for k in ('url','overflowX','tapUnder44','inputUnder16px')}, ensure_ascii=False))
except Exception as e: print('ERR',e)"
done
