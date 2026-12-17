// Emulazione iPhone 15 Pro (WebKit) per controlli UI veloci senza telefono.
// uso: node .claude/scripts/emu/shot.mjs <url-path> <out.png> [js da eseguire prima dello scatto]
import { webkit, devices } from 'playwright';
const [path = '/', out = 'output/emu/shot.png', pre = ''] = process.argv.slice(2);
const b = await webkit.launch();
const ctx = await b.newContext({ ...devices['iPhone 15 Pro'], serviceWorkers: 'block', deviceScaleFactor: 1.5 });
const p = await ctx.newPage();
p.on('pageerror', e => console.log('PAGEERROR', e.message));
await p.goto('http://localhost:4173' + path, { waitUntil: 'networkidle' });
if (pre) { await p.evaluate(`(async()=>{${pre}})()`); await p.waitForTimeout(700); }
await p.screenshot({ path: out, fullPage: process.env.FULL === '1' });
await b.close();
