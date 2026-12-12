/* lrn · No.38 · Hidden Wiring: How to Think in Systems
 * st.js: helpers, chrome, the loop library (signature device), hero, figures 1–9.
 * stfigs.js reads the shared helpers from window.__st and draws figures 10–17 and the quiz.
 */
(() => {
'use strict';

/* ════ basics ════ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const ease = t => 1 - Math.pow(1 - t, 3);
const num = v => Math.round(v).toLocaleString('en-IN');
function seeded(s) { s = s % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

/* ════ theme ════ */
const C = { bg: '#0f1322', grid: 'rgba(255,255,255,.07)', grid2: 'rgba(255,255,255,.2)', ax: '#9aa3bd', ink: '#f4f1e8', mute: '#5d6680', r: '#ff8a3d', b: '#2ec4b6', stock: '#f5e6c8', flow: '#6ea8ff', gold: '#ffd166', pink: '#ef6f9a', panel: '#1d2239' };
const F = { ui: '"Public Sans", system-ui, sans-serif', mono: '"Red Hat Mono", ui-monospace, monospace', disp: 'Epilogue, "Arial Black", sans-serif', hand: '"Architects Daughter", "Comic Sans MS", cursive' };
const fnt = (w, s, f = F.ui) => `${w} ${s}px ${f}`;

/* ════ responsive canvases ════ */
const figs = [];
function mk(id, opt = {}) {
  const cv = document.getElementById(id); if (!cv) return null;
  const c = cv.getContext('2d'), aw = +cv.getAttribute('width'), ah = +cv.getAttribute('height');
  const o = { cv, c, W: aw, H: ah, sm: false, draw: null };
  o.fit = () => { const w = cv.clientWidth || aw, sm = w < 620, h = Math.round(sm ? Math.max(w * ah / aw, opt.mh || 300) : w * ah / aw), dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + 'px'; c.setTransform(dpr, 0, 0, dpr, 0, 0); o.W = w; o.H = h; o.sm = sm; };
  o.fit(); figs.push(o); return o;
}
let rzW = innerWidth, rzT; addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { if (Math.abs(innerWidth - rzW) < 2) return; rzW = innerWidth; figs.forEach(o => { o.fit(); o.draw && o.draw(); }); }, 160); });
// pointer position inside a canvas in logical px
function ptr(o, e) { const r = o.cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * o.W / r.width, y: (e.clientY - r.top) * o.H / r.height }; }

/* ════ animation ════ */
const loops = []; const vio = new IntersectionObserver(es => es.forEach(e => { const o = e.target._loop; if (o) o.vis = e.isIntersecting; }), { rootMargin: '100px 0px' });
function loop(el, fn) { const o = { fn, vis: false }; el._loop = o; loops.push(o); vio.observe(el); }
let lastT = performance.now(); (function fr(now) { const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; loops.forEach(o => o.vis && o.fn(now / 1000, dt)); requestAnimationFrame(fr); })(lastT);
function once(el, fn, th = .45) { new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th }).observe(el); }
function tween(ms, fn, done) { if (RM) { fn(1); done && done(); return; } const t0 = performance.now(); (function f(now) { const t = Math.min(1, (now - t0) / ms); fn(t); if (t < 1) requestAnimationFrame(f); else done && done(); })(t0); }

