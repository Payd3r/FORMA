// Snippet riusabile (concatenare in qa.sh): const I = sheetInfo(); descrive lo sheet aperto più in alto.
const sheetInfo = () => {
  const fr = Q.$$('[data-native-sheet]').filter(Q.vis).pop(); if (!fr) return null;
  const r = fr.getBoundingClientRect(); const f = fr.querySelector('[data-sheet-footer]'); const fb = f && f.getBoundingClientRect();
  const a = document.activeElement; const ar = a && a !== document.body && a.getBoundingClientRect();
  const vv = visualViewport; const vb = vv.offsetTop + vv.height;
  return { h: Math.round(r.height), top: Math.round(r.top), bot: Math.round(r.bottom), pct: +(r.height / innerHeight).toFixed(2), vvBottom: Math.round(vb), kb: getComputedStyle(document.documentElement).getPropertyValue('--keyboard-inset'), footer: fb && [Math.round(fb.top), Math.round(fb.bottom)], active: ar && [a.tagName, Math.round(ar.top), Math.round(ar.bottom)], stack: Q.$$('[data-native-sheet]').length };
};
