// Audit DOM veloce in WebKit emulato: overflow, target <40px, testo <11px, per ogni rotta.
import { webkit, devices } from 'playwright';
const routes = process.argv.slice(2).length ? process.argv.slice(2) : ['/', '/workout', '/plans', '/progress', '/history', '/settings'];
const b = await webkit.launch();
const ctx = await b.newContext({ ...devices['iPhone 15 Pro'], serviceWorkers: 'block' });
for (const r of routes) {
  const p = await ctx.newPage();
  await p.goto('http://localhost:4173' + r, { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
  const res = await p.evaluate(() => {
    const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
    const small = [...document.querySelectorAll('button,a,select,input')].filter(vis).filter(e => { const r = e.getBoundingClientRect(); return r.height < 40 || r.width < 40; }).map(e => `${e.tagName}.${(e.className+'').split(' ')[0]} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`);
    const tiny = [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && e.textContent.trim() && vis(e) && parseFloat(getComputedStyle(e).fontSize) < 11).map(e => `${(e.className+'').split(' ')[0]||e.tagName}:${getComputedStyle(e).fontSize}`);
    const over = [...document.querySelectorAll('body *')].filter(e => vis(e) && e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('[class*=stepper],[class*=tabs],.picker-muscle-tabs-scroll')).map(e => (e.className+'').split(' ')[0]||e.tagName);
    return { small: [...new Set(small)].slice(0, 12), tiny: [...new Set(tiny)].slice(0, 12), over: [...new Set(over)].slice(0, 8) };
  });
  console.log(r, JSON.stringify(res)); await p.close();
}
await b.close();