/* ════ drawing helpers ════ */
function grid(c, X0, X1, ys, sy, fmt) { c.font = fnt(500, 11, F.mono); c.textAlign = 'right'; c.textBaseline = 'middle'; ys.forEach(v => { const y = sy(v); c.strokeStyle = v === 0 ? C.grid2 : C.grid; c.lineWidth = 1; c.beginPath(); c.moveTo(X0, y); c.lineTo(X1, y); c.stroke(); c.fillStyle = C.ax; c.fillText(fmt(v), X0 - 7, y); }); c.textBaseline = 'alphabetic'; }
function ticks(min, max, n = 5) { const st0 = (max - min) / n, mag = Math.pow(10, Math.floor(Math.log10(st0))), r = st0 / mag, st = (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * mag, out = []; for (let v = Math.ceil(min / st) * st; v <= max + 1e-9; v += st) out.push(Math.abs(v) < 1e-9 ? 0 : +v.toPrecision(12)); return out; }
function label(c, txt, x, y, col, align = 'left', bg = 'rgba(15,19,34,.92)', size = 12) { c.font = fnt(700, size); const w = c.measureText(txt).width; let lx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; c.fillStyle = bg; c.beginPath(); c.roundRect ? c.roundRect(lx - 6, y - size - 1, w + 12, size + 8, 5) : c.rect(lx - 6, y - size - 1, w + 12, size + 8); c.fill(); c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(txt, lx, y + 1); }
function xt(c, t, x, X0, X1, y) { const w = c.measureText(t).width; c.textAlign = x + w / 2 > X1 + 4 ? 'right' : x - w / 2 < X0 - 4 ? 'left' : 'center'; c.fillText(t, c.textAlign === 'right' ? Math.min(x, X1 + 4) : x, y); c.textAlign = 'center'; }
function dashed(c, x0, y0, x1, y1, col, w = 1.2, d = [4, 4]) { c.save(); c.setLineDash(d); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.restore(); }
function line(c, pts, col, w = 2.5) { if (pts.length < 2) return; c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
function arrowHead(c, x, y, ang, col, s = 10) { c.fillStyle = col; c.beginPath(); c.moveTo(x, y); c.lineTo(x - s * Math.cos(ang - .45), y - s * Math.sin(ang - .45)); c.lineTo(x - s * Math.cos(ang + .45), y - s * Math.sin(ang + .45)); c.closePath(); c.fill(); }
// a node pill for loop diagrams; returns its half-size
function pill(c, txt, x, y, opt = {}) { const s = opt.size || 13; c.font = fnt(700, s); const w = c.measureText(txt).width + 22, h = s + 16; rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = opt.bg || C.stock; c.fill(); if (opt.ring) { c.strokeStyle = opt.ring; c.lineWidth = 3; c.stroke(); } c.fillStyle = opt.ink || '#1d2433'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, y + 1); c.textBaseline = 'alphabetic'; return { w: w / 2, h: h / 2 }; }
// curved arrow between two pills (bulge = signed offset of the control point)
function curveArrow(c, x0, y0, x1, y1, bulge, col, sign, opt = {}) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const cx = mx + nx * bulge, cy = my + ny * bulge;
  const ts = opt.t0 ?? .18, te = opt.t1 ?? .82, bz = t => [(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1];
  c.strokeStyle = col; c.lineWidth = opt.w || 3; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 24; i++) { const p = bz(lerp(ts, te, i / 24)); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke();
  const pe = bz(te), pb = bz(te - .03); arrowHead(c, pe[0], pe[1], Math.atan2(pe[1] - pb[1], pe[0] - pb[0]), col, opt.head || 12);
  const pm = bz(.5); if (sign) { c.fillStyle = sign === '+' ? C.ink : C.pink; c.beginPath(); c.arc(pm[0], pm[1], opt.sr || 12, 0, TAU); c.fill(); c.fillStyle = '#15192b'; c.font = fnt(900, opt.ss || 16, F.ui); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(sign === '+' ? '+' : '−', pm[0], pm[1] + 1); c.textBaseline = 'alphabetic'; }
  return { mid: pm, bz };
}
function loopBadge(c, x, y, kind, n = '', r = 18) { c.fillStyle = kind === 'R' ? C.r : C.b; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = '#15192b'; c.font = fnt(900, r * .95, F.disp); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(kind + n, x, y + 1); c.textBaseline = 'alphabetic'; }

/* ════ chrome: contents, masthead, progress, reveals, lightbox ════ */
const mast = $('#mast'), hero = $('#hero'), prog = $('#progress');
const tocItems = $$('section[data-ch], .part'), toc = $('#toc'), tocBtn = $('#toc-btn'); let n = 0;
toc.innerHTML = tocItems.map(s => s.classList.contains('part') ? `<a href="#${s.id}" class="tpart">${esc($('span', s).textContent)} · ${esc($('h2', s).textContent)}</a>` : `<a href="#${s.id}"><small>${s.id === 'ch-open' ? '00' : s.id === 'ch-end' ? '—' : String(++n).padStart(2, '0')}</small>${esc(s.dataset.ch)}</a>`).join('');
const tocLinks = $$('a', toc); const closeToc = () => { toc.hidden = true; tocBtn.setAttribute('aria-expanded', 'false'); };
tocBtn.addEventListener('click', () => { const o = toc.hidden; toc.hidden = !o; tocBtn.setAttribute('aria-expanded', String(o)); });
tocLinks.forEach(a => a.addEventListener('click', closeToc));
document.addEventListener('click', e => { if (!toc.hidden && !toc.contains(e.target) && !tocBtn.contains(e.target)) closeToc(); });
let lastY = 0;
function onScroll() { const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight; prog.style.width = (h > 0 ? y / h * 100 : 0) + '%'; mast.classList.toggle('solid', y > hh - 80); if (y > hh && y > lastY + 4) mast.classList.add('hide'); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y; const mid = innerHeight * .45; let ci = -1; tocItems.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) ci = i; }); tocLinks.forEach((a, i) => a.classList.toggle('cur', i === ci)); libBtn.classList.toggle('show', y > hh * .7); }
$$('.prose > p, .prose > h3, .photo, .pcard, .fig, .terms > div, .order li, .callout, .story-card, .formula').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .04 });
$$('.rv').forEach(el => io.observe(el));
const lb = $('#lightbox');
$$('.zoomable img, .story-card img').forEach(img => img.addEventListener('click', () => { $('img', lb).src = img.src; $('p', lb).textContent = (img.closest('figure').querySelector('figcaption, h4')?.textContent || '').replace('Tap to enlarge', '').trim(); lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true);
addEventListener('keydown', e => { if (e.key === 'Escape') { lb.hidden = true; closeToc(); closeLib(); } });

/* ════ signature device: the loop library ════ */
const CARDS = [
  { k: 'stock', kind: 'S', t: 'Stock and flow', d: 'A stock is an amount that builds up over time. It changes only through its inflows and outflows, and slowly.', tara: 'The aquifer under HSR Layout: rain in, every borewell out.' },
  { k: 'reinforcing', kind: 'R', t: 'Reinforcing loop', d: 'More leads to more: growth or collapse that speeds up. An even number of minus signs around the loop.', tara: 'Rumour → withdrawals → scarier rumour. Also my SIP.' },
  { k: 'balancing', kind: 'B', t: 'Balancing loop', d: 'Pushes a stock toward a goal and holds it there. An odd number of minus signs.', tara: 'Backlog → pressure → hours → smaller backlog.' },
  { k: 'delay', kind: 'B', t: 'Delay', d: 'Time between an action and its effect. Delays in balancing loops make systems overshoot and oscillate.', tara: 'We hire three months too late, every single time.' },
  { k: 'limits', kind: 'R', t: 'Limits to growth', d: 'A reinforcing loop runs into a balancing limit, so growth bends into an S-curve.', tara: 'Water hyacinth on Bellandur: it was day 29 for months.' },
  { k: 'overshoot', kind: 'R', t: 'Overshoot and collapse', d: 'Growth plus a limit that erodes plus late feedback. The system grows past what it can sustain, then crashes.', tara: '29 reindeer → 6,000 → 42.' },
  { k: 'commons', kind: 'B', t: 'Tragedy of the commons', d: 'Each user gains privately while the cost is shared and arrives late. Fixed by feedback and rules, not just by private ownership.', tara: 'Forty societies, one aquifer, everyone drilling deeper.' },
  { k: 'emergence', kind: 'S', t: 'Emergence', d: 'Behaviour of the whole that no part intends: jams, murmurations, markets. No one is in charge.', tara: 'Nobody at Silk Board is causing the jam.' },
  { k: 'perverse', kind: 'R', t: 'Perverse incentive', d: 'A rule creates a loop its makers never drew, because people in the system respond to it.', tara: 'Pay for tails, get rat farms.' },
  { k: 'induced', kind: 'B', t: 'Induced demand', d: 'Make something cheaper or faster and people use more of it, until the old congestion returns.', tara: 'Every flyover fills up in a few years.' },
  { k: 'fixes', kind: 'R', t: 'Fixes that fail', d: 'A quick fix relieves the symptom now and, after a delay, makes the problem worse.', tara: 'Saturday shifts → fatigue → rework → bigger backlog.' },
  { k: 'success', kind: 'R', t: 'Success to the successful', d: 'An early winner gets more of a shared resource, which makes the next win likelier.', tara: 'Kabir landed the first big client. Then all of them.' },
  { k: 'leverage', kind: 'S', t: 'Leverage point', d: 'A place where a small shift changes a lot. Information, rules and goals usually beat numbers.', tara: 'Meters on every borewell, readings in the WhatsApp group.' },
];
const LKEY = 'lrn-systems-thinking-cards';
let got = new Set(); try { got = new Set(JSON.parse(localStorage.getItem(LKEY) || '[]')); } catch (e) { }
const libBtn = $('#lib-btn'), lib = $('#lib'), libGrid = $('#lib-grid'), toast = $('#lib-toast'), libCount = $('#lib-count');
function icon(kind) {
  if (kind === 'S') return '<svg viewBox="0 0 56 40" aria-hidden="true"><path d="M2 20h12M42 20h12" stroke="#6ea8ff" stroke-width="4"/><path d="M10 14l6 6-6 6M50 14l6 6-6 6" fill="#6ea8ff"/><rect x="16" y="8" width="24" height="24" rx="3" fill="#f5e6c8" stroke="#1d2433" stroke-width="2"/></svg>';
  const col = kind === 'R' ? '#ff8a3d' : '#2ec4b6';
  return `<svg viewBox="0 0 56 40" aria-hidden="true"><path d="M16 9a14 14 0 1 1-4 10" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round"/><path d="M8 13l4 8 5-7z" fill="${col}"/><text x="30" y="26" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="900" font-size="15" fill="${col}">${kind}</text></svg>`;
}
function renderLib() {
  libCount.textContent = got.size + '/' + CARDS.length;
  libGrid.innerHTML = CARDS.map((c, i) => got.has(c.k) ? `<div class="lcard ${c.kind === 'B' ? 'bal' : c.kind === 'S' ? 'neu' : ''}"><span class="no">${String(i + 1).padStart(2, '0')}</span>${icon(c.kind)}<h4>${esc(c.t)}</h4><p>${esc(c.d)}</p><p class="tara">${esc(c.tara)}</p></div>` : `<div class="lcard lock">Card ${i + 1}<br>keep reading</div>`).join('');
}
let toastT;
function collect(keys) {
  const fresh = keys.filter(k => !got.has(k) && CARDS.some(c => c.k === k)); if (!fresh.length) return;
  fresh.forEach(k => got.add(k)); try { localStorage.setItem(LKEY, JSON.stringify([...got])); } catch (e) { }
  renderLib(); const c = CARDS.find(x => x.k === fresh[fresh.length - 1]);
  toast.innerHTML = `<small>new card for the loop library</small>${esc(fresh.map(k => CARDS.find(x => x.k === k).t).join(' + '))}`; toast.style.borderLeftColor = c.kind === 'B' ? C.b : c.kind === 'S' ? C.flow : C.r;
  toast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), 2800);
  libBtn.classList.remove('pulse'); void libBtn.offsetWidth; libBtn.classList.add('pulse');
}
function closeLib() { lib.hidden = true; libBtn.setAttribute('aria-expanded', 'false'); }
libBtn.addEventListener('click', () => { lib.hidden = false; libBtn.setAttribute('aria-expanded', 'true'); $('#lib-x').focus(); });
$('#lib-x').addEventListener('click', closeLib);
lib.addEventListener('click', e => { if (e.target === lib) closeLib(); });
const cio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { cio.unobserve(e.target); collect(e.target.dataset.card.split(',')); } }), { rootMargin: '0px 0px -55% 0px' });
$$('section[data-card]').forEach(s => cio.observe(s));
renderLib();
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ════ hero: a living causal loop diagram ════ */
(() => {
  const cv = $('#herocanvas'); if (!cv) return; const c = cv.getContext('2d'); let W = 0, H = 0, sm = false;
  const NODES = [
    { t: 'flyovers', x: .62, y: .26 }, { t: 'travel time', x: .79, y: .14 }, { t: 'trips by car', x: .88, y: .50 },
    { t: 'congestion', x: .76, y: .78 }, { t: 'pressure to build', x: .60, y: .60 }, { t: 'homes far out', x: .93, y: .28 },
  ];
  // [from, to, sign]; edges 0,1,2,4,5 form the reinforcing 'build more roads' loop
  const EDGES = [[0, 1, '−'], [1, 2, '−'], [2, 3, '+'], [3, 1, '+'], [3, 4, '+'], [4, 0, '+'], [1, 5, '−'], [5, 2, '+']];
  const inR = new Set([0, 1, 2, 4, 5]);
  const P = NODES.map(nd => ({ ...nd, px: 0, py: 0, vx: 0, vy: 0, hx: 0, hy: 0 }));
  const pulses = []; const rnd = seeded(38);
  let mx = -999, my = -999, hov = -1;
  function size() { const dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); sm = W < 1100;
    P.forEach(p => { if (sm) { p.hx = W * (.1 + (p.x - .58) / .37 * .8); p.hy = H * (.05 + p.y * .29); } else { p.hx = W * p.x; p.hy = H * (.08 + p.y * .84); } if (!p.px) { p.px = p.hx; p.py = p.hy; } }); }
  size(); addEventListener('resize', size);
  hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  hero.addEventListener('pointerleave', () => { mx = my = -999; });
  for (let i = 0; i < 14; i++) pulses.push({ e: Math.floor(rnd() * EDGES.length), t: rnd() });
  function draw(t, dt) {
    c.clearRect(0, 0, W, H);
    // drafting grid
    c.strokeStyle = 'rgba(255,255,255,.035)'; c.lineWidth = 1; const g = 32; c.beginPath(); for (let x = (t * 4) % g; x < W; x += g) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = 0; y < H; y += g) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
    hov = -1;
    P.forEach((p, i) => {
      const wob = RM ? 0 : 1, tx = p.hx + Math.sin(t * .5 + i * 1.7) * 10 * wob, ty = p.hy + Math.cos(t * .4 + i) * 8 * wob;
      let ax = (tx - p.px) * 3, ay = (ty - p.py) * 3; const d = Math.hypot(p.px - mx, p.py - my);
      if (d < 150) { const f = (150 - d) / 150; ax += (p.px - mx) / (d || 1) * f * 900; ay += (p.py - my) / (d || 1) * f * 900; }
      if (d < 60) hov = i;
      p.vx = (p.vx + ax * dt) * .9; p.vy = (p.vy + ay * dt) * .9; p.px += p.vx * dt; p.py += p.vy * dt;
    });
    const fs = sm ? 11 : 14;
    EDGES.forEach(([a, b, s], i) => { const A = P[a], B = P[b], lit = hov === a || hov === b, col = inR.has(i) ? C.r : C.b;
      c.globalAlpha = hov < 0 ? .55 : lit ? 1 : .18; const res = curveArrow(c, A.px, A.py, B.px, B.py, sm ? 18 : 30, col, lit || hov < 0 ? s : null, { w: lit ? 3.5 : 2.5, sr: sm ? 9 : 11, ss: sm ? 12 : 14, head: sm ? 9 : 11, t0: .2, t1: .8 }); EDGES[i].bz = res.bz; c.globalAlpha = 1; });
    pulses.forEach(pu => { pu.t += dt * .35; if (pu.t > 1) { pu.t = 0; const nxt = EDGES.map((e, i) => i).filter(i => EDGES[i][0] === EDGES[pu.e][1]); pu.e = nxt.length ? nxt[Math.floor(rnd() * nxt.length)] : Math.floor(rnd() * EDGES.length); }
      const e = EDGES[pu.e]; if (!e.bz) return; const p = e.bz(lerp(.2, .8, pu.t)); c.fillStyle = inR.has(pu.e) ? C.r : C.b; c.globalAlpha = hov < 0 ? .9 : .5; c.beginPath(); c.arc(p[0], p[1], sm ? 3 : 4, 0, TAU); c.fill(); c.globalAlpha = 1; });
    P.forEach((p, i) => { c.globalAlpha = hov < 0 || hov === i || EDGES.some(([a, b]) => (a === hov && b === i) || (b === hov && a === i)) ? 1 : .35; pill(c, p.t, p.px, p.py, { size: fs, ring: hov === i ? C.gold : null }); c.globalAlpha = 1; });
    if (!sm) { const bx = (P[0].px + P[4].px) / 2 + 20, by = (P[0].py + P[4].py) / 2; loopBadge(c, bx, by, 'R', '', 16); const cx2 = (P[1].px + P[2].px + P[3].px) / 3, cy2 = (P[1].py + P[2].py + P[3].py) / 3; loopBadge(c, cx2, cy2, 'B', '', 16); }
  }
  loop(hero, (t, dt) => { if (W !== cv.clientWidth || H !== cv.clientHeight) size(); draw(t, dt); }); draw(0, .016);
})();

