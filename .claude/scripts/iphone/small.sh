#!/usr/bin/env bash
# small.sh [/route] : elenca (tutti, raggruppati) i target <44px visibili con classi; naviga SPA se dato route.
D="$(cd "$(dirname "$0")" && pwd)"
R="$1"; NAV=""
[ -n "$R" ] && NAV="history.pushState({},'','$R');dispatchEvent(new PopStateEvent('popstate'));await Q.sleep(2500);"
"$D/qa.sh" "$NAV
const sel='button,a,[role=button],[role=tab],[role=checkbox],[role=switch],[role=menuitem],select,input:not([type=hidden]),textarea,summary';
const m=new Map();
for(const e of Q.\$\$(sel)){ if(!Q.vis(e)||e.closest('[inert],[aria-hidden=true]'))continue; const r=e.getBoundingClientRect(); if(r.width>=44&&r.height>=44)continue;
 const a=getComputedStyle(e,'::after'); if(a&&a.content!=='none'&&parseFloat(a.width)>=44&&parseFloat(a.height)>=44)continue;
 const k=e.tagName+'.'+(e.className||'').toString().split(' ').slice(0,6).join('.')+' '+Math.round(r.width)+'x'+Math.round(r.height);
 m.get(k)?m.get(k).n++:m.set(k,{n:1,t:(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,25)}); }
return [...m].map(([k,v])=>v.n+'x '+k+' \"'+v.t+'\"').join('\n')+'\nURL '+location.pathname;" 2>&1 | tail -40 | sed "s/\\\\n/\n/g" | cut -c1-230
