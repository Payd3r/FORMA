// Riassunto compatto del log __kb: problemi + ultimo stato per campo.
const L = window.__kb || [];
const bad = L.filter(e => e.fieldHidden || (e.footer && e.footer.hidden) || (e.nav && e.nav.covered && e.vvH < innerHeight - 100 && e.ev !== 'vv-scroll'));
const base = L.length ? Math.max(...L.map(e => e.vvH)) : 0;
const fields = {};
L.filter(e => e.field).forEach(e => { fields[e.path + ' ' + e.field] = { kbOpen: e.vvH < base - 100, vvH: e.vvH, fieldHidden: e.fieldHidden, footerHidden: e.footer && e.footer.hidden, sheetBot: e.sheet && e.sheet.bot, vvBottom: e.vvBottom, scrollY: e.scrollY }; });
const restored = L.filter(e => e.ev === 'focusout+1000').map(e => ({ path: e.path, vvH: e.vvH, scrollY: e.scrollY, sheetH: e.sheet && e.sheet.h }));
return { n: L.length, baseVv: base, nBad: bad.length, bad: bad.slice(0, 8).map(e => [e.ev, e.path, e.field, e.fieldHidden, e.footer && e.footer.hidden]), fields, restoredAfterBlur: restored.slice(-8) };