/* ════ FIG 1: system or heap? ════ */
(() => {
  const box = $('#heap'); if (!box) return;
  const ITEMS = [
    ['A pile of bricks at a building site', 'h', 'Add or take away bricks and it is still a pile. The bricks do nothing to each other.'],
    ['A Mumbai local train line at rush hour', 's', 'Trains, signals, platforms and crowds all affect each other: one stalled train delays dozens behind it.'],
    ['Your digestive system', 's', 'Organs, enzymes, hormones and gut bacteria constantly signal and adjust to each other. It has a clear function.'],
    ['A jar of loose coins', 'h', 'A collection, not a system. Half the jar is just a smaller jar of coins.'],
    ['A family WhatsApp group', 's', 'Messages trigger replies, a forward sets off a flurry, and the group develops norms that push back on rule-breakers.'],
    ['Cars parked in a lot overnight', 'h', 'Parked cars don\'t interact. Put the same cars on a road at 9:40 a.m. and they become a system.'],
    ['A stock market', 's', 'Prices are information that changes what buyers and sellers do, which changes prices: feedback all the way down.'],
    ['A crowd at a cricket stadium', 's', 'Tricky. It looks like a heap of people, but a Mexican wave or a crush emerges from people reacting to their neighbours.'],
    ['A football team', 's', 'Change the interconnections (the rules or the tactics) and the same players become a different team.'],
    ['A forest', 's', 'Tricky. It looks like a collection of trees, but they share soil, water, light and underground fungi, and change each other\'s growth.'],
  ];
  let right = 0, done = 0;
  box.innerHTML = ITEMS.map((it, i) => `<div class="sitem" data-i="${i}"><p>${esc(it[0])}</p><div class="opts"><button type="button" data-v="s">System</button><button type="button" data-v="h">Heap</button></div><p class="why">${esc(it[2])}</p></div>`).join('');
  $$('.sitem', box).forEach(el => $$('button', el).forEach(b => b.addEventListener('click', () => {
    if (el.classList.contains('ok') || el.classList.contains('no')) return; const it = ITEMS[+el.dataset.i], ok = b.dataset.v === it[1];
    b.classList.add('pick'); el.classList.add(ok ? 'ok' : 'no'); $$('button', el).forEach(x => x.disabled = true); done++; if (ok) right++;
    $('#heap-read').innerHTML = done < ITEMS.length ? `<b>${right} of ${done}</b> right so far. The test: does removing or rearranging parts change how the thing behaves?` : `<b>${right} of ${ITEMS.length}</b>. Seven of the ten are systems. The tell is interaction: when parts respond to each other, the whole does things no part does on its own.`;
  })));
})();

