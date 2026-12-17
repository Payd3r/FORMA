#!/usr/bin/env bash
# scroll-test.sh [--notabs] /route ... : per route (e ogni tab) scroller, compattazione header, sticky, gap vs nav,
# swipe verticale/obliquo (prevented>0 = touchmove annullato = scroll nativo bloccato). 1 riga per caso.
D="$(cd "$(dirname "$0")" && pwd)"; NT=false
[ "$1" = "--notabs" ] && NT=true && shift
R=$(printf "'%s'," "$@")
TMP="${TMPDIR:-/tmp}/scroll-test-$$.js"
{ echo "const ROUTES=[${R}];const NOTABS=$NT;"; cat "$D/scroll-test.js"; } > "$TMP"
DBG_T=380 timeout 400 "$D/qa.sh" "$(cat "$TMP")" 2>&1 | python3 -c "import sys;print(sys.stdin.read().replace('\\\\n','\n'))"
