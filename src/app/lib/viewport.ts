// Tracks the on-screen keyboard and exposes it to CSS:
//   html.kb-open  +  --keyboard-inset (px)
// iOS standalone resizes the visual viewport (interactive-widget=resizes-content),
// so the inset is the drop in visual height versus the tallest height seen
// while no text field was focused.
const TEXT_FIELD = 'input:not([type=button]):not([type=submit]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]):not([readonly]),textarea:not([readonly])';
export function initViewportState() {
  const vv = window.visualViewport; const root = document.documentElement;
  if (!vv) return;
  let base = Math.max(window.innerHeight, vv.height); let frame = 0; let open = false;
  let saved: { y: number; scrollers: [HTMLElement, number][] } | null = null;
  const scrollParents = (el: Element | null) => { const out: [HTMLElement, number][] = []; for (let n = el?.parentElement ?? null; n; n = n.parentElement) if (n.scrollHeight > n.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(n).overflowY)) out.push([n, n.scrollTop]); return out; };
  const focused = () => document.activeElement instanceof Element && document.activeElement.matches(TEXT_FIELD);
  function update() {
    frame = 0;
    const height = vv!.height;
    if (!focused() && !open) base = Math.max(height, window.innerHeight);
    const inset = Math.max(0, Math.round(base - height)); // offsetTop is iOS panning, not keyboard height
    const next = focused() && inset > 120;
    if (!next && !focused()) base = Math.max(height, window.innerHeight);
    root.style.setProperty('--keyboard-inset', `${next ? inset : 0}px`);
    if (next !== open) {
      open = next; root.classList.toggle('kb-open', open);
      if (!open && saved) { // tastiera chiusa: riporta pagina e contenitori alla posizione di prima
        const s = saved; saved = null;
        requestAnimationFrame(() => { window.scrollTo(0, s.y); s.scrollers.forEach(([n, t]) => { if (n.isConnected) n.scrollTop = t; }); });
      }
    }
  }
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  vv.addEventListener('resize', schedule); vv.addEventListener('scroll', schedule);
  window.addEventListener('orientationchange', () => { base = 0; schedule(); });
  document.addEventListener('focusin', e => { if (!open && !saved && e.target instanceof Element && e.target.matches(TEXT_FIELD)) saved = { y: window.scrollY, scrollers: scrollParents(e.target) }; schedule(); }); document.addEventListener('focusout', () => setTimeout(() => { schedule(); if (!open && !focused()) setTimeout(() => { if (!open && !focused()) saved = null; }, 400); }, 60));
  // Keep the focused field clear of the keyboard and iOS's input accessory bar (excluded from visualViewport.height).
  function reveal() {
    const el = document.activeElement; if (!(el instanceof HTMLElement) || !el.matches(TEXT_FIELD) || !open) return;
    const r = el.getBoundingClientRect(); const bottomEdge = vv!.height - 24; const topEdge = 56 + (parseFloat(getComputedStyle(root).getPropertyValue('--safe-top')) || 0); // iOS rects are already relative to the visual viewport, whose bottom sits above the accessory bar
    if (r.bottom > bottomEdge || r.top < topEdge) el.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior });
  }
  document.addEventListener('focusin', () => setTimeout(reveal, 350)); vv.addEventListener('resize', () => setTimeout(reveal, 120));
  update();
}
