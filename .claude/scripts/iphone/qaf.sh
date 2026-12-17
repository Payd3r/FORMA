#!/usr/bin/env bash
# qaf.sh script.js : come qa.sh ma legge il JS da file e antepone sheet-info.js (sheetInfo()).
D="$(cd "$(dirname "$0")" && pwd)"
exec "$D/qa.sh" "$(cat "$D/sheet-info.js")
$(cat "$1")"
