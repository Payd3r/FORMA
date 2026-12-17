// Sonda tastiera: installa window.__kb (log). L'utente tocca i campi; poi leggere con kb-report.js. Reinstallabile (reset del log).
(() => {
  if (window.__kbOff) window.__kbOff();
  const log = (window.__kb = []);
  const snap = (ev) => {
    const vv = visualViewport, a = document.activeElement;
    const isF = a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a?.isContentEditable;
    const ar = isF ? a.getBoundingClientRect() : null;
    const fr = [...document.querySelectorAll('[data-native-sheet]')].filter(e => e.offsetParent !== null || getComputedStyle(e).display !== 'none').pop();
    const sr = fr && fr.getBoundingClientRect();
    const f = fr && fr.querySelector('[data-sheet-footer]'); const fb = f && f.getBoundingClientRect();
    const nav = document.querySelector('nav[aria-label],[data-bottom-nav]'); const nb = nav && nav.getBoundingClientRect();
    const vb = Math.round(vv.offsetTop + vv.height);
    log.push({ t: Math.round(performance.now()), ev, path: location.pathname,
      field: isF ? `${a.tagName.toLowerCase()}${a.type ? ':' + a.type : ''}[${(a.getAttribute('aria-label') || a.name || a.placeholder || '').slice(0, 24)}] fs=${getComputedStyle(a).fontSize}` : null,
      fieldBox: ar && [Math.round(ar.top), Math.round(ar.bottom)],
      fieldHidden: ar ? ar.bottom > vb - 4 || ar.top < 0 : null,
      vvH: Math.round(vv.height), vvTop: Math.round(vv.offsetTop), vvBottom: vb, innerH: innerHeight,
      kbInset: getComputedStyle(document.documentElement).getPropertyValue('--keyboard-inset').trim(),
      sheet: sr ? { top: Math.round(sr.top), bot: Math.round(sr.bottom), h: Math.round(sr.height) } : null,
      footer: fb ? { top: Math.round(fb.top), bot: Math.round(fb.bottom), hidden: fb.bottom > vb + 2 } : null,
      nav: nb ? { top: Math.round(nb.top), covered: nb.top < vb - 1 ? false : true } : null,
      scrollY: Math.round(scrollY), docH: document.documentElement.scrollHeight });
    if (log.length > 400) log.shift();
  };
  const on = (t, h, o) => (t.addEventListener(h[0], h[1], o), () => t.removeEventListener(h[0], h[1], o));
  const offs = [];
  const fi = () => { snap('focusin'); setTimeout(() => snap('focusin+400'), 400); setTimeout(() => snap('focusin+900'), 900); };
  const fo = () => { snap('focusout'); setTimeout(() => snap('focusout+500'), 500); setTimeout(() => snap('focusout+1000'), 1000); };
  offs.push(on(document, ['focusin', fi], true), on(document, ['focusout', fo], true));
  offs.push(on(visualViewport, ['resize', () => snap('vv-resize')]), on(visualViewport, ['scroll', () => snap('vv-scroll')]));
  window.__kbOff = () => offs.forEach(f => f());
  return 'kb-probe attiva';
})();