/* ════ FIG 2: the bathtub ════ */
(() => {
  const o = mk('tubcv', { mh: 420 }); if (!o) return; const rin = $('#r-in'), rout = $('#r-out'), rd = $('#tub-read');
  let S = 40, hist = [], acc = 0, prevIn = +rin.value, lowered = false, tm = 0;
  const CAP = 100;
  rin.addEventListener('input', () => { const v = +rin.value; lowered = v < prevIn; prevIn = v; read(); });
  rout.addEventListener('input', () => { lowered = false; read(); });
  $('#tub-reset').addEventListener('click', () => { S = 40; hist = []; read(); o.draw(); });
  function read() {
    const i = +rin.value, u = +rout.value, d = i - u; $('#o-in').textContent = i + ' L/s'; $('#o-out').textContent = u + ' L/s';
    let s;
    if (S >= CAP - .01 && d > 0) s = `The tub is <b>overflowing</b>: ${i} in against ${u} out. A stock can only hold so much; a buffer has limits.`;
    else if (S <= .01 && d < 0) s = `The tub is <b>empty</b>. The drain can't take out water that isn't there, so the outflow is limited to what comes in.`;
    else if (d > 0 && lowered) s = `You turned the tap <b>down</b>, yet the level is still <b>rising</b>, by ${d} L every second. More is still coming in than going out. This is the climate puzzle: emissions can fall while CO₂ keeps rising.`;
    else if (d > 0) s = `Inflow ${i} beats outflow ${u}, so the stock rises by <b>${d} L/s</b>. It will keep rising until one of the flows changes.`;
    else if (d < 0) s = `Outflow ${u} beats inflow ${i}, so the stock falls by <b>${-d} L/s</b>, even though water is still pouring in.`;
    else s = `Inflow equals outflow: the level holds at <b>${Math.round(S)} L</b>. That's <b>dynamic equilibrium</b>. Water is still moving; the stock just isn't changing.`;
    rd.innerHTML = s;
  }
  o.draw = () => {
    const { c, W, H, sm } = o, i = +rin.value, u = +rout.value; c.clearRect(0, 0, W, H);
    // tub panel
    const tw = sm ? W - 40 : W * .4, tx = 20, ty = sm ? 50 : 70, th = sm ? H * .42 : H - 130;
    const lvl = S / CAP;
    // tap
    c.fillStyle = '#8a93ad'; rr(c, tx + 18, ty - 40, 60, 14, 4); c.fill(); rr(c, tx + 66, ty - 40, 14, 34, 4); c.fill();
    if (i > 0) { c.fillStyle = 'rgba(110,168,255,.85)'; const sw = 2 + i * .45; c.fillRect(tx + 73 - sw / 2, ty - 6, sw, th * (1 - lvl) + 6); }
    label(c, 'inflow ' + i, tx + 92, ty - 22, C.flow);
    // tub
    c.strokeStyle = C.stock; c.lineWidth = 4; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + 6, ty + th); c.lineTo(tx + tw - 6, ty + th); c.lineTo(tx + tw, ty); c.stroke();
    const wy = ty + th * (1 - lvl); const grad = c.createLinearGradient(0, wy, 0, ty + th); grad.addColorStop(0, 'rgba(110,168,255,.75)'); grad.addColorStop(1, 'rgba(46,90,180,.85)');
    c.fillStyle = grad; c.beginPath(); c.moveTo(tx + 4 + 6 * (1 - lvl), wy); for (let x = 0; x <= 20; x++) { const xx = lerp(tx + 4 + 6 * (wy - ty) / th, tx + tw - 4 - 6 * (wy - ty) / th, x / 20); c.lineTo(xx, wy + Math.sin(tm * 3 + x) * 1.5); } c.lineTo(tx + tw - 8, ty + th - 2); c.lineTo(tx + 8, ty + th - 2); c.closePath(); if (lvl > .005) c.fill();
    // drain
    c.fillStyle = '#8a93ad'; c.fillRect(tx + tw - 60, ty + th, 14, 22);
    if (u > 0 && S > .1) { c.fillStyle = 'rgba(46,196,182,.85)'; const sw = 2 + u * .4; c.fillRect(tx + tw - 53 - sw / 2, ty + th + 22, sw, sm ? 14 : 30); }
    label(c, 'outflow ' + u, tx + tw - 40, ty + th + (sm ? 34 : 44), C.b);
    c.font = fnt(800, sm ? 26 : 34, F.disp); c.fillStyle = C.ink; c.textAlign = 'center'; c.fillText(Math.round(S) + ' L', tx + tw / 2, ty + th / 2 + 12);
    c.font = fnt(600, 11, F.mono); c.fillStyle = C.ax; c.fillText('THE STOCK', tx + tw / 2, ty + th / 2 - 22);
    // chart
    const X0 = sm ? 44 : W * .5 + 30, X1 = W - 16, Y1 = sm ? ty + th + 70 : 30, Y0 = H - 30, sy = v => Y0 - v / CAP * (Y0 - Y1);
    grid(c, X0, X1, [0, 50, 100], sy, v => v);
    c.font = fnt(600, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('LITRES IN THE TUB, LAST 30 s', X0, Y1 - 8);
    const n = hist.length, sx = k => X1 - (n - 1 - k) * (X1 - X0) / 300;
    line(c, hist.map((h, k) => [sx(k), sy(h)]), C.stock, 3);
  };
  loop($('#fig-tub'), (t, dt) => { tm = t; const i = +rin.value, u = +rout.value; const before = S; S = clamp(S + (i - u) * dt * .55, 0, CAP); acc += dt; if (acc > .1) { acc = 0; hist.push(S); if (hist.length > 300) hist.shift(); } if ((before < CAP && S >= CAP) || (before > 0 && S <= 0)) read(); o.draw(); });
  read(); o.draw();
})();

