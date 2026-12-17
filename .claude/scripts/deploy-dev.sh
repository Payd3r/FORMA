#!/usr/bin/env bash
# Rebuild the PWA and copy it into the running nginx container (no image rebuild) for quick phone tests.
# Then clear the old service worker on the phone so the next load picks the new build.
set -euo pipefail
cd "$(dirname "$0")/../.."
npx vite build 2>&1 | tail -3
docker cp dist/. fitness-pwa:/usr/share/nginx/html/
.claude/scripts/iphone/dbg.sh --url-contains forma.andrea-mauri eval "(async()=>{const r=await navigator.serviceWorker.getRegistrations();for(const x of r)await x.unregister();for(const k of await caches.keys())await caches.delete(k);location.reload();return 'sw cleared'})()" | tail -1
