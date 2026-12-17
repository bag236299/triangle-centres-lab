/* expedition.js — the "Steppe Expedition" layer, shared by every page.
   TL.orn: original SVG art drawn in code (shanyrak logo, ram-horn ornament, camel traveller).
   Ornament rule: thin lines only, used as borders, dividers and corner marks, never behind text.
   Loaded right after render.js (before nav.js) on every page. */
(function () {
  const r1 = n => Math.round(n * 10) / 10;

  /* Shanyrak (the crown of a yurt): a ring, two sets of crossing bars, and radial poles (uyk).
     The poles sit in their own <g class="rays"> so CSS can animate them. */
  function shanyrak(size = 28, o = {}) {
    let rays = '';
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6, c = Math.cos(a), s = Math.sin(a);
      rays += `M${r1(24 + c * 13.5)} ${r1(24 + s * 13.5)}L${r1(24 + c * 22)} ${r1(24 + s * 22)}`;
    }
    return `<svg class="shan${o.cls ? ' ' + o.cls : ''}" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <g class="rays"><path d="${rays}" fill="none" stroke="${o.ray || 'var(--sun)'}" stroke-width="2.6" stroke-linecap="round"/></g>
      <circle cx="24" cy="24" r="10.5" fill="none" stroke="${o.ink || 'currentColor'}" stroke-width="2.8"/>
      <path d="M19.6 14.4Q18 24 19.6 33.6M24 13.5V34.5M28.4 14.4Q30 24 28.4 33.6M14.4 19.6Q24 18 33.6 19.6M13.5 24H34.5M14.4 28.4Q24 30 33.6 28.4" fill="none" stroke="${o.ink || 'currentColor'}" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`;
  }

  /* One ram-horn (qoshqar müiz) pair: a stem that splits into two curls. Drawn for this site. */
  const horns = (x, y, k = 1) => {
    const p = (sx) => `M${x} ${y}C${x} ${y - 6 * k} ${x + sx * 5 * k} ${y - 10 * k} ${x + sx * 11 * k} ${y - 9 * k}C${x + sx * 16 * k} ${y - 8 * k} ${x + sx * 16 * k} ${y - 2 * k} ${x + sx * 12 * k} ${y - 1 * k}C${x + sx * 9 * k} ${y - .4 * k} ${x + sx * 8 * k} ${y - 3.4 * k} ${x + sx * 10 * k} ${y - 4.4 * k}`;
    return p(1) + p(-1);
  };

  // divider: thin line, a pair of horns and a small rhombus in the middle
  const rule = (cls = '') => `<div class="orn-rule ${cls}" role="presentation"><svg viewBox="0 0 64 24" width="64" height="24" aria-hidden="true" focusable="false"><path d="${horns(32, 15, 1)}M32 15V18M32 17.5l2.6 2.6-2.6 2.6-2.6-2.6z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`;

  // little camel with a felt saddle blanket: the traveller on the map (original drawing)
  const camel = (o = {}) => `<g class="camel"${o.attr || ''}>
    <ellipse cx="20" cy="29.5" rx="13" ry="2" fill="var(--ink)" opacity=".18"/>
    <path d="M10 21v8M13 21v8M24 21v8M27 21v8" stroke="var(--camel-d)" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M7 18C7 13 10 11 13 12C14 7 20 7 21 12C23 12 25 13 26 15L29 9C29.6 7.6 31.5 7 33 7.6L35.6 8.6L34.7 10.3H32.7L30.2 18C29.2 20.4 27 21.4 24 21.4H12C9 21.4 7 20.4 7 18Z" fill="var(--camel)" stroke="var(--camel-d)" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M14.2 12.6C15 10.6 19.2 10.6 20 12.6V16.4H14.2Z" fill="var(--felt)"/>
    <path d="M14.6 15.2H19.6" stroke="var(--sun)" stroke-width="1.1"/>
    <path d="M7.2 15.5C5.5 16 5 18 5.6 19.6" fill="none" stroke="var(--camel-d)" stroke-width="1.2" stroke-linecap="round"/>
    <circle cx="32.6" cy="8.9" r=".8" fill="var(--ink)"/>
  </g>`;

  TL.orn = { shanyrak, horns, rule, camel };
})();
