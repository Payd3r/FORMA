#!/usr/bin/env python3
"""Screenshot della tab visibile sull'iPhone reale (serve ios-inspect.sh in esecuzione).
Uso: .claude/tools/pmd3/bin/python .claude/scripts/iphone/cdp-shot.py [out.png]"""
import asyncio, base64, json, sys, urllib.request
import websockets

async def main(out):
    tabs = json.load(urllib.request.urlopen("http://localhost:9222/json", timeout=5))
    for t in tabs:  # la tab visibile è l'unica che riporta il viewport
        async with websockets.connect(t["webSocketDebuggerUrl"], max_size=50_000_000) as ws:
            await ws.send(json.dumps({"id": 1, "method": "Page.captureScreenshot", "params": {"format": "png"}}))
            r = json.loads(await asyncio.wait_for(ws.recv(), 20))
            if "result" in r:
                open(out, "wb").write(base64.b64decode(r["result"]["data"]))
                print(f"{t['url']} -> {out}")
                return
    sys.exit("nessuna tab visibile con viewport: apri la pagina sul telefono (sbloccato)")

asyncio.run(main(sys.argv[1] if len(sys.argv) > 1 else "output/iphone/device.png"))
