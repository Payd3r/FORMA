// Libreria di simulazione gesti per l'iPhone reale (iniettata via CDP Runtime.evaluate, userGesture:true).
// Uso: .claude/scripts/iphone/qa.sh '<js che usa Q.*>'   (es. await Q.tap(Q.byText("Altro")) )
window.Q = (() => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const $ = (s, r = document) => (typeof s === 'string' ? r.querySelector(s) : s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const vis = (e) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none'; };
  const byText = (t, sel = 'button,a,[role=tab],[role=button],[role=option],[role=menuitem],.ui-row,li,label,span,div') =>
    $$(sel).filter(vis).filter((e) => (e.getAttribute('aria-label') || e.textContent || '').trim().startsWith(t)).sort((a, b) => a.textContent.length - b.textContent.length)[0];
  const center = (el) => { const r = $(el).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const touch = (el, x, y, id = 1) => new Touch({ identifier: id, target: el, clientX: x, clientY: y, pageX: x, pageY: y, screenX: x, screenY: y });
  const tev = (type, el, x, y) => {
    const t = touch(el, x, y); const list = type === 'touchend' || type === 'touchcancel' ? [] : [t];
    return new TouchEvent(type, { bubbles: true, cancelable: true, composed: true, touches: list, targetTouches: list, changedTouches: [t] });
  };
  const pev = (type, el, x, y, extra = {}) => new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, pointerId: 1, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, button: 0, buttons: type === 'pointerup' ? 0 : 1, ...extra });
  const at = (x, y) => document.elementFromPoint(x, y);
  // tap: pointer+touch sequence then click (iOS genera il click dal touch; qui lo emuliamo)
  async function tap(el, opt = {}) {
    el = $(el); if (!el) throw new Error('tap: elemento non trovato');
    const [x, y] = opt.at || center(el); const t = at(x, y) || el;
    t.dispatchEvent(pev('pointerdown', t, x, y)); t.dispatchEvent(tev('touchstart', t, x, y));
    await sleep(opt.hold || 40);
    t.dispatchEvent(pev('pointerup', t, x, y)); t.dispatchEvent(tev('touchend', t, x, y));
    if (!opt.noClick) t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y, view: window }));
    await sleep(opt.after ?? 250);
  }
  // long press: tieni premuto (touchstart..sleep..touchend) senza click
  async function press(el, ms = 600) { return tap(el, { hold: ms, noClick: true, after: 400 }); }
  // swipe da (x1,y1) a (x2,y2) in `steps` passi
  async function swipe(x1, y1, x2, y2, { steps = 12, dt = 16, target, release = true } = {}) {
    const t = target || at(x1, y1); if (!t) throw new Error('swipe: nessun elemento in (' + x1 + ',' + y1 + ')');
    t.dispatchEvent(pev('pointerdown', t, x1, y1)); t.dispatchEvent(tev('touchstart', t, x1, y1));
    for (let i = 1; i <= steps; i++) {
      const x = x1 + ((x2 - x1) * i) / steps, y = y1 + ((y2 - y1) * i) / steps;
      t.dispatchEvent(pev('pointermove', t, x, y)); t.dispatchEvent(tev('touchmove', t, x, y)); await sleep(dt);
    }
    if (release) { t.dispatchEvent(pev('pointerup', t, x2, y2)); t.dispatchEvent(tev('touchend', t, x2, y2)); }
    await sleep(350);
  }
  // scrivi in un campo: focus (apre la tastiera, serve userGesture) + setter nativo + input event
  function type(el, text, { focus = true } = {}) {
    el = $(el); if (focus) el.focus();
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, text);
    el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  if (!window.__qaErrs) { window.__qaErrs = []; addEventListener('error', (e) => window.__qaErrs.push(String(e.message))); addEventListener('unhandledrejection', (e) => window.__qaErrs.push('rej:' + String(e.reason))); }
  if (!window.__qaCon) { window.__qaCon = []; for (const k of ['error', 'warn']) { const o = console[k].bind(console); console[k] = (...a) => { try { window.__qaCon.push(k + ': ' + a.map(String).join(' ').slice(0, 200)); } catch (e) {} o(...a); }; } }
  const state = () => ({
    path: location.pathname, vv: [visualViewport.width, visualViewport.height, visualViewport.offsetTop, visualViewport.scale],
    kb: getComputedStyle(document.documentElement).getPropertyValue('--keyboard-inset'),
    active: document.activeElement && (document.activeElement.tagName + '.' + (document.activeElement.className || '')).slice(0, 60),
    sheets: $$('[role=dialog],[data-sheet-body]').length, hist: history.length, scrollY, errs: window.__qaErrs.slice(-5), con: window.__qaCon.slice(-5),
  });
  return { sleep, q: $, all: $$, $, $$, vis, byText, center, tap, press, swipe, type, state, at };
})();
