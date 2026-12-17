// Corpo JS per scroll-test.sh (usa Q.*). ROUTES/NOTABS definiti dal wrapper. 1 riga per route/tab.
const lines=[];
const navEl=()=>document.querySelector('nav[aria-label="Navigazione mobile inferiore"]');
const findScroller=()=>{let best=null,ba=0;for(const e of document.querySelectorAll('*')){const c=getComputedStyle(e);if((c.overflowY==='auto'||c.overflowY==='scroll')&&e.scrollHeight>e.clientHeight+4&&Q.vis(e)&&!e.closest('[data-native-sheet],nav')){const r=e.getBoundingClientRect();const a=r.width*r.height;if(a>ba&&r.width>250){ba=a;best=e}}}
  return best||(document.scrollingElement.scrollHeight>innerHeight+4?document.scrollingElement:null)};
const hdr=()=>document.querySelector('[data-page-header]');
const hs=()=>{const h=hdr();if(!h)return null;const r=h.getBoundingClientRect();return [Math.round(r.top),Math.round(r.height),document.documentElement.hasAttribute('data-header-compact')?1:0]};
const sig=()=>location.href+'|'+(hdr()?.textContent||'').slice(0,40);
const setTop=(s,v)=>{ if(s===document.scrollingElement) scrollTo(0,v); else s.scrollTop=v; };
const getTop=(s)=>s===document.scrollingElement?scrollY:s.scrollTop;
async function sw(x1,y1,x2,y2){const t=Q.at(x1,y1);if(!t)return {err:'noel'};let prevented=0,n=0;
  const mk=(x,y)=>new Touch({identifier:1,target:t,clientX:x,clientY:y,pageX:x,pageY:y});
  t.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,composed:true,pointerId:1,pointerType:'touch',isPrimary:true,clientX:x1,clientY:y1,button:0,buttons:1}));
  t.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,cancelable:true,composed:true,touches:[mk(x1,y1)],targetTouches:[mk(x1,y1)],changedTouches:[mk(x1,y1)]}));
  for(let i=1;i<=12;i++){const x=x1+(x2-x1)*i/12,y=y1+(y2-y1)*i/12;const tt=mk(x,y);
   t.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,cancelable:true,composed:true,pointerId:1,pointerType:'touch',isPrimary:true,clientX:x,clientY:y,buttons:1}));
   const ok=t.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,cancelable:true,composed:true,touches:[tt],targetTouches:[tt],changedTouches:[tt]}));n++;if(!ok)prevented++;await Q.sleep(16)}
  const tt=mk(x2,y2);
  t.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,cancelable:true,composed:true,pointerId:1,pointerType:'touch',isPrimary:true,clientX:x2,clientY:y2,buttons:0}));
  t.dispatchEvent(new TouchEvent('touchend',{bubbles:true,cancelable:true,composed:true,touches:[],targetTouches:[],changedTouches:[tt]}));await Q.sleep(500);return {prevented,n}}
async function runCase(label){
  await Q.sleep(500);const s=findScroller();const r={c:label};
  if(!s){r.scroller='none';r.hdr=hs();lines.push(JSON.stringify(r));return}
  const max=s.scrollHeight-s.clientHeight;r.sc=[s===document.scrollingElement?'doc':(s.tagName+'.'+String(s.className).split(' ').slice(0,2).join('.')),s.scrollHeight,s.clientHeight];
  setTop(s,0);await Q.sleep(250);r.h0=hs();
  const samples=[];for(let v=0;v<=Math.min(max,400);v+=25){setTop(s,v);await Q.sleep(60);samples.push([getTop(s),...(hs()||[])])}
  const hts=samples.map(x=>x[2]).filter(x=>x!=null);const cmp=samples.map(x=>x[3]);let tog=0;for(let i=1;i<cmp.length;i++)if(cmp[i]!==cmp[i-1])tog++;
  const tops=samples.map(x=>x[1]).filter(x=>x!=null);
  r.down={compactAt:(samples.find(x=>x[3]===1)||[])[0]??null,h:[Math.min(...hts),Math.max(...hts)],tog,top:[Math.min(...tops),Math.max(...tops)]};
  let tog2=0,prev=cmp[cmp.length-1];for(let v=Math.min(max,400);v>=0;v-=25){setTop(s,v);await Q.sleep(60);const c=(hs()||[])[2];if(c!==prev){tog2++;prev=c}}r.upTog=tog2;
  setTop(s,max);await Q.sleep(350);r.hEnd=hs();let e=s,last=null;
  for(let i=0;i<30;i++){const k=[...e.children].filter(c=>Q.vis(c)&&c.getBoundingClientRect().height>0&&getComputedStyle(c).position!=='fixed');if(!k.length)break;e=k[k.length-1];last=e}
  const nv=navEl();const nt=nv?nv.getBoundingClientRect().top:innerHeight;if(last){r.gap=Math.round(nt-last.getBoundingClientRect().bottom)}
  setTop(s,0);await Q.sleep(250);
  const sg=sig();const cx=215,cy=520;
  const v=await sw(cx,cy+120,cx,cy-120);const o=await sw(cx-35,cy+130,cx+35,cy-130);const o2=await sw(cx+35,cy-130,cx-35,cy+130);
  r.sw={v:v.prevented,o:o.prevented,o2:o2.prevented,n:v.n,moved:sig()!==sg?'CHANGED':0};
  setTop(s,0);
  lines.push(JSON.stringify(r));
}
const dismissUpdate=async()=>{const b=Q.byText('Più tardi');if(b){await Q.tap(b,{after:500})}};
for(const rt of ROUTES){
  await dismissUpdate();
  history.pushState({},'',rt);dispatchEvent(new PopStateEvent("popstate"));await Q.sleep(2800);
  if(location.pathname!==rt.split('?')[0]){lines.push('REDIRECT '+rt+' -> '+location.pathname)}
  const getTabs=()=>Q.$$('[role=tab],[data-ph-tabs] button,[data-ph-tabs] [role=radio]').filter(Q.vis).filter(t=>!t.closest('nav,[data-native-sheet]')&&t.getAttribute('role')!=='combobox'&&!t.hasAttribute('aria-haspopup')).slice(0,7);
  const n=getTabs().length;
  await runCase(rt+' [base]');
  if(!NOTABS) for(let i=0;i<n;i++){const t=getTabs()[i];if(!t)break;if(t.getAttribute('aria-selected')==='true'||t.getAttribute('aria-pressed')==='true'||t.getAttribute('aria-checked')==='true'||t.dataset.active==='true')continue;const nm=(t.textContent||'').trim().slice(0,18);await Q.tap(t,{after:700});await runCase(rt+' [tab '+nm+']')}
  if(Q.$$('[data-native-sheet]').filter(Q.vis).length)lines.push('!! sheet aperto dopo '+rt);
}
lines.push('errs '+JSON.stringify((window.__qaErrs||[]).slice(-3)));
return lines.join('\n');