/* ════ FIG 3: draw the stock ════ */
(() => {
  const o = mk('skcv', { mh: 480 }); if (!o) return; const rd = $('#sk-read');
  const N = 160, inflow = m => (Math.floor(m / 4) % 2 === 0 ? 75 : 25), OUT = 50;
  const truth = []; let s = 100; for (let k = 0; k <= N; k++) { truth.push(s); s += (inflow(k / 10) - OUT) * .1; }
  const square = truth.map((_, k) => inflow(k / 10) > OUT ? 200 : 100);
  let user = Array(N + 1).fill(null), shown = false, down = false;
  function geo() { const { W, H, sm } = o, X0 = sm ? 42 : 60, X1 = W - 16, A0 = 30, A1 = H * .38, B0 = H * .5, B1 = H - 34; return { X0, X1, A0, A1, B0, B1, sx: m => X0 + m / 16 * (X1 - X0), fa: v => A1 - v / 100 * (A1 - A0), fb: v => B1 - v / 300 * (B1 - B0), ib: y => (B1 - y) / (B1 - B0) * 300 }; }
  o.draw = () => {
    const { c, W, H, sm } = o, g = geo(); c.clearRect(0, 0, W, H);
    grid(c, g.X0, g.X1, [0, 50, 100], g.fa, v => v);
    c.font = fnt(600, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('FLOWS (litres per minute)', g.X0, g.A0 - 12);
    const pin = [], pout = []; for (let k = 0; k <= N; k++) { const m = k / 10; pin.push([g.sx(m), g.fa(inflow(Math.min(15.99, m)))]); pout.push([g.sx(m), g.fa(OUT)]); }
    line(c, pin, C.r, 3); line(c, pout, C.b, 3);
    label(c, 'in', g.sx(.3), g.fa(75) - 8, C.r); label(c, 'out', g.sx(.3) + (sm ? 0 : 40), g.fa(50) + 22, C.b);
    grid(c, g.X0, g.X1, [0, 100, 200, 300], g.fb, v => v);
    c.font = fnt(600, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('WATER IN THE TANK (litres): DRAW HERE', g.X0, g.B0 - 12);
    c.textAlign = 'center'; for (let m = 0; m <= 16; m += 4) { c.fillText(m + (m === 16 ? ' min' : ''), Math.min(g.sx(m), g.X1 - 16), g.B1 + 18); }
    c.fillStyle = C.gold; c.beginPath(); c.arc(g.sx(0), g.fb(100), 6, 0, TAU); c.fill();
    const up = []; user.forEach((v, k) => { if (v != null) up.push([g.sx(k / 10), g.fb(v)]); else if (up.length && up[up.length - 1]) up.push(null); });
    c.strokeStyle = C.gold; c.lineWidth = 3.5; c.beginPath(); let pen = false; up.forEach(p => { if (!p) { pen = false; return; } pen ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); pen = true; }); c.stroke();
    if (shown) { line(c, truth.map((v, k) => [g.sx(k / 10), g.fb(v)]), C.stock, 4); label(c, 'answer', g.sx(2), g.fb(200) - 10, C.stock); }
  };
  function put(e) { const g = geo(), p = ptr(o, e); if (p.y < g.B0 - 20) return; const k = clamp(Math.round((p.x - g.X0) / (g.X1 - g.X0) * N), 0, N), v = clamp(g.ib(p.y), 0, 300);
    if (put.lk != null && Math.abs(k - put.lk) > 1) { const a = Math.min(k, put.lk), b = Math.max(k, put.lk); for (let j = a; j <= b; j++) user[j] = lerp(put.lv, v, (j - put.lk) / (k - put.lk || 1)); } user[k] = v; put.lk = k; put.lv = v; o.draw(); }
  o.cv.addEventListener('pointerdown', e => { down = true; put.lk = null; o.cv.setPointerCapture(e.pointerId); put(e); });
  o.cv.addEventListener('pointermove', e => { if (down) put(e); });
  o.cv.addEventListener('pointerup', () => { down = false; });
  $('#sk-clear').addEventListener('click', () => { user = Array(N + 1).fill(null); shown = false; rd.innerHTML = 'Sketch first. The trick is to ask, minute by minute: is more coming in than going out?'; o.draw(); });
  $('#sk-show').addEventListener('click', () => {
    shown = true; const ks = user.map((v, k) => v == null ? -1 : k).filter(k => k >= 0);
    if (ks.length < 20) { rd.innerHTML = `The answer is a <b>zigzag</b> from 100 to 200 litres and back, twice. For the first 4 minutes 75 L/min comes in and 50 goes out, so the tank gains 25 L every minute. Then it loses 25 L a minute. Most people draw a <b>square wave</b> instead, copying the shape of the inflow. The stock follows the <em>difference</em> between the flows, accumulated.`; o.draw(); return; }
    const eT = ks.reduce((s, k) => s + Math.abs(user[k] - truth[k]), 0) / ks.length, eS = ks.reduce((s, k) => s + Math.abs(user[k] - square[k]), 0) / ks.length;
    rd.innerHTML = (eT < 25 ? `Excellent: your sketch was within <b>${Math.round(eT)} litres</b> of the answer on average. ` : eS < eT ? `Your sketch looks more like a <b>square wave</b> than the answer: it copies the shape of the inflow. That's the classic error Sweeney and Sterman found. ` : `Your sketch was off by about <b>${Math.round(eT)} litres</b> on average. `) + `The tank rises steadily the whole time inflow (75) is above outflow (50), and falls steadily when it's below. It peaks at the <em>end</em> of each high-inflow stretch, not the start.`;
    o.draw();
  });
  o.draw();
})();

/* ════ FIG 4: build a loop ════ */
(() => {
  const o = mk('polcv', { mh: 560 }); if (!o) return; const rd = $('#pol-read');
  const PRE = {
    money: { n: ['Savings', 'Interest earned'], s: ['+', '+'], txt: 'More savings earn more interest, which adds to savings. Leave it alone long enough and compounding takes over.' },
    thermo: { n: ['Room temperature', 'Gap above 24 °C', 'AC cooling'], s: ['+', '+', '−'], txt: 'A hotter room widens the gap above the set point, which makes the AC work harder, which cools the room. It settles at the goal.' },
    roads: { n: ['Congestion', 'Travel time', 'Car trips'], s: ['+', '−', '+'], txt: 'More congestion means longer trips, which puts some people off driving, which eases congestion. This is the loop that limits a jam, and it is also why new roads fill up: cut travel time and car trips rise to meet it.' },
    run: { n: ['Rumours', 'Withdrawals', "Bank's cash", 'Fear'], s: ['+', '−', '−', '+'], txt: 'Rumours bring withdrawals, which drain the bank\'s cash, which makes people more afraid, which spreads more rumours. Two minus signs cancel: a vicious circle.' },
    team: { n: ['Backlog', 'Pressure', 'Hours worked', 'Work done'], s: ['+', '+', '+', '−'], txt: 'A bigger backlog brings more pressure and more hours, more work gets done, and the backlog shrinks. Tara\'s manager sees only this loop.' },
  };
  let cur = 'money', sg = PRE.money.s.slice(), mids = [];
  segs('pol-pre', v => { cur = v; sg = PRE[v].s.slice(); o.draw(); });
  o.cv.addEventListener('click', e => { const p = ptr(o, e); let bi = -1, bd = 40; mids.forEach((m, i) => { const d = Math.hypot(m[0] - p.x, m[1] - p.y); if (d < bd) { bd = d; bi = i; } }); if (bi >= 0) { sg[bi] = sg[bi] === '+' ? '−' : '+'; o.draw(); } });
  o.draw = () => {
    const { c, W, H, sm } = o, P = PRE[cur], nn = P.n.length, minus = sg.filter(s => s === '−').length, kind = minus % 2 ? 'B' : 'R'; c.clearRect(0, 0, W, H);
    const cx = sm ? W / 2 : W * .3, cy = sm ? H * .27 : H / 2, R = sm ? Math.min(W * .32, 110) : Math.min(W * .19, 140);
    const pts = P.n.map((_, i) => { const a = -Math.PI / 2 + i / nn * TAU + (nn === 2 ? 0 : 0); return [cx + R * Math.cos(a) * (nn === 2 ? 1.1 : 1), cy + R * Math.sin(a)]; });
    mids = [];
    for (let i = 0; i < nn; i++) { const a = pts[i], b = pts[(i + 1) % nn]; const res = curveArrow(c, a[0], a[1], b[0], b[1], nn === 2 ? R * .7 : R * .28, kind === 'R' ? C.r : C.b, sg[i], { w: 3.5, sr: sm ? 13 : 15, ss: sm ? 17 : 20, t0: .22, t1: .8, head: 13 }); mids.push(res.mid); }
    P.n.forEach((t, i) => pill(c, t, pts[i][0], pts[i][1], { size: sm ? 12 : 14 }));
    loopBadge(c, cx, cy, kind, '', sm ? 20 : 26);
    // behaviour chart
    const X0 = sm ? 40 : W * .6, X1 = W - 20, Y1 = sm ? H * .58 : 46, Y0 = H - 34;
    c.strokeStyle = C.grid2; c.lineWidth = 1; c.beginPath(); c.moveTo(X0, Y1 - 6); c.lineTo(X0, Y0); c.lineTo(X1, Y0); c.stroke();
    c.font = fnt(600, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText(kind === 'R' ? 'TYPICAL BEHAVIOUR: EXPONENTIAL' : 'TYPICAL BEHAVIOUR: GOAL-SEEKING', X0, Y1 - 14); c.textAlign = 'right'; c.fillText('time →', X1, Y0 + 18);
    const pts2 = []; for (let k = 0; k <= 60; k++) { const t = k / 60; const v = kind === 'R' ? (Math.exp(3.2 * t) - 1) / (Math.exp(3.2) - 1) : .85 - .7 * Math.exp(-4.5 * t); pts2.push([lerp(X0, X1, t), lerp(Y0, Y1, v)]); }
    if (kind === 'B') { dashed(c, X0, lerp(Y0, Y1, .85), X1, lerp(Y0, Y1, .85), C.gold, 1.5); label(c, 'goal', X1 - 4, lerp(Y0, Y1, .85) - 8, C.gold, 'right'); }
    line(c, pts2, kind === 'R' ? C.r : C.b, 4);
    const orig = PRE[cur].s.join() === sg.join();
    rd.innerHTML = `<b>${minus} minus sign${minus === 1 ? '' : 's'}</b>: ${minus % 2 ? 'odd' : 'even'}, so this is a <span class="${kind === 'R' ? 'r' : 'bb'}">${kind === 'R' ? 'reinforcing' : 'balancing'} loop</span>. ` + (orig ? P.txt : kind === 'R' ? 'Now a change travels round the loop and comes back bigger, so the loop amplifies itself: growth, or collapse.' : 'Now a change comes back reversed, so the loop corrects itself and settles toward a goal.');
  };
  o.draw();
})();

/* ════ FIG 5: the hotel shower ════ */
(() => {
  const o = mk('shcv', { mh: 360 }); if (!o) return; const rg = $('#r-tap'), rd = $('#sh-read');
  const DELAY = 3, TAPT = p => 15 + p * .4; let buf = [], t = 0, Ts = TAPT(+rg.value), hist = [], mode = 'manual', acc = 0, inBand = 0, total = 0, swings = 0, lastSide = 0, decT = 0;
  function reset() { rg.value = 20; buf = []; t = 0; Ts = TAPT(20); hist = []; inBand = total = swings = 0; lastSide = 0; }
  $('#sh-auto').addEventListener('click', () => { reset(); mode = 'impatient'; });
  $('#sh-calm').addEventListener('click', () => { reset(); mode = 'patient'; });
  $('#sh-reset').addEventListener('click', () => { reset(); mode = 'manual'; o.draw(); read(); });
  rg.addEventListener('input', () => { mode = 'manual'; });
  function read() {
    const pct = total ? Math.round(inBand / total * 100) : 0; $('#o-tap').textContent = Math.round(TAPT(+rg.value)) + ' °C at tap';
    const who = mode === 'impatient' ? 'The impatient bather reacts only to what they feel now. ' : mode === 'patient' ? 'The patient bather makes small moves and waits for them to arrive. ' : '';
    rd.innerHTML = who + `Water at your head: <b>${Ts.toFixed(1)} °C</b>. Comfortable (36–40 °C) <b>${pct}%</b> of the time so far, with <b>${swings}</b> swing${swings === 1 ? '' : 's'} through the comfort zone. ` + (mode === 'impatient' && total > 20 * 30 ? 'Every correction is a response to water that left the tap three seconds ago.' : mode === 'patient' && total > 20 * 30 ? 'Smaller, slower corrections. Less exciting, much more comfortable.' : '');
  }
  once($('#fig-shower'), () => { if (mode === 'manual' && !buf.length) { reset(); mode = 'impatient'; } });
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    const X0 = sm ? 40 : 56, X1 = W - (sm ? 70 : 150), Y1 = 24, Y0 = H - 30, sy = v => Y0 - (v - 10) / 50 * (Y0 - Y1);
    c.fillStyle = 'rgba(46,196,182,.14)'; c.fillRect(X0, sy(40), X1 - X0, sy(36) - sy(40));
    grid(c, X0, X1, [10, 20, 30, 38, 50, 60], sy, v => v + '°');
    label(c, 'comfortable', X0 + 8, sy(40) - 6, C.b);
    const n = hist.length, sx = k => X1 - (n - 1 - k) * (X1 - X0) / 600;
    c.globalAlpha = .6; line(c, hist.map((h, k) => [sx(k), sy(h[1])]), C.gold, 2); c.globalAlpha = 1;
    line(c, hist.map((h, k) => [sx(k), sy(h[0])]), C.r, 3.5);
    if (!sm) { label(c, 'at the tap', X0 + 8, sy(58), C.gold); label(c, 'at your head', X0 + 110, sy(58), C.r); }
    // the shower head
    const hx = W - (sm ? 36 : 80), hy = 50; const col = Ts < 30 ? '#6ea8ff' : Ts < 36 ? '#9ec7ff' : Ts <= 40 ? C.b : Ts < 46 ? C.r : C.pink;
    c.fillStyle = '#8a93ad'; rr(c, hx - 30, hy - 14, 60, 16, 6); c.fill(); c.fillRect(hx - 3, hy - 40, 6, 28);
    c.fillStyle = col; for (let k = 0; k < 14; k++) { const x = hx - 24 + (k % 7) * 8 + Math.sin(t * 9 + k) * 2, y = hy + 10 + ((t * 160 + k * 37) % (H - hy - 60)); c.fillRect(x, y, 2.5, 10); }
    c.font = fnt(800, sm ? 18 : 24, F.disp); c.fillStyle = col; c.textAlign = 'center'; c.fillText(Ts.toFixed(0) + '°', hx, H - 22);
  };
  loop($('#fig-shower'), (now, dt) => {
    const steps = Math.max(1, Math.round(dt / (1 / 60)));
    for (let s = 0; s < steps; s++) {
      const h = dt / steps; t += h; buf.push([t, TAPT(+rg.value)]); while (buf.length > 1 && buf[1][0] <= t - DELAY) buf.shift();
      const target = buf[0][0] <= t - DELAY + .05 ? buf[0][1] : Ts; Ts += (target - Ts) * Math.min(1, h * 4);
      decT += h; if (decT > .5) { decT = 0; if (mode === 'impatient') rg.value = clamp(+rg.value + 1.7 * (38 - Ts), 0, 100); else if (mode === 'patient') rg.value = clamp(+rg.value + .22 * (38 - Ts), 0, 100); }
      total++; if (Ts >= 36 && Ts <= 40) inBand++; const side = Ts > 40 ? 1 : Ts < 36 ? -1 : 0; if (side && lastSide && side !== lastSide) swings++; if (side) lastSide = side;
    }
    acc += dt; if (acc > .05) { acc = 0; hist.push([Ts, TAPT(+rg.value)]); if (hist.length > 600) hist.shift(); read(); }
    o.draw();
  });
  read(); o.draw();
})();

/* ════ FIG 6: the bullwhip ════ */
(() => {
  const o = mk('bwcv', { mh: 460 }); if (!o) return; const rg = $('#r-pipe'), rd = $('#bw-read');
  const NAMES = ['Shoppers', 'Retailer', 'Wholesaler', 'Distributor', 'Brewery'], COLS = [C.ink, C.b, C.flow, C.gold, C.r];
  function sim(beta) { const T = 36, L = 3, a = .35, th = .3, S = 12, tiers = 4; let I = Array(tiers).fill(12), E = Array(tiers).fill(4), pipe = [...Array(tiers)].map(() => Array(L).fill(4)); const ord = [...Array(tiers + 1)].map(() => []);
    for (let t = 0; t < T; t++) { let dem = t >= 4 ? 8 : 4; ord[0].push(dem); for (let k = 0; k < tiers; k++) { const arr = pipe[k].shift(); I[k] += arr - dem; E[k] += th * (dem - E[k]); const SL = pipe[k].reduce((s, v) => s + v, 0); const od = Math.max(0, E[k] + a * (S - I[k]) + a * beta * (E[k] * L - SL)); pipe[k].push(od); ord[k + 1].push(od); dem = od; } } return ord; }
  let data = sim(+rg.value / 100), shown = 0;
  rg.addEventListener('input', () => { data = sim(+rg.value / 100); shown = 36; o.draw(); });
  once($('#fig-bullwhip'), () => tween(2600, t => { shown = Math.round(t * 36); o.draw(); }));
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); $('#o-pipe').textContent = rg.value + '%';
    const max = Math.max(45, ...data.flat()), X0 = sm ? 40 : 56, X1 = W - (sm ? 16 : 130), Y1 = 30, Y0 = H - 34, sx = t => X0 + t / 35 * (X1 - X0), sy = v => Y0 - v / max * (Y0 - Y1);
    grid(c, X0, X1, ticks(0, max, 4), sy, v => v);
    c.font = fnt(600, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('CASES ORDERED PER WEEK', X0, Y1 - 12); c.textAlign = 'center'; for (let t = 0; t <= 35; t += 5) xt(c, 'wk ' + t, sx(t), X0, X1, Y0 + 18);
    for (let k = 4; k >= 0; k--) { const pts = data[k].slice(0, Math.max(1, shown)).map((v, t) => [sx(t), sy(v)]); line(c, pts, COLS[k], k === 0 ? 3.5 : 2.5); }
    if (shown >= 36) { if (sm) { NAMES.forEach((nm, k) => label(c, nm, X0 + 6 + (k % 3) * ((W - 60) / 3), Y1 + 6 + Math.floor(k / 3) * 22, COLS[k])); } else { const ys = data.map(d => sy(d[35])), order = ys.map((y, k) => [y, k]).sort((a, b) => a[0] - b[0]); let last = -99; order.forEach(([y, k]) => { y = Math.max(y, last + 20); last = y; label(c, NAMES[k], X1 + 10, y + 4, COLS[k]); }); } }
    const pk = data.map(d => Math.max(...d)); const ratio = pk[4] / 8;
    rd.innerHTML = `Shoppers' demand only doubled, from 4 to 8. The brewery's orders peaked at <b>${pk[4].toFixed(0)} cases a week</b>, about <b>${ratio.toFixed(1)}×</b> the new demand, and the retailer's at ${pk[1].toFixed(0)}. ` + (+rg.value < 40 ? 'Each player forgets what is already in the pipeline, over-orders, then slashes orders when the beer finally arrives.' : +rg.value < 90 ? 'Counting the pipeline tames the swings, though delays still amplify them upstream.' : 'With full attention to the pipeline, the whip barely cracks. The structure was the problem, not the people.');
  };
  o.draw();
})();

