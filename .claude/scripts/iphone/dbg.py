#!/usr/bin/env python3
"""Debug compatto dell'iPhone reale via CDP (serve il server CDP su :9222, lo avvia dbg.sh).
Comandi:
  tabs                      elenco tab (url)
  console [sec] [--reload]  errori/warn/console + richieste fallite per <sec> (default 6); output deduplicato
  eval '<js>'               valuta JS nella pagina, stampa il risultato JSON
  audit                     controlli iOS: safe-area, overflow-x, tap target <44px, input <16px, standalone, viewport
Uso: dbg.py [--url-contains STR] <comando> ..."""
import asyncio, json, sys, urllib.request, collections
import websockets

AUDIT_JS = r"""(()=>{const q=(s)=>[...document.querySelectorAll(s)];const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
const d=document.createElement('div');d.style.cssText='position:fixed;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.appendChild(d);const cs=getComputedStyle(d);const safe=[cs.paddingTop,cs.paddingRight,cs.paddingBottom,cs.paddingLeft];d.remove();
const sel=e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'')+((e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,18)?' "'+(e.getAttribute('aria-label')||e.textContent).trim().slice(0,18)+'"':'');
const small=q('a,button,[role=button],input,select,textarea,[role=tab]').filter(vis).filter(e=>!e.classList.contains('sr-only')&&!e.classList.contains('tap-44')).filter(e=>{const r=e.getBoundingClientRect();return r.width<44||r.height<44}).map(sel);
const smallInp=q('input:not([type=checkbox]):not([type=radio]),select,textarea').filter(vis).filter(e=>parseFloat(getComputedStyle(e).fontSize)<16).map(sel);
const over=q('body *').filter(vis).filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+1&&getComputedStyle(e).position!=='fixed'}).slice(0,8).map(sel);
const m=document.querySelector('meta[name=viewport]');
return{url:location.pathname,vp:[innerWidth,innerHeight],dpr:devicePixelRatio,standalone:navigator.standalone===true||matchMedia('(display-mode:standalone)').matches,dark:matchMedia('(prefers-color-scheme:dark)').matches,reducedMotion:matchMedia('(prefers-reduced-motion:reduce)').matches,safeTRBL:safe,viewport:m&&m.content,scrollX:document.documentElement.scrollWidth>innerWidth+1,overflowX:over,tapUnder44:{n:small.length,ex:small.slice(0,8)},inputUnder16px:{n:smallInp.length,ex:smallInp.slice(0,5)},imgNoAlt:q('img:not([alt])').length,sw:'serviceWorker' in navigator}})()"""

def pick(url_contains):
    tabs = json.load(urllib.request.urlopen("http://localhost:9222/json", timeout=5))
    tabs = [t for t in tabs if t.get("webSocketDebuggerUrl")]
    if url_contains:
        tabs = [t for t in tabs if url_contains in t.get("url", "")]
    if not tabs: sys.exit("nessuna tab: apri l'app/PWA sul telefono (sbloccato)")
    return tabs

class Cdp:
    def __init__(s, ws): s.ws, s.i, s.ev = ws, 0, []
    async def call(s, method, params=None, t=15):
        s.i += 1; n = s.i
        await s.ws.send(json.dumps({"id": n, "method": method, "params": params or {}}))
        while True:
            r = json.loads(await asyncio.wait_for(s.ws.recv(), t))
            if r.get("id") == n: return r
            s.ev.append(r)

async def evaluate(c, js):
    r = await c.call("Runtime.evaluate", {"expression": js, "returnByValue": True, "awaitPromise": True, "userGesture": True}, t=float(__import__("os").environ.get("DBG_T","15")))
    res = r.get("result", {})
    if "exceptionDetails" in res or "error" in r: return {"error": (res.get("exceptionDetails") or r["error"])}
    return res.get("result", {}).get("value")

async def run(args, url_contains):
    cmd = args[0] if args else "tabs"
    tabs = pick(url_contains)
    if cmd == "tabs":
        for t in tabs: print(t.get("url"), "|", t.get("title", "")[:40])
        return
    # tab con viewport reale (visibile): provale in ordine
    for t in tabs:
        async with websockets.connect(t["webSocketDebuggerUrl"], max_size=50_000_000) as ws:
            c = Cdp(ws)
            try:
                v = await evaluate(c, "document.visibilityState")
            except Exception: continue
            if v != "visible" and len(tabs) > 1: continue
            if cmd == "eval":
                print(json.dumps(await evaluate(c, args[1]), ensure_ascii=False)); return
            if cmd == "audit":
                print(json.dumps(await evaluate(c, AUDIT_JS), ensure_ascii=False, separators=(",", ":"))); return
            if cmd == "console":
                secs = float(next((a for a in args[1:] if a.replace(".", "").isdigit()), 6))
                for m in ("Console.enable", "Network.enable", "Runtime.enable"):
                    await c.call(m)
                if "--reload" in args: await c.call("Page.reload", {"ignoreCache": True})
                loop = asyncio.get_event_loop(); end = loop.time() + secs
                while loop.time() < end:
                    try: c.ev.append(json.loads(await asyncio.wait_for(ws.recv(), max(0.1, end - loop.time()))))
                    except asyncio.TimeoutError: break
                seen = collections.OrderedDict()
                for e in c.ev:
                    m, p = e.get("method", ""), e.get("params", {})
                    line = None
                    if m == "Console.messageAdded":
                        x = p["message"]
                        if x.get("level") in ("error", "warning") or x.get("type") == "assert":
                            line = f'{x["level"].upper()} {x.get("text","")[:200]} @{(x.get("url") or "").split("/")[-1]}:{x.get("line","")}'
                    elif m == "Network.loadingFailed":
                        line = f'NETFAIL {p.get("errorText","")} {p.get("requestId","")}'
                    elif m == "Network.responseReceived" and p["response"].get("status", 200) >= 400:
                        line = f'HTTP{p["response"]["status"]} {p["response"]["url"][:120]}'
                    elif m == "Runtime.exceptionThrown":
                        line = "EXC " + json.dumps(p.get("exceptionDetails", {}).get("text", ""))[:200]
                    if line: seen[line] = seen.get(line, 0) + 1
                print("\n".join(f"{n}x {l}" if n > 1 else l for l, n in seen.items()) or f"pulito: nessun errore/warn in {secs:g}s")
                return
    sys.exit("nessuna tab visibile con viewport: porta l'app in primo piano sul telefono")

a = sys.argv[1:]; uc = None
if a and a[0] == "--url-contains": uc, a = a[1], a[2:]
asyncio.run(run(a, uc))