/* ════ FIG 7: day 29 ════ */
(() => {
  const o = mk('lilycv', { mh: 460 }); if (!o) return; const rg = $('#r-day'), cb = $('#c-lim'), rd = $('#lily-read');
  const expo = d => Math.pow(2, d - 30), logi = d => { const a0 = Math.pow(2, -30), r = Math.LN2 * 1.0; return 1 / (1 + (1 / a0 - 1) * Math.exp(-r * d * 1.0)); };
  const rnd = seeded(29), PADS = []; for (let i = 0; i < 900; i++) { const a = rnd() * TAU, rr2 = Math.sqrt(rnd()); PADS.push([Math.cos(a) * rr2, Math.sin(a) * rr2 * .62, .6 + rnd() * .6]); }
  PADS.sort((p, q) => Math.hypot(p[0] + .6, p[1] - .1) - Math.hypot(q[0] + .6, q[1] - .1));
  rg.addEventListener('input', () => o.draw()); cb.addEventListener('change', () => o.draw());
  o.draw = () => {
    const { c, W, H, sm } = o, d = +rg.value, lim = cb.checked; c.clearRect(0, 0, W, H); $('#o-day').textContent = 'day ' + d;
    const cov = lim ? logi(d) : Math.min(1, expo(d));
    const px = sm ? W / 2 : W * .25, py = sm ? H * .24 : H / 2, prx = sm ? W * .42 : W * .21, pry = prx * .62;
    c.fillStyle = '#163a4a'; c.beginPath(); c.ellipse(px, py, prx, pry, 0, 0, TAU); c.fill(); c.strokeStyle = '#3b6d55'; c.lineWidth = 5; c.stroke();
    const np = Math.round(cov * PADS.length); for (let i = 0; i < np; i++) { const p = PADS[i]; c.fillStyle = i % 9 === 0 ? '#5fb36b' : '#3f9a55'; c.beginPath(); c.arc(px + p[0] * prx * .97, py + p[1] / .62 * pry * .97, prx * .055 * p[2], 0, TAU); c.fill(); }
    if (np > 30) for (let i = 0; i < np; i += 97) { const p = PADS[i]; c.fillStyle = '#f7c6d9'; c.beginPath(); c.arc(px + p[0] * prx * .97, py + p[1] / .62 * pry * .97, 3, 0, TAU); c.fill(); }
    c.font = fnt(800, sm ? 22 : 30, F.disp); c.fillStyle = C.ink; c.textAlign = 'center'; c.fillText((cov * 100 < 1 && cov > 0 ? (cov * 100).toFixed(cov * 100 < .1 ? 3 : 1) : Math.round(cov * 100)) + '% covered', px, py + pry + (sm ? 30 : 40));
    const X0 = sm ? 44 : W * .52, X1 = W - 18, Y1 = sm ? H * .58 : 36, Y0 = H - 34, sx = v => X0 + v / 40 * (X1 - X0), sy = v => Y0 - Math.min(v, 1.25) / 1.25 * (Y0 - Y1);
    grid(c, X0, X1, [0, .5, 1], sy, v => Math.round(v * 100) + '%'); c.font = fnt(500, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; for (let k = 0; k <= 40; k += 10) xt(c, 'day ' + k, sx(k), X0, X1, Y0 + 18);
    const pe = []; for (let k = 0; k <= 40; k += .25) { const v = expo(k); if (v > 1.25) { pe.push([sx(k), sy(1.25)]); break; } pe.push([sx(k), sy(v)]); }
    line(c, pe, C.r, 3); label(c, 'doubling, no limit', sx(31) + 6, sy(1.18), C.r, sm ? 'right' : 'left');
    if (lim) { const pl = []; for (let k = 0; k <= 40; k += .25) pl.push([sx(k), sy(logi(k))]); line(c, pl, C.b, 3.5); label(c, 'with crowding (S-curve)', sx(40), sy(1) + 24, C.b, 'right'); }
    const v = lim ? logi(d) : expo(d); c.fillStyle = C.gold; c.beginPath(); c.arc(sx(d), sy(Math.min(v, 1.25)), 6, 0, TAU); c.fill(); dashed(c, sx(d), Y0, sx(d), Y1, 'rgba(255,209,102,.4)');
    let s;
    if (lim) s = d < 25 ? `With a limit the early days look the same: <b>${(logi(d) * 100).toFixed(2)}%</b>. Growth slows only once crowding starts to bite.` : d <= 32 ? `Day ${d}: <b>${Math.round(logi(d) * 100)}%</b>. Now the balancing loop is taking over from the reinforcing one. The curve bends.` : `Day ${d}: <b>${Math.round(logi(d) * 100)}%</b> and levelling off at the pond's capacity: an <b>S-curve</b>. Without the limit, the lily would now need ${Math.round(expo(d))} ponds.`;
    else s = d < 29 ? `Day ${d}: the lily covers <b>${expo(d) * 100 < 1 ? (expo(d) * 100).toFixed(expo(d) * 100 < .1 ? 3 : 2) : Math.round(expo(d) * 100)}%</b> of the pond. ${d < 25 ? 'Nothing to worry about, it seems.' : 'Still less than a quarter. Plenty of time?'}` : d === 29 ? `Day 29: <b>half the pond</b>. One day left. The last doubling is as big as all the growth before it.` : d === 30 ? `Day 30: <b>the pond is covered</b>. Everything under it chokes.` : `Day ${d}: unchecked, the lily would need <b>${num(expo(d))} ponds</b>. Nothing grows exponentially forever; something always stops it.`;
    rd.innerHTML = s;
  };
  o.draw();
})();

/* ════ FIG 8: run a fishery ════ */
(() => {
  const o = mk('fishcv', { mh: 420 }); if (!o) return; const rg = $('#r-fleet'), rd = $('#fish-read'); let pol = 'grow', res = null, shown = 0;
  function sim() { let Fh = 1000, B = pol === 'fixed' ? +rg.value : 20; const r = .9, K = 1000, T = 120, q = .0035, c = 1.05, out = []; let tot = 0;
    for (let y = 0; y <= 40; y++) { const g = r * Fh * (1 - Fh / K) * (Fh - T) / (K / 2); let ct = q * B * Fh; if (pol === 'quota') ct = Math.min(ct, Math.max(0, .3 * (Fh - 250))); out.push({ F: Fh, B, ct }); Fh = Math.max(0, Fh + g - ct); tot += ct; if (pol === 'grow') { B *= (ct / B) > c ? 1.2 : .96; } if (pol === 'quota') { B *= (ct / B) > c ? 1.1 : .97; } }
    return { out, tot }; }
  segs('fish-pol', v => { pol = v; $('#fish-fleet-row').style.opacity = v === 'fixed' ? 1 : .35; res = sim(); shown = 41; o.draw(); });
  rg.addEventListener('input', () => { if (pol !== 'fixed') return; res = sim(); shown = 41; o.draw(); });
  $('#fish-play').addEventListener('click', () => { res = sim(); tween(4200, t => { shown = Math.round(t * 41); o.draw(); }); });
  $('#fish-fleet-row').style.opacity = .35;
  once($('#fig-fish'), () => { res = sim(); tween(4200, t => { shown = Math.round(t * 41); o.draw(); }); });
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); $('#o-fleet').textContent = rg.value + ' boats'; if (!res) res = sim();
    const X0 = sm ? 44 : 60, X1 = W - (sm ? 16 : 120), Y1 = 30, Y0 = H - 34, sx = y => X0 + y / 40 * (X1 - X0), sy = v => Y0 - v / 1000 * (Y0 - Y1);
    grid(c, X0, X1, [0, 250, 500, 750, 1000], sy, v => v);
    c.font = fnt(600, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('FISH (thousand tonnes) · BOATS ×5 · CATCH ×5', X0, Y1 - 12); c.textAlign = 'center'; for (let y = 0; y <= 40; y += 10) xt(c, 'year ' + y, sx(y), X0, X1, Y0 + 18);
    const d = res.out.slice(0, Math.max(1, shown)); const bw = (X1 - X0) / 41 * .6;
    d.forEach((p, y) => { c.fillStyle = 'rgba(255,209,102,.55)'; c.fillRect(sx(y) - bw / 2, sy(Math.min(1000, p.ct * 5)), bw, Y0 - sy(Math.min(1000, p.ct * 5))); });
    line(c, d.map((p, y) => [sx(y), sy(p.F)]), C.b, 3.5); line(c, d.map((p, y) => [sx(y), sy(Math.min(1000, p.B * 5))]), C.r, 3);
    if (shown >= 41 && !sm) { const L = res.out[40]; const ys = [[sy(L.F), 'fish', C.b], [sy(Math.min(1000, L.B * 5)), 'boats', C.r], [sy(Math.min(1000, L.ct * 5)), 'catch', C.gold]].sort((a, b) => a[0] - b[0]); let last = -99; ys.forEach(([y, t, col]) => { y = Math.max(y, last + 22); last = y; label(c, t, X1 + 10, y + 4, col); }); }
    if (sm && shown >= 41) { label(c, 'fish', X0 + 8, Y1 + 8, C.b); label(c, 'boats', X0 + 60, Y1 + 8, C.r); label(c, 'catch', X0 + 124, Y1 + 8, C.gold); }
    const L = res.out[Math.min(40, Math.max(0, shown - 1))], fin = res.out[40], dead = fin.F < 50, collapseY = res.out.findIndex(p => p.F < 50);
    const tot = Math.round(res.out.reduce((s, p) => s + p.ct, 0));
    rd.innerHTML = shown < 41 ? `Year ${Math.max(0, shown - 1)}: <b>${Math.round(L.F)}</b> thousand tonnes of fish, ${Math.round(L.B)} boats.` :
      pol === 'grow' ? `The fleet kept investing while each boat was profitable, and the profit signal came too late. The fish <b>collapsed in year ${collapseY}</b>. Total catch over 40 years: <b>${num(tot)}</b>, and nothing left to catch.` :
      pol === 'quota' ? `The catch is tied to the stock: when fish get scarce, the quota falls before the stock does. The fish settle near <b>${Math.round(fin.F)}</b> and the catch keeps coming for 40 years: <b>${num(tot)}</b> in total. That's an information link from the stock to the decision.` :
      dead ? `${rg.value} boats is more than the stock can bear: the fish <b>collapsed in year ${collapseY}</b>, and the total catch was just <b>${num(tot)}</b>. Try fewer boats.` : `${rg.value} boats: the fish settle at <b>${Math.round(fin.F)}</b> and the 40-year catch is <b>${num(tot)}</b>. ${+rg.value >= 100 ? 'Close to the edge: a little more effort and the stock would slide past the point of no return.' : +rg.value <= 50 ? 'Safe, but you could catch more.' : 'A healthy, steady fishery.'}`;
  };
  o.draw();
})();

/* ════ FIG 9: six societies, one aquifer ════ */
(() => {
  const o = mk('comcv', { mh: 440 }); if (!o) return; const rg = $('#r-pumps'), cb = $('#c-rules'), rd = $('#com-read'); let res = null, shown = 16;
  function sim(p, rules) { let A = 100, net = 0, others = 3; const R = 10, cost = .5, out = [];
    for (let y = 0; y < 15; y++) { if (y >= 2) others = Math.max(3, p); const yld = Math.min(1, A / 100); let mine = p * yld, tot = (p + 5 * others) * yld, act = p;
      if (rules) { const cap = R / 6; mine = Math.min(mine, cap); act = Math.min(p, Math.ceil(cap / Math.max(yld, .01))); tot = Math.min(tot, R); }
      out.push({ A, others: rules ? Math.min(others, 2) : others, mine, net }); const rec = (y === 8 || y === 9) ? 3 : R; A = Math.min(120, Math.max(0, A + rec - tot)); net += mine - cost * act; }
    out.push({ A, others: out[14].others, mine: 0, net }); return out; }
  function run(anim) { res = sim(+rg.value, cb.checked); if (anim) tween(3000, t => { shown = Math.round(t * 16); o.draw(); }); else { shown = 16; o.draw(); } }
  rg.addEventListener('input', () => run(false)); cb.addEventListener('change', () => run(true)); $('#com-play').addEventListener('click', () => run(true));
  once($('#fig-commons'), () => run(true));
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); $('#o-pumps').textContent = rg.value + (rg.value === '1' ? ' pump' : ' pumps'); if (!res) res = sim(+rg.value, cb.checked);
    const cur = res[Math.min(15, Math.max(0, shown - 1))];
    // societies + aquifer cross-section
    const gx = sm ? 16 : 20, gw = sm ? W - 32 : W * .44, gy = 40, gh = sm ? H * .42 : H - 80;
    c.fillStyle = '#3a2f26'; c.fillRect(gx, gy + 40, gw, gh - 40);
    const lvl = cur.A / 120, wy = gy + gh - lvl * (gh - 50); c.fillStyle = 'rgba(110,168,255,.55)'; c.fillRect(gx, wy, gw, gy + gh - wy);
    c.font = fnt(600, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('AQUIFER', gx + 6, gy + gh - 8);
    for (let s = 0; s < 6; s++) { const bx = gx + 8 + s * (gw - 16) / 6, bw2 = (gw - 16) / 6 - 8, pumps = s === 0 ? +rg.value : cur.others; c.fillStyle = s === 0 ? C.r : '#59617e'; rr(c, bx, gy, bw2, 34, 4); c.fill(); c.fillStyle = '#15192b'; c.font = fnt(800, 11); c.textAlign = 'center'; c.fillText(s === 0 ? 'YOU' : 'S' + (s + 1), bx + bw2 / 2, gy + 21);
      for (let k = 0; k < pumps; k++) { const px = bx + 6 + k * (bw2 - 12) / Math.max(1, pumps - 1 || 1), dry = wy > gy + gh - 6; c.strokeStyle = dry ? C.pink : s === 0 ? C.r : '#8a93ad'; c.lineWidth = 2; c.beginPath(); c.moveTo(pumps === 1 ? bx + bw2 / 2 : px, gy + 34); c.lineTo(pumps === 1 ? bx + bw2 / 2 : px, gy + gh - 4); c.stroke(); } }
    // chart
    const X0 = sm ? 40 : W * .54, X1 = W - 18, Y1 = sm ? gy + gh + 46 : 36, Y0 = H - 30, sx = y => X0 + y / 15 * (X1 - X0), sy = v => Y0 - v / 120 * (Y0 - Y1);
    grid(c, X0, X1, [0, 60, 120], sy, v => v); c.font = fnt(600, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('WATER IN THE AQUIFER', X0, Y1 - 12); c.textAlign = 'center'; for (let y = 0; y <= 15; y += 5) xt(c, 'yr ' + y, sx(y), X0, X1, Y0 + 18);
    c.fillStyle = 'rgba(239,111,154,.12)'; c.fillRect(sx(8), Y1, sx(10) - sx(8), Y0 - Y1); c.fillStyle = C.pink; c.font = fnt(600, 10, F.mono); c.fillText('DROUGHT', (sx(8) + sx(10)) / 2, Y1 + 12);
    line(c, res.slice(0, Math.max(1, shown)).map((p, y) => [sx(y), sy(p.A)]), C.flow, 3.5);
    const fin = res[15], best = { free: [3.5, 6.1, 8.0, 4.3, -.3, -5.4] };
    rd.innerHTML = shown < 16 ? `Year ${Math.max(0, shown - 1)}: aquifer at <b>${Math.round(cur.A)}</b>.` :
      cb.checked ? `With a shared meter and a cap equal to the recharge, the aquifer ends at <b>${Math.round(fin.A)}</b>, even after the drought, and your society's net benefit is <b>₹${(fin.net * 2).toFixed(1)} lakh</b>. Extra pumps would sit idle, so nobody gains by drilling. ${+rg.value === 1 ? "With one pump you can't even draw your full share: try two." : "Everyone does better than the free-for-all, where even the best choice earns about ₹16 lakh."}` :
      `With ${rg.value} pump${rg.value === '1' ? '' : 's'}, and neighbours matching whoever drills hardest, the aquifer ends at <b>${Math.round(fin.A)}</b> and your 15-year net benefit is <b>₹${(fin.net * 2).toFixed(1)} lakh</b>. ${+rg.value >= 4 ? 'Pumping hard pays for a few years, then everyone pays for deeper, drier wells.' : +rg.value <= 2 ? 'Restraint alone barely helps: the others still pump, and you just get less.' : 'This is about the best you can do alone, and the aquifer still falls.'} Now tick the rules box.`;
  };
  o.draw();
})();

/* ════ share helpers with stfigs.js ════ */
window.__st = { $, $$, RM, esc, clamp, lerp, TAU, ease, num, seeded, C, F, fnt, mk, ptr, loop, once, tween, grid, ticks, label, xt, dashed, line, rr, arrowHead, pill, curveArrow, loopBadge, segs };
function segs(id, fn) { const el = $('#' + id); if (!el) return () => null; const bs_ = $$('button', el); bs_.forEach(b => b.addEventListener('click', () => { bs_.forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); })); return () => $('button.on', el)?.dataset.v; }
})();
