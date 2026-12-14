/* lrn · No.40 · The Persuasion Machine
 * pm.js: helpers, chrome, the signature "Ira's brand kit" pouch, the halftone-eye hero, figures 1–9.
 * pmfigs.js reads the shared helpers from window.__pm and draws figures 10–18.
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
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function seeded(s) { s = s % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const inr = v => '₹' + Math.round(v).toLocaleString('en-IN');

/* ════ theme ════ */
const C = { bg: '#0f0d16', grid: 'rgba(255,255,255,.07)', grid2: 'rgba(255,255,255,.22)', ax: '#a59db3', ink: '#fbf5ea', mute: '#7c748a', c: '#19b4e6', m: '#ff2e88', y: '#ffd23a', turm: '#f2a81d', coffee: '#6b3f2a', brown: '#3a2414', green: '#35c28a', panel: '#221d2e', kraft: '#c9a27a' };
const F = { ui: 'Sora, system-ui, sans-serif', mono: '"Fragment Mono", ui-monospace, monospace', disp: 'Anton, Impact, sans-serif', hand: '"Shantell Sans", "Comic Sans MS", cursive', serif: '"Brygada 1918", Georgia, serif' };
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
function ptr(o, e) { const r = o.cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * o.W / r.width, y: (e.clientY - r.top) * o.H / r.height }; }
// drag helper: onDown(p) returns true to start a drag
function drag(o, onDown, onMove, onUp) {
  let on = false;
  o.cv.addEventListener('pointerdown', e => { const p = ptr(o, e); if (onDown(p)) { on = true; o.cv.setPointerCapture(e.pointerId); o.cv.style.cursor = 'grabbing'; e.preventDefault(); } });
  o.cv.addEventListener('pointermove', e => { if (on) onMove(ptr(o, e)); });
  const up = () => { if (!on) return; on = false; o.cv.style.cursor = ''; onUp && onUp(); };
  o.cv.addEventListener('pointerup', up); o.cv.addEventListener('pointercancel', up);
}

/* ════ animation ════ */
const loops = []; const vio = new IntersectionObserver(es => es.forEach(e => { const o = e.target._loop; if (o) o.vis = e.isIntersecting; }), { rootMargin: '100px 0px' });
function loop(el, fn) { const o = { fn, vis: false }; el._loop = o; loops.push(o); vio.observe(el); }
let lastT = performance.now(); (function fr(now) { const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; loops.forEach(o => o.vis && o.fn(now / 1000, dt)); requestAnimationFrame(fr); })(lastT);
function once(el, fn, th = .4) { new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th }).observe(el); }
function tween(ms, fn, done) { if (RM) { fn(1); done && done(); return; } const t0 = performance.now(); (function f(now) { const t = clamp((now - t0) / ms, 0, 1); fn(t); if (t < 1) requestAnimationFrame(f); else done && done(); })(t0); }
function flash(el) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 600); }
function segBind(sel, fn) { const box = $(sel); if (!box) return; $$('button', box).forEach(b => b.addEventListener('click', () => { $$('button', box).forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); })); }

/* ════ drawing helpers ════ */
function rr(c, x, y, w, h, r) { c.beginPath(); r = Math.max(0, Math.min(r, w / 2, h / 2)); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
function grid(c, X0, X1, ys, sy, fmt) { c.font = fnt(400, 11, F.mono); c.textAlign = 'right'; c.textBaseline = 'middle'; ys.forEach(v => { const y = sy(v); c.strokeStyle = v === 0 ? C.grid2 : C.grid; c.lineWidth = 1; c.beginPath(); c.moveTo(X0, y); c.lineTo(X1, y); c.stroke(); c.fillStyle = C.ax; c.fillText(fmt(v), X0 - 7, y); }); c.textBaseline = 'alphabetic'; }
function ticks(min, max, n = 5) { const st0 = (max - min) / n, mag = Math.pow(10, Math.floor(Math.log10(st0))), r = st0 / mag, st = (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * mag, out = []; for (let v = Math.ceil(min / st) * st; v <= max + 1e-9; v += st) out.push(Math.abs(v) < 1e-9 ? 0 : +v.toPrecision(12)); return out; }
function label(c, txt, x, y, col, align = 'left', bg = 'rgba(15,13,22,.92)', size = 12) { c.font = fnt(700, size); const w = c.measureText(txt).width; let lx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; c.fillStyle = bg; rr(c, lx - 6, y - size - 1, w + 12, size + 8, 5); c.fill(); c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(txt, lx, y + 1); }
function dashed(c, x0, y0, x1, y1, col, w = 1.2, d = [4, 4]) { c.save(); c.setLineDash(d); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.restore(); }
function line(c, pts, col, w = 2.5) { if (pts.length < 2) return; c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
function fitText(c, t, w) { if (c.measureText(t).width <= w) return t; while (t.length > 1 && c.measureText(t + '…').width > w) t = t.slice(0, -1); return t.length > 1 ? t + '…' : ''; }
// halftone dots inside a rect (decoration)
function halftone(c, x, y, w, h, col, sp = 7, rmax = 1.6) { c.fillStyle = col; c.beginPath(); for (let j = 0; j * sp < h; j++) for (let i = 0; i * sp < w; i++) { const px = x + i * sp + (j % 2) * sp / 2, py = y + j * sp; c.moveTo(px + rmax, py); c.arc(px, py, rmax, 0, TAU); } c.fill(); }
// a starburst sticker
function burst(c, x, y, r, n, col, rot = 0) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i / (n * 2) * TAU, rr2 = i % 2 ? r * .82 : r; c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } c.closePath(); c.fill(); }

/* ════ Ira's pouch: drawn in a 300 × 400 box, built element by element ════ */
const KIT = [
  ['A plain brown bag', 'Before any branding, nothing in anyone\'s memory.'],
  ['An empty label', 'A brand is the memories a name unlocks. Hers has none yet.'],
  ['Turmeric yellow', 'A colour no rival on the coffee shelf uses, so the pack gets seen.'],
  ['₹449 for 250 g, heavy pouch', 'Price and pack set expectations, and expectations shape taste.'],
  ['One look, everywhere', 'The same kolam band on pack, box, site and posts, so every exposure adds up.'],
  ['A sound: the tumbler clink', 'Three notes at the end of every film, paired with warm mornings.'],
  ['A mark that works alone', 'Tumbler-in-davara logo, same size and place, every time.'],
  ['The film: "6 a.m."', 'A story with one feeling, homesickness, and the yellow pack in every shot.'],
  ['Three associations', 'Strong · home · morning. Everything else goes on the back.'],
  ['A position: "Strong like home"', 'Home-style filter coffee for people who grew up on it and moved away.'],
  ['The name: Davara', 'Easy to say, round and warm, tied to the coffee ritual itself.'],
  ['Three pack sizes', '₹99 trial, ₹449 main, ₹1,549 family: the middle looks sensible.'],
  ['A subscription habit', 'Reliable, not random: it arrives before the old pack runs out.'],
  ['An honest rating sticker', 'Real reviews from 500 free samples, printed as they are.'],
  ['A no-tricks promise', 'No fake timers, no pre-ticked boxes, cancel in one tap.'],
  ['Launch', 'A complete brand, every piece with a reason behind it.'],
];
// kolam-like band: a row of dots with loops
function kolam(c, x0, x1, y, s, col) {
  c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2.2; const n = Math.max(3, Math.floor((x1 - x0) / s)), sp = (x1 - x0) / n;
  for (let i = 0; i < n; i++) { const cx = x0 + sp * (i + .5); c.beginPath(); c.arc(cx, y, 2.4, 0, TAU); c.fill(); c.beginPath(); c.moveTo(cx - sp / 2, y); c.quadraticCurveTo(cx - sp / 4, y - sp * .55, cx, y - sp * .02); c.quadraticCurveTo(cx + sp / 4, y + sp * .55, cx + sp / 2, y); c.stroke(); c.beginPath(); c.moveTo(cx - sp / 2, y); c.quadraticCurveTo(cx - sp / 4, y + sp * .55, cx, y + sp * .02); c.quadraticCurveTo(cx + sp / 4, y - sp * .55, cx + sp / 2, y); c.stroke(); }
}
function tumblerMark(c, cx, cy, s, col) {
  c.fillStyle = col; c.strokeStyle = col;
  // davara: a wide low bowl
  c.beginPath(); c.moveTo(cx - 46 * s, cy + 6 * s); c.lineTo(cx + 46 * s, cy + 6 * s); c.lineTo(cx + 34 * s, cy + 26 * s); c.lineTo(cx - 34 * s, cy + 26 * s); c.closePath(); c.fill();
  c.fillRect(cx - 50 * s, cy + 2 * s, 100 * s, 6 * s);
  // tumbler: tall tapered cup, slightly offset
  c.beginPath(); c.moveTo(cx - 22 * s, cy - 50 * s); c.lineTo(cx + 22 * s, cy - 50 * s); c.lineTo(cx + 16 * s, cy + 4 * s); c.lineTo(cx - 16 * s, cy + 4 * s); c.closePath(); c.fill();
  c.fillRect(cx - 25 * s, cy - 54 * s, 50 * s, 6 * s);
  // steam
  c.lineWidth = 4 * s; c.lineCap = 'round'; for (const dx of [-9, 7]) { c.beginPath(); c.moveTo(cx + dx * s, cy - 62 * s); c.bezierCurveTo(cx + (dx - 8) * s, cy - 72 * s, cx + (dx + 8) * s, cy - 80 * s, cx + dx * s, cy - 92 * s); c.stroke(); }
}
function drawPouch(c, X, Y, S, st, fresh = 1, t = 0) {
  c.save(); c.translate(X, Y); c.scale(S, S);
  const A = k => k < st ? 1 : k === st ? fresh : 0;
  const yel = A(2), body = yel >= 1 ? C.turm : yel > 0 ? mix(C.kraft, C.turm, yel) : C.kraft;
  // shadow
  c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(150, 396, 130, 9, 0, 0, TAU); c.fill();
  // size tags behind (step 11)
  if (A(11)) { c.globalAlpha = A(11); smallPouch(c, -6, 190, .42, body); smallPouch(c, 232, 120, .62, body); c.globalAlpha = 1; }
  // body
  c.fillStyle = body; c.beginPath(); c.moveTo(34, 40); c.lineTo(266, 40); c.quadraticCurveTo(284, 220, 276, 386); c.quadraticCurveTo(150, 396, 24, 386); c.quadraticCurveTo(16, 220, 34, 40); c.closePath(); c.fill();
  // paper texture: halftone
  c.save(); c.clip(); halftone(c, 20, 40, 270, 360, 'rgba(60,30,10,.09)', 8, 1.3);
  // gloss on launch
  if (A(15)) { c.globalAlpha = .28 * A(15); const g = c.createLinearGradient(40, 0, 200, 400); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.45, 'rgba(255,255,255,.9)'); g.addColorStop(.55, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 300, 400); c.globalAlpha = 1; }
  c.restore();
  // crimp top
  c.fillStyle = yel >= 1 ? '#d58f10' : '#ad8660'; c.beginPath(); c.moveTo(34, 40); for (let i = 0; i <= 29; i++) c.lineTo(34 + i * 8, i % 2 ? 24 : 30); c.lineTo(266, 40); c.closePath(); c.fill();
  // zip line (step 3)
  if (A(3)) { c.globalAlpha = A(3); dashed(c, 40, 58, 260, 58, 'rgba(58,36,20,.55)', 2, [6, 4]); c.font = fnt(700, 15, F.ui); c.fillStyle = C.brown; c.textAlign = 'left'; c.fillText('250 g', 46, 344); c.textAlign = 'right'; c.font = fnt(400, 26, F.disp); c.fillText('₹449', 254, 346); c.globalAlpha = 1; }
  // kolam band (step 4)
  if (A(4)) { c.globalAlpha = A(4); c.fillStyle = 'rgba(58,36,20,.92)'; c.fillRect(25, 354, 251, 30); kolam(c, 30, 270, 369, 22, yel >= 1 ? C.turm : '#e8d3b5'); c.globalAlpha = 1; }
  // label (steps 1 → replaced by the name at step 10)
  const nameA = A(10);
  if (A(1) && nameA < 1) { c.globalAlpha = A(1) * (1 - nameA); c.fillStyle = '#fbf5ea'; rr(c, 66, 212, 168, 54, 6); c.fill(); c.save(); c.setLineDash([5, 4]); c.strokeStyle = 'rgba(58,36,20,.5)'; c.lineWidth = 2; rr(c, 72, 218, 156, 42, 4); c.stroke(); c.restore(); c.fillStyle = 'rgba(58,36,20,.6)'; c.font = fnt(600, 17, F.hand); c.textAlign = 'center'; c.fillText('brand goes here', 150, 245); c.globalAlpha = 1; }
  if (nameA) { c.globalAlpha = nameA; c.fillStyle = C.brown; c.font = fnt(400, 64, F.disp); c.textAlign = 'center'; c.fillText('DAVARA', 150, 266); c.globalAlpha = 1; }
  // sound (step 5)
  if (A(5)) { c.globalAlpha = A(5); c.strokeStyle = C.brown; c.lineWidth = 3; c.lineCap = 'round'; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(232, 86, 8 + k * 8, -.7, .7); c.stroke(); } c.fillStyle = C.brown; c.beginPath(); c.arc(228, 86, 4, 0, TAU); c.fill(); c.font = fnt(600, 12, F.hand); c.textAlign = 'center'; c.fillText('clink', 242, 126); c.globalAlpha = 1; }
  // logo (step 6)
  if (A(6)) { c.globalAlpha = A(6); tumblerMark(c, 150, 166, .95, C.brown); c.globalAlpha = 1; }
  // film badge (step 7)
  if (A(7)) { c.globalAlpha = A(7); c.fillStyle = C.brown; rr(c, 44, 70, 58, 30, 6); c.fill(); c.fillStyle = yel >= 1 ? C.turm : '#e8d3b5'; c.beginPath(); c.moveTo(54, 77); c.lineTo(54, 93); c.lineTo(66, 85); c.closePath(); c.fill(); c.font = fnt(700, 11, F.ui); c.textAlign = 'left'; c.fillText('6 a.m.', 69, 89); c.globalAlpha = 1; }
  // tagline (step 9)
  if (A(9)) { c.globalAlpha = A(9); c.fillStyle = C.brown; c.font = fnt(600, 21, F.hand); c.textAlign = 'center'; c.fillText('Strong like home', 150, 296); c.globalAlpha = 1; }
  // associations (step 8)
  if (A(8)) { c.globalAlpha = A(8); c.fillStyle = 'rgba(58,36,20,.8)'; c.font = fnt(400, 11.5, F.mono); c.textAlign = 'center'; c.fillText('STRONG · HOME · MORNING', 150, 318); c.globalAlpha = 1; }
  // subscription sticker (step 12)
  if (A(12)) { c.globalAlpha = A(12); c.fillStyle = C.c; c.beginPath(); c.arc(60, 168, 28, 0, TAU); c.fill(); c.fillStyle = '#06202b'; c.font = fnt(800, 8, F.ui); c.textAlign = 'center'; c.fillText('SUBSCRIBE', 60, 162); c.font = fnt(400, 14, F.disp); c.fillText('SAVE 10%', 60, 178); c.globalAlpha = 1; }
  // rating (step 13)
  if (A(13)) { c.globalAlpha = A(13); burst(c, 242, 172, 29, 12, C.m, .1); c.fillStyle = '#fff'; c.font = fnt(400, 16, F.disp); c.textAlign = 'center'; c.fillText('★ 4.4', 242, 174); c.font = fnt(700, 7, F.ui); c.fillText('412 REVIEWS', 242, 185); c.globalAlpha = 1; }
  // promise (step 14)
  if (A(14)) { c.globalAlpha = A(14); c.fillStyle = C.brown; rr(c, 62, 360, 176, 18, 9); c.fill(); c.fillStyle = '#fbf5ea'; c.font = fnt(700, 9, F.ui); c.textAlign = 'center'; c.fillText('NO TRICKS · CANCEL IN ONE TAP', 150, 372); c.globalAlpha = 1; }
  // launch sparkles (step 15)
  if (A(15)) { c.globalAlpha = A(15); [[16, 34, 1], [290, 180, .8], [12, 240, .7], [286, 330, .9]].forEach(([x, y, s], i) => { const k = 1 + .25 * Math.sin(t * 3 + i * 2); c.fillStyle = [C.y, C.m, C.c, C.y][i]; c.beginPath(); for (let j = 0; j < 8; j++) { const a = j / 8 * TAU, r = (j % 2 ? 4 : 13) * s * k; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fill(); }); c.globalAlpha = 1; }
  c.restore();
}
function smallPouch(c, x, y, s, col) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.beginPath(); c.moveTo(34, 40); c.lineTo(266, 40); c.quadraticCurveTo(284, 220, 276, 386); c.quadraticCurveTo(150, 396, 24, 386); c.quadraticCurveTo(16, 220, 34, 40); c.closePath(); c.fill(); c.fillStyle = 'rgba(0,0,0,.18)'; c.fill(); c.restore(); }
function mix(a, b, t) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',')})`; }

/* ════ chrome: contents, masthead, progress, reveals, lightbox ════ */
const mast = $('#mast'), hero = $('#hero'), prog = $('#progress');
const tocItems = $$('section[data-ch], .part'), toc = $('#toc'), tocBtn = $('#toc-btn'); let n = 0;
toc.innerHTML = tocItems.map(s => s.classList.contains('part') ? `<a href="#${s.id}" class="tpart">${esc($('.part-in span', s).textContent)} · ${esc($('h2', s).textContent)}</a>` : `<a href="#${s.id}"><small>${s.id === 'ch-open' ? '00' : s.id === 'ch-end' ? '—' : String(++n).padStart(2, '0')}</small>${esc(s.dataset.ch)}</a>`).join('');
const tocLinks = $$('a', toc); const closeToc = () => { toc.hidden = true; tocBtn.setAttribute('aria-expanded', 'false'); };
tocBtn.addEventListener('click', () => { const o = toc.hidden; toc.hidden = !o; tocBtn.setAttribute('aria-expanded', String(o)); });
tocLinks.forEach(a => a.addEventListener('click', closeToc));
document.addEventListener('click', e => { if (!toc.hidden && !toc.contains(e.target) && !tocBtn.contains(e.target)) closeToc(); });
const parts = $$('.part');
let lastY = 0;
function onScroll() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight; prog.style.width = (h > 0 ? y / h * 100 : 0) + '%';
  mast.classList.toggle('solid', y > hh - 80); if (y > hh && y > lastY + 4) mast.classList.add('hide'); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y;
  const mid = innerHeight * .45; let ci = -1; tocItems.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) ci = i; }); tocLinks.forEach((a, i) => a.classList.toggle('cur', i === ci));
  kitBtn.classList.toggle('show', y > hh * .7 && !nearEnd());
  if (!RM) parts.forEach(p => { const r = p.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) $('.part-bg', p).style.transform = `translateY(${((r.top + r.height / 2) - innerHeight / 2) * -.12}px)`; });
}
function nearEnd() { const b = $('#fig-pos'), d = $('#fig-dark'); return [b, d].some(el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.top < innerHeight * .8 && r.bottom > innerHeight * .2; }); }
$$('.prose > p, .prose > h3, .photo, .pcard, .fig, .callout, .story-card, .formula, .plan').forEach(el => el.classList.add('rv'));
$$('.terms, .order').forEach(el => { el.classList.add('stag'); $$(':scope > div, :scope > li', el).forEach((k, i) => k.style.transitionDelay = (i * 70) + 'ms'); });
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); e.target.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; }); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .04 });
$$('.rv, .stag, .chap-n').forEach(el => io.observe(el));
const pio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); pio.unobserve(e.target); } }), { threshold: .35 });
parts.forEach(p => pio.observe(p));
const lb = $('#lightbox');
$$('.zoomable img, .story-card img').forEach(img => img.addEventListener('click', () => { $('img', lb).src = img.src; $('p', lb).textContent = (img.closest('figure, .story-card').querySelector('figcaption, h4')?.textContent || '').replace('Tap to enlarge', '').trim(); lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true);
addEventListener('keydown', e => { if (e.key === 'Escape') { lb.hidden = true; closeToc(); closeKit(); } });

/* ════ signature device: Ira's brand kit ════ */
const kitBtn = $('#kit-btn'), kitModal = $('#kit'), kitToast = $('#kit-toast'), mini = $('#kitmini'), bigCv = $('#kitbig');
let step = 0, toastT, freshA = 1;
const mc = mini.getContext('2d'); (() => { const dpr = Math.min(2, devicePixelRatio || 1); mini.width = 78 * dpr; mini.height = 104 * dpr; mc.setTransform(dpr, 0, 0, dpr, 0, 0); })();
const bc = bigCv.getContext('2d'); (() => { const dpr = Math.min(2, devicePixelRatio || 1); bigCv.width = 340 * dpr; bigCv.height = 450 * dpr; bc.setTransform(dpr, 0, 0, dpr, 0, 0); })();
function drawMini(t = 0) { mc.clearRect(0, 0, 78, 104); drawPouch(mc, 2, 1, .247, step, freshA, t); }
function drawBig(t = 0) { bc.clearRect(0, 0, 340, 450); drawPouch(bc, 10, 22, 1.07, step, freshA, t);
  $('#kit-list').innerHTML = KIT.slice(1).map((k, i) => `<li class="${i + 1 <= step ? '' : 'todo'}"><b>${esc(k[0])}</b>${i + 1 <= step ? esc(k[1]) : ''}</li>`).join('');
  $('#kit-sub').textContent = step >= 15 ? 'Launch day. Every element on this pouch has a study or a story behind it.' : step ? `${step} of 15 moves made. It keeps building as you read.` : 'Every chapter teaches Ira one move. Keep reading.'; }
function setStep(s) {
  if (s <= step) return; step = s; freshA = 0;
  $('#kit-count').textContent = s + ' / 15'; $('#kit-last').textContent = KIT[s][0].toLowerCase();
  tween(900, t => { freshA = ease(t); drawMini(); if (!kitModal.hidden) drawBig(); });
  kitToast.innerHTML = `<small>added to Ira's brand kit</small>${esc(KIT[s][0])}`; kitToast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => kitToast.classList.remove('on'), 2900);
  kitBtn.classList.remove('pop'); void kitBtn.offsetWidth; kitBtn.classList.add('pop');
}
let bigLoop = false;
function closeKit() { kitModal.hidden = true; kitBtn.setAttribute('aria-expanded', 'false'); }
kitBtn.addEventListener('click', () => { kitModal.hidden = false; kitBtn.setAttribute('aria-expanded', 'true'); drawBig(); $('#kit-x').focus();
  if (!bigLoop && !RM) { bigLoop = true; (function f(now) { if (kitModal.hidden) { bigLoop = false; return; } if (step >= 15) drawBig(now / 1000); requestAnimationFrame(f); })(performance.now()); } });
$('#kit-x').addEventListener('click', closeKit);
kitModal.addEventListener('click', e => { if (e.target === kitModal) closeKit(); });
const sio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setStep(+e.target.dataset.step); }), { rootMargin: '0px 0px -55% 0px' });
$$('section[data-step]').forEach(s => sio.observe(s));
drawMini();
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ════ hero: a halftone eye, printed in three misregistered inks, that follows you ════ */
(() => {
  const cv = $('#herocanvas'); if (!cv) return; const c = cv.getContext('2d'); let W = 0, H = 0, sm = false, mx = -1, my = -1, pmx = 0, pmy = 0, excite = 0;
  function size() { const dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); sm = W < 900; }
  size(); addEventListener('resize', size);
  hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; if (mx >= 0) excite = Math.min(1, excite + Math.hypot(x - mx, y - my) / 900); mx = x; my = y; });
  hero.addEventListener('pointerleave', () => { mx = -1; });
  let ix = 0, iy = 0, frame = 0;
  const INKS = [[C.c, -2.2, -1.2], [C.m, 2.2, .6], [C.y, -.4, 2.4]];
  function draw(t) {
    const cx = sm ? W * .5 : W * .67, cy = sm ? H * .19 : H * .46, ew = sm ? Math.min(W * .42, H * .16) : Math.min(W * .3, H * .5), eh = ew * .52;
    const ph = t % 6.2, blink = ph < .16 ? Math.sin(ph / .16 * Math.PI) : 0, ehE = eh * (1 - .95 * blink);
    let tx, ty; if (mx >= 0) { const dx = mx - cx, dy = my - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / (ew * 2.2)); tx = dx / d * k * ew * .42; ty = dy / d * k * eh * .38; } else { tx = Math.sin(t * .5) * ew * .3; ty = Math.sin(t * .37) * eh * .22; }
    ix += (tx - ix) * .12; iy += (ty - iy) * .12; excite *= .985;
    const ir = eh * .72, pr = ir * (.36 + .2 * excite), icx = cx + ix, icy = cy + iy;
    const sp = sm ? 10 : 12.5, maxR = sp * .6;
    c.globalCompositeOperation = 'source-over'; c.fillStyle = '#16131f'; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'screen';
    const pts = [];
    for (let j = 0, py = 0; py < H + sp; j++, py = j * sp * .87) {
      for (let i = 0; ; i++) {
        const px = i * sp + (j % 2) * sp / 2; if (px > W + sp) break;
        const dx = (px - cx) / ew, dy = py - cy; let b;
        if (Math.abs(dx) < 1) {
          const lid = ehE * Math.pow(1 - dx * dx, .85);
          if (Math.abs(dy) < lid) {
            const d = Math.hypot(px - icx, py - icy);
            if (d < pr) b = .02;
            else if (d < ir) { const a = Math.atan2(py - icy, px - icx); b = .22 + .2 * (.5 + .5 * Math.sin(a * 13 + d * .08)) + .25 * (d / ir); }
            else b = .78 - .35 * dx * dx;
            const hl = Math.hypot(px - (icx - ir * .38), py - (icy - ir * .4)); if (hl < ir * .2) b = 1;
            if (lid - Math.abs(dy) < sp * .9) b = Math.max(b, .9);
          } else { const out = Math.abs(dy) - lid; b = .05 + .35 * Math.exp(-(out * out) / (2 * (sp * 1.4) ** 2)) * (1 - dx * dx); }
        } else b = .04;
        b += .03 * (Math.sin(px * .015 + t * .8) + Math.sin(py * .02 - t * .6));
        if (b > .03) pts.push(px, py, maxR * Math.sqrt(Math.min(1, b)));
      }
    }
    INKS.forEach(([col, ox, oy]) => { c.fillStyle = col; c.beginPath(); for (let k = 0; k < pts.length; k += 3) { const r = pts[k + 2]; if (r < .5) continue; const x = pts[k] + ox, y = pts[k + 1] + oy; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); });
    c.globalCompositeOperation = 'source-over';
  }
  if (RM) { draw(1); addEventListener('resize', () => draw(1)); return; }
  loop(hero, t => { if (++frame % 2) return; draw(t); });
})();

/* ════ FIG 1 · the blind taste test ════ */
(() => {
  const o = mk('tastecv', { mh: 330 }); if (!o) return; const rd = $('#ts-read');
  const N = 67, rnd = seeded(2004), P = [];
  for (let i = 0; i < N; i++) { const r1 = rnd(), r2 = rnd(); const blind = i % 2; const brand = blind === 0 ? (r2 < .06 ? 1 : 0) : (r2 < .58 ? 0 : 1); P.push({ blind, brand, sx: rnd(), sy: rnd(), x: 0, y: 0, x0: 0, y0: 0 }); }
  let mode = 'blind', t = 0, ran = false;
  const cnt = m => [P.filter(p => p[m] === 0).length, P.filter(p => p[m] === 1).length];
  function geo() { const { W, H, sm } = o; return { xa: W * (sm ? .27 : .3), xb: W * (sm ? .73 : .7), cy: sm ? 70 : 64, gap: sm ? 10 : 12, cols: sm ? 7 : 10 }; }
  function targets() { const g = geo(), k = [0, 0]; P.forEach(p => { const s = p[mode], i = k[s]++; p.tx = (s ? g.xb : g.xa) - (g.cols - 1) * g.gap / 2 + (i % g.cols) * g.gap; p.ty = g.cy + 112 + Math.floor(i / g.cols) * g.gap; }); }
  function home() { const { W, H } = o; P.forEach(p => { p.hx = W / 2 + (p.sx - .5) * W * .5; p.hy = H * .62 + (p.sy - .5) * H * .3; }); }
  function cup(c, x, y, lab, col, sm) {
    c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.moveTo(x - 24, y); c.lineTo(x + 24, y); c.lineTo(x + 17, y + 56); c.lineTo(x - 17, y + 56); c.closePath(); c.fill();
    c.fillStyle = '#3b1d10'; c.beginPath(); c.moveTo(x - 21, y + 8); c.lineTo(x + 21, y + 8); c.lineTo(x + 16, y + 52); c.lineTo(x - 16, y + 52); c.closePath(); c.fill();
    if (col) { c.fillStyle = col; c.fillRect(x - 20, y + 22, 40, 14); c.fillStyle = '#fff'; c.font = fnt(800, 8.5); c.textAlign = 'center'; c.fillText(lab.toUpperCase(), x, y + 32); }
    c.font = fnt(700, sm ? 13 : 15); c.fillStyle = C.ink; c.textAlign = 'center'; c.fillText(col ? lab : (lab === 'Coca-Cola' ? 'Cup A' : 'Cup B'), x, y - 10);
  }
  o.draw = () => { const { c, W, H, sm } = o, g = geo(); c.clearRect(0, 0, W, H); halftone(c, 0, 0, W, H, 'rgba(255,255,255,.025)', 9, 1);
    const br = mode === 'brand'; cup(c, g.xa, g.cy, 'Coca-Cola', br ? '#e4002b' : null, sm); cup(c, g.xb, g.cy, 'Pepsi', br ? '#1f5bd6' : null, sm);
    const [a, b] = cnt(mode), done = ran && t >= 1;
    if (done) { c.font = fnt(400, sm ? 26 : 32, F.disp); c.fillStyle = C.y; c.textAlign = 'center'; c.fillText(a, g.xa, g.cy + 96); c.fillText(b, g.xb, g.cy + 96); }
    P.forEach((p, i) => { const k = clamp((t * 1.6 - i / N * .6), 0, 1), e = easeIO(k); p.x = lerp(p.x0, p.tx, e); p.y = lerp(p.y0, p.ty, e) - Math.sin(e * Math.PI) * 40;
      c.fillStyle = !ran || k < 1 ? 'rgba(251,245,234,.75)' : p[mode] === 0 ? (br ? '#ff5f7a' : C.c) : (br ? '#6f9bff' : C.y); c.beginPath(); c.arc(p.x, p.y, sm ? 3.8 : 4.4, 0, TAU); c.fill(); });
    if (br && done) label(c, 'memory + attention areas light up', W / 2, H - 14, C.m, 'center');
  };
  function read() { const [a, b] = cnt(mode); rd.innerHTML = !ran ? 'Press <b>Pour the colas</b>. Each dot is one taster.' : t < 1 ? 'Tasting…' : mode === 'blind' ? `Blind: <b>${a}</b> prefer cup A and <b>${b}</b> prefer cup B. Close to a coin toss. Without labels, most people can't reliably tell which cola they like better.` : `Labelled: <b>${a}</b> now prefer the cup marked Coca-Cola, and only <b>${b}</b> Pepsi. The drinks didn't change. In the 2004 scans, the Coke label also switched on brain areas for memory and attention: people were tasting a hundred years of advertising.`; }
  function run() { targets(); home(); P.forEach(p => { if (ran && t >= 1) { p.x0 = p.x; p.y0 = p.y; } else { p.x0 = p.hx; p.y0 = p.hy; } }); ran = true; tween(2200, k => { t = k; o.draw(); if (k === 1) read(); }); read(); }
  segBind('#ts-mode', v => { mode = v; if (ran) run(); else { o.draw(); read(); } });
  $('#ts-run').addEventListener('click', run);
  const fit0 = o.draw; o.draw = () => { home(); if (ran) { targets(); if (t >= 1) P.forEach(p => { p.x0 = p.tx; p.y0 = p.ty; }); } else P.forEach(p => { p.x0 = p.hx; p.y0 = p.hy; }); fit0(); };
  P.forEach(p => { p.tx = 0; p.ty = 0; }); o.draw(); read();
  once(o.cv, () => { if (!ran) run(); }, .6);
})();

/* ════ FIG 2 · will they even see you? ════ */
(() => {
  const o = mk('shelfcv', { mh: 400 }); if (!o) return; const rf = $('#r-face'), rd = $('#sh-read');
  let col = 'brown'; const IRA = { brown: ['#6a4630', .95, 'Coffee brown'], black: ['#1b1717', 1.15, 'Matte black'], yellow: [C.turm, 2.6, 'Turmeric yellow'] };
  const PAL = ['#5a3a26', '#2b2220', '#6e2b25', '#3d2a1f', '#7a5232', '#1f1a1a', '#4b2e22', '#8a3b2a', '#33261e', '#59321f'];
  const rnd = seeded(9), RIV = []; for (let i = 0; i < 30; i++) RIV.push({ col: PAL[Math.floor(rnd() * PAL.length)], k: .9 + rnd() * .25, lab: rnd() });
  const ROWW = [.9, 1, .6];
  // attention model always uses a 10-wide shelf, whatever is drawn
  function model() { const f = +rf.value, ira = IRA[col][1] * f * (1 + .15 * (f - 1)); let riv = 0, idx = 0; for (let r = 0; r < 3; r++) for (let j = 0; j < 10; j++) { if (r === 1 && j >= 3 && j < 3 + f) continue; riv += RIV[idx++ % 30].k * ROWW[r]; } const share = ira / (ira + riv); return { share, noticed: 1 - Math.exp(-3.5 * share) }; }
  let shown = model(), heat = 0;
  o.draw = () => { const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const n = sm ? 6 : 10, f = +rf.value, X0 = 14, X1 = W - 14, rowH = (H - 30) / 3, pw = (X1 - X0) / n;
    c.fillStyle = '#1b1724'; c.fillRect(0, 0, W, H);
    const glows = []; let idx = 0; const c0 = sm ? 1 : 3;
    for (let r = 0; r < 3; r++) { const y = 14 + r * rowH, ph = rowH * .72;
      c.fillStyle = '#3a3346'; c.fillRect(X0 - 6, y + ph + 4, X1 - X0 + 12, 8);
      for (let j = 0; j < n; j++) { const x = X0 + j * pw + 3, w = pw - 6, isIra = r === 1 && j >= c0 && j < c0 + f;
        const fill = isIra ? IRA[col][0] : RIV[idx % 30].col, k = isIra ? IRA[col][1] * (1 + .15 * (f - 1)) : RIV[idx++ % 30].k;
        c.fillStyle = fill; rr(c, x, y + ph * .08, w, ph * .92, 4); c.fill();
        c.fillStyle = isIra ? (col === 'yellow' ? C.brown : '#e8d3b5') : 'rgba(255,255,255,.16)'; rr(c, x + w * .18, y + ph * .45, w * .64, ph * .2, 2); c.fill();
        if (isIra) { c.fillStyle = col === 'yellow' ? C.turm : '#e8d3b5'; c.font = fnt(400, Math.min(14, w * .2), F.disp); c.textAlign = 'center'; c.fillText('IRA', x + w / 2, y + ph * .6); c.save(); c.setLineDash([4, 3]); c.strokeStyle = C.y; c.lineWidth = 2; rr(c, x - 2, y + ph * .08 - 2, w + 4, ph * .92 + 4, 5); c.stroke(); c.restore(); }
        glows.push([x + w / 2, y + ph * .5, k * ROWW[r] * (isIra ? 1 : 1), isIra]); }
    }
    // heatmap
    const mx = Math.max(...glows.map(g => g[2]));
    c.save(); c.globalCompositeOperation = 'lighter';
    glows.forEach(([x, y, s, ira]) => { const q = Math.min(1, s / 3.4), a = heat * .7 * Math.pow(q, 1.4), r = pw * (.6 + 1.1 * q); const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,${ira ? 210 : 46},${ira ? 58 : 136},${a})`); g.addColorStop(1, 'rgba(255,46,136,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); });
    c.restore();
    c.font = fnt(400, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('eye-tracking heatmap · illustrative', X0, H - 6);
  };
  function read() { const m = model(); $('#o-face').textContent = rf.value + (rf.value === '1' ? ' facing' : ' facings');
    rd.innerHTML = `Ira's pack in <b>${IRA[col][2].toLowerCase()}</b> with <b>${rf.value}</b> ${rf.value === '1' ? 'facing' : 'facings'} gets about <b>${Math.round(m.share * 100)}%</b> of first-glance attention, so roughly <b>${Math.round(m.noticed * 100)} in 100</b> shoppers even notice it. ${col !== 'yellow' && m.noticed < .35 ? 'It blends into a wall of browns. Try a colour nobody else uses.' : col === 'yellow' && rf.value === '1' ? 'Colour alone nearly triples the chance of being seen. More facings add more.' : col === 'yellow' ? 'Different colour plus more facings: now it\'s the first thing the eye finds.' : 'More facings help, but it still looks like everything else.'}`; }
  rf.addEventListener('input', () => { o.draw(); read(); });
  segBind('#sh-col', v => { col = v; o.draw(); read(); });
  o.draw(); read();
  once(o.cv, () => tween(1200, k => { heat = k; o.draw(); }), .5);
})();

/* ════ FIG 3 · the ₹600 wine and the ₹6,000 wine ════ */
(() => {
  const o = mk('winecv', { mh: 440 }); if (!o) return; const rp = $('#r-wine'), rd = $('#wine-read'), bb = $('#wine-blind');
  let blind = false, shown = { r: 0, b: 0 };
  const rating = p => 4.6 + 2.6 * (Math.log(p) - Math.log(500)) / (Math.log(8000) - Math.log(500));
  const target = () => blind ? { r: 5.4, b: .42 } : { r: rating(+rp.value), b: .25 + .7 * (rating(+rp.value) - 4.6) / 2.6 };
  o.draw = () => { const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); halftone(c, 0, 0, W, H, 'rgba(255,255,255,.025)', 9, 1);
    const nw = W < 480, gx = nw ? W * .5 : sm ? W * .27 : W * .24, gy = nw ? H * .27 : H * .52, s = nw ? .62 : sm ? .8 : 1;
    // bottle
    c.fillStyle = '#2a1520'; rr(c, gx - 98 * s, gy - 60 * s, 46 * s, 150 * s, 10 * s); c.fill(); c.fillRect(gx - 84 * s, gy - 110 * s, 18 * s, 56 * s);
    c.fillStyle = blind ? '#3b2b33' : C.ink; rr(c, gx - 94 * s, gy - 10 * s, 38 * s, 50 * s, 3); c.fill();
    if (!blind) { c.save(); c.translate(gx - 75 * s, gy + 16 * s); c.rotate(-Math.PI / 2); c.fillStyle = '#5a1030'; c.font = fnt(400, 13 * s, F.disp); c.textAlign = 'center'; c.fillText('CABERNET', 0, 4); c.restore(); }
    // price tag
    if (!blind) { const tx = gx - 40 * s, ty = gy - 92 * s; c.save(); c.translate(tx, ty); c.rotate(-.12); c.fillStyle = C.y; rr(c, 0, 0, 104 * s, 40 * s, 6); c.fill(); c.fillStyle = C.bg; c.beginPath(); c.arc(10 * s, 20 * s, 4, 0, TAU); c.fill(); c.font = fnt(400, 24 * s, F.disp); c.textAlign = 'left'; c.fillText(inr(+rp.value), 20 * s, 29 * s); c.restore(); }
    else { c.font = fnt(600, 16 * s, F.hand); c.fillStyle = C.y; c.textAlign = 'center'; c.fillText('no label, no price', gx - 30 * s, gy - 86 * s); }
    // glass
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(gx - 6 * s, gy - 40 * s); c.quadraticCurveTo(gx - 8 * s, gy + 30 * s, gx + 30 * s, gy + 36 * s); c.quadraticCurveTo(gx + 68 * s, gy + 30 * s, gx + 66 * s, gy - 40 * s); c.stroke();
    c.beginPath(); c.moveTo(gx + 30 * s, gy + 36 * s); c.lineTo(gx + 30 * s, gy + 86 * s); c.moveTo(gx + 8 * s, gy + 88 * s); c.lineTo(gx + 52 * s, gy + 88 * s); c.stroke();
    c.fillStyle = '#9b1446'; c.beginPath(); c.moveTo(gx - 6 * s, gy - 4 * s); c.quadraticCurveTo(gx - 4 * s, gy + 30 * s, gx + 30 * s, gy + 34 * s); c.quadraticCurveTo(gx + 64 * s, gy + 30 * s, gx + 66 * s, gy - 4 * s); c.closePath(); c.fill();
    // meters
    const mx = nw ? 16 : W * (sm ? .52 : .5), mw = nw ? W - 32 : W * .44, yA = nw ? H * .53 : H * .2, yB = nw ? H * .68 : H * .5, by = nw ? H * .84 : H * .72;
    c.font = fnt(700, sm ? 12 : 14); c.fillStyle = C.ink; c.textAlign = 'left'; c.fillText(sm ? 'How pleasant it tastes (out of 10)' : 'How pleasant it tastes (rating out of 10)', mx, yA);
    c.fillStyle = 'rgba(255,255,255,.08)'; rr(c, mx, yA + 10, mw, 24, 12); c.fill(); c.fillStyle = C.m; rr(c, mx, yA + 10, mw * shown.r / 10, 24, 12); c.fill();
    c.font = fnt(400, 26, F.disp); c.fillStyle = C.y; c.fillText(shown.r.toFixed(1), mx + Math.min(mw - 40, mw * shown.r / 10 + 8), yA + 32);
    c.font = fnt(700, sm ? 12 : 14); c.fillStyle = C.ink; c.fillText(sm ? 'Brain\'s pleasure signal' : 'Activity in the brain\'s "pleasantness" area', mx, yB);
    // brain blob with glowing mOFC
    const bx = mx + (nw ? 70 : sm ? 54 : 80), bw = nw ? 44 : sm ? 52 : 70;
    c.fillStyle = '#2c2638'; c.beginPath(); c.ellipse(bx, by, bw, bw * .72, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(bx - bw * .3 + k * bw * .16, by - bw * .1, bw * (.25 + k * .03), 3.4, 5.4); c.stroke(); }
    const g = c.createRadialGradient(bx - bw * .62, by + bw * .22, 0, bx - bw * .62, by + bw * .22, bw * .7); g.addColorStop(0, `rgba(255,210,58,${.15 + .85 * shown.b})`); g.addColorStop(1, 'rgba(255,46,136,0)'); c.fillStyle = g; c.beginPath(); c.arc(bx - bw * .62, by + bw * .22, bw * .7, 0, TAU); c.fill();
    c.font = fnt(400, 11, F.mono); c.fillStyle = C.ax; c.fillText(sm ? 'mOFC' : 'medial orbitofrontal cortex', bx - (sm ? 14 : 0), by + bw * .98);
    c.font = fnt(400, 22, F.disp); c.fillStyle = C.y; c.fillText(Math.round(shown.b * 100) + '%', bx + bw + 16, by + 8);
    c.font = fnt(400, 10.5, F.mono); c.fillStyle = C.ax; c.fillText('illustrative model', mx, H - 8);
  };
  function anim() { const T = target(), F0 = { ...shown }; tween(500, k => { shown = { r: lerp(F0.r, T.r, ease(k)), b: lerp(F0.b, T.b, ease(k)) }; o.draw(); }); }
  function read() { $('#o-wine').textContent = inr(+rp.value); const r = rating(+rp.value);
    rd.innerHTML = blind ? 'Blind tasting: no price, no label. Judged on taste alone, this wine scores a middling <b>5.4</b>. In the real study, the cheapest wine was people\'s favourite when they couldn\'t see prices.' : `Labelled <b>${inr(+rp.value)}</b>: rated <b>${r.toFixed(1)}</b> out of 10. ${+rp.value <= 1000 ? 'Now drag the price up. Nothing in the glass will change.' : +rp.value >= 5000 ? 'Same wine, higher price, more pleasure, and not just in what people say. The brain\'s pleasantness signal rises too.' : 'The higher the price, the better it tastes.'}`; }
  rp.addEventListener('input', () => { if (blind) { blind = false; bb.textContent = 'Taste it blind'; } anim(); read(); });
  bb.addEventListener('click', () => { blind = !blind; bb.textContent = blind ? 'Show the price' : 'Taste it blind'; anim(); read(); });
  o.draw(); read(); once(o.cv, anim, .5);
})();

/* ════ FIG 4 · the mere exposure test ════ */
(() => {
  const o = mk('expocv', { mh: 300 }); if (!o) return; const rd = $('#expo-read'), go = $('#expo-go'), q = $('#expo-q');
  // made-up glyphs: strokes between points on a 3×3 grid
  const G = []; for (let g = 0; g < 12; g++) { const r = seeded(700 + g * 31), s = []; const P = () => [Math.floor(r() * 3), Math.floor(r() * 3)]; const n = 3 + Math.floor(r() * 3); let a = P(); for (let k = 0; k < n; k++) { let b = P(); while (b[0] === a[0] && b[1] === a[1]) b = P(); s.push([a, b, r() < .3]); a = r() < .6 ? b : P(); } if (r() < .5) s.push([[1, 1], [1, 1], 'dot']); G.push(s); }
  function glyph(c, gi, x, y, sz, col) { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = Math.max(3, sz * .09); c.lineCap = 'round'; const P = p => [x - sz / 2 + p[0] * sz / 2, y - sz / 2 + p[1] * sz / 2];
    G[gi].forEach(([a, b, k]) => { const A = P(a), B = P(b); if (k === 'dot') { c.beginPath(); c.arc(A[0], A[1], sz * .07, 0, TAU); c.fill(); return; } c.beginPath(); c.moveTo(A[0], A[1]); if (k) c.quadraticCurveTo((A[0] + B[0]) / 2 + (B[1] - A[1]) * .35, (A[1] + B[1]) / 2 - (B[0] - A[0]) * .35, B[0], B[1]); else c.lineTo(B[0], B[1]); c.stroke(); }); }
  const rnd = seeded(1968); const SEEN = [0, 1, 2, 3, 4, 5], STREAM = []; SEEN.forEach(g => { for (let k = 0; k < 4; k++) STREAM.push(g); }); for (let i = STREAM.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [STREAM[i], STREAM[j]] = [STREAM[j], STREAM[i]]; }
  const PAIRS = SEEN.map((g, i) => { const l = rnd() < .5; return { a: l ? g : 6 + i, b: l ? 6 + i : g, seen: g }; });
  let phase = 'idle', cur = -1, pi = 0, picks = [], timer = 0;
  o.draw = () => { const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); halftone(c, 0, 0, W, H, 'rgba(255,255,255,.025)', 9, 1); const sz = Math.min(H * .5, 160);
    c.textAlign = 'center';
    if (phase === 'idle') { c.font = fnt(400, sm ? 22 : 30, F.disp); c.fillStyle = C.ink; c.fillText('24 SYMBOLS · ABOUT 12 SECONDS', W / 2, H / 2); c.font = fnt(600, 15, F.hand); c.fillStyle = C.y; c.fillText("don't try to remember them", W / 2, H / 2 + 30); }
    else if (phase === 'stream') { if (cur >= 0) glyph(c, STREAM[cur], W / 2, H / 2, sz, C.ink); c.font = fnt(400, 11, F.mono); c.fillStyle = C.ax; c.fillText(`${cur + 1} / ${STREAM.length}`, W / 2, H - 12); }
    else if (phase === 'test') { const p = PAIRS[pi]; glyph(c, p.a, W * .3, H * .48, sz * .9, C.ink); glyph(c, p.b, W * .7, H * .48, sz * .9, C.ink); c.font = fnt(400, 30, F.disp); c.fillStyle = C.y; c.fillText('A', W * .3, H - 18); c.fillText('B', W * .7, H - 18); c.font = fnt(400, 11, F.mono); c.fillStyle = C.ax; c.fillText(`pair ${pi + 1} of 6 · which do you like more?`, W / 2, 20); }
    else { const n = sm ? 3 : 6, cw = W / n; PAIRS.forEach((p, i) => { const x = (i % n) * cw + cw / 2, y = n === 3 ? (i < 3 ? H * .28 : H * .7) : H * .45, s2 = Math.min(cw * .5, H * .3); glyph(c, p.seen, x, y, s2, picks[i] ? C.y : 'rgba(251,245,234,.45)'); c.font = fnt(700, 11); c.fillStyle = picks[i] ? C.y : C.ax; c.fillText(picks[i] ? 'you chose it' : 'you passed', x, y + s2 * .75 + 6); }); c.font = fnt(400, 11, F.mono); c.fillStyle = C.ax; c.fillText('the six symbols you had already seen four times', W / 2, 16); }
  };
  function buttons() { q.innerHTML = phase === 'test' ? '<button type="button" data-v="a">I like A</button><button type="button" data-v="b">I like B</button>' : ''; $$('button', q).forEach(b => b.addEventListener('click', () => pick(b.dataset.v))); }
  function pick(v) { if (phase !== 'test') return; const p = PAIRS[pi]; picks.push((v === 'a' ? p.a : p.b) === p.seen); pi++; if (pi >= PAIRS.length) { phase = 'done'; buttons(); } o.draw(); read(); }
  o.cv.addEventListener('click', e => { if (phase !== 'test') return; const p = ptr(o, e); pick(p.x < o.W / 2 ? 'a' : 'b'); });
  function read() { const k = picks.filter(Boolean).length; rd.innerHTML = phase === 'idle' ? 'Press <b>Start the stream</b>.' : phase === 'stream' ? 'Just watch…' : phase === 'test' ? 'Go with your gut. You can also tap the symbol itself.' : `You picked a symbol you'd seen before in <b>${k} of 6</b> pairs. Pure chance would be 3. ${k >= 4 ? 'Familiarity pulled you, even though you were told not to memorise anything.' : 'Your gut went its own way this time. The effect is a tilt in the odds, not a law.'} In Zajonc's studies and the many repeats since, people lean towards what they've already seen, often without recognising it.`; go.textContent = phase === 'done' ? 'Try again' : 'Start the stream'; }
  go.addEventListener('click', () => { clearInterval(timer); phase = 'stream'; cur = -1; pi = 0; picks = []; buttons(); read(); let on = true; timer = setInterval(() => { if (on) { cur++; if (cur >= STREAM.length) { clearInterval(timer); phase = 'test'; buttons(); read(); o.draw(); return; } } else { const { c, W, H } = o; c.clearRect(0, 0, W, H); } on ? o.draw() : 0; on = !on; }, 250); });
  o.draw(); read();
})();

/* ════ FIG 5 · the music and the pen ════ */
(() => {
  const o = mk('paircv', { mh: 360 }); if (!o) return; const rn = $('#r-pairs'), rd = $('#pr-read');
  let music = 'liked'; const LAM = { liked: .35, disliked: -.3, none: 0 }, AL = .09, COL = { liked: C.c, disliked: C.m, none: C.mute };
  const V = (lam, n) => lam * (1 - Math.pow(1 - AL, n));
  o.draw = () => { const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const X0 = sm ? 46 : 60, X1 = W - (sm ? 14 : 150), Y0 = 22, Y1 = H - 34, sx = n => X0 + n / 40 * (X1 - X0), sy = v => lerp(Y1, Y0, (v + .4) / .8);
    grid(c, X0, X1, [-.4, -.2, 0, .2, .4], sy, v => (v > 0 ? '+' : '') + Math.round(v * 100));
    c.font = fnt(400, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; [0, 10, 20, 30, 40].forEach(n => c.fillText(n, sx(n), Y1 + 16)); c.fillText('pairings of pen + music', (X0 + X1) / 2, H - 4);
    c.save(); c.translate(12, (Y0 + Y1) / 2); c.rotate(-Math.PI / 2); c.fillText('change in liking for the pen', 0, 0); c.restore();
    Object.keys(LAM).forEach(k => { const pts = []; for (let n = 0; n <= 40; n++) pts.push([sx(n), sy(V(LAM[k], n))]); c.globalAlpha = k === music ? 1 : .25; line(c, pts, COL[k], k === music ? 3.5 : 2); c.globalAlpha = 1; });
    const n = +rn.value, v = V(LAM[music], n); c.fillStyle = COL[music]; c.beginPath(); c.arc(sx(n), sy(v), 7, 0, TAU); c.fill(); c.strokeStyle = C.ink; c.lineWidth = 2; c.stroke();
    // the pen
    if (!sm) { const px = W - 74, py = H * .45; c.save(); c.translate(px, py); c.rotate(-.6); const g = c.createRadialGradient(0, 0, 0, 0, 0, 60); g.addColorStop(0, `rgba(${music === 'disliked' ? '255,46,136' : '25,180,230'},${Math.abs(v) * 1.6})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-60, -60, 120, 120); c.fillStyle = '#9fd3ff'; rr(c, -8, -46, 16, 80, 6); c.fill(); c.fillStyle = '#e8e0d0'; c.beginPath(); c.moveTo(-8, 34); c.lineTo(8, 34); c.lineTo(0, 50); c.closePath(); c.fill(); c.restore(); c.font = fnt(700, 12); c.fillStyle = C.ink; c.textAlign = 'center'; c.fillText('the blue pen', px, py + 74); }
    c.font = fnt(400, 10.5, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('illustrative learning curve (Rescorla–Wagner)', X0, 14);
  };
  function read() { const n = +rn.value, v = V(LAM[music], n), full = V(LAM[music], 40); $('#o-pairs').textContent = n + (n === 1 ? ' pairing' : ' pairings');
    rd.innerHTML = music === 'none' ? 'No music, no transfer: the pen stays exactly as liked as it was.' : n === 0 ? 'No pairings yet.' : n <= 2 ? `After <b>${n}</b> ${n === 1 ? 'pairing' : 'pairings'}, liking has moved only <b>${Math.round(Math.abs(v) / Math.abs(full) * 100)}%</b> of the way it eventually goes. That's why a one-shot study like Gorn's was always going to be fragile. Drag the slider right.` : `After <b>${n}</b> pairings the ${music === 'liked' ? 'warm feeling has built up' : 'bad feeling has stuck'}: liking is ${music === 'liked' ? 'up' : 'down'} <b>${Math.round(Math.abs(v) * 100)} points</b>. Conditioning in ads is real but slow, built over many exposures, not one.`; }
  rn.addEventListener('input', () => { o.draw(); read(); });
  segBind('#pr-music', v => { music = v; o.draw(); read(); });
  o.draw(); read();
})();

/* ════ FIG 6 · how fast is too fast to see? ════ */
(() => {
  const o = mk('flashcv', { mh: 230 }); if (!o) return; const rs = $('#r-ms'), rd = $('#fl-read'), go = $('#fl-go'), opts = $('#fl-opts');
  const WORDS = ['POPCORN', 'COFFEE', 'BUTTER', 'COLA', 'SOAP']; let fms = 16.7, phase = 'idle', word = '', hist = [], busy = false;
  // measure the screen's frame time
  (() => { let k = 0, t0 = 0; requestAnimationFrame(function f(t) { if (!k) t0 = t; if (++k < 21) requestAnimationFrame(f); else { fms = (t - t0) / 20; if (!(fms > 4 && fms < 60)) fms = 16.7; lab(); } }); })();
  function lab() { $('#o-ms').textContent = `${rs.value} ${+rs.value === 1 ? 'frame' : 'frames'} ≈ ${Math.round(rs.value * fms)} ms`; }
  o.draw = () => { const { c, W, H, sm } = o; c.fillStyle = '#0b0a10'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle';
    if (phase === 'fix') { c.font = fnt(400, 40, F.disp); c.fillStyle = C.ink; c.fillText('+', W / 2, H * .42); }
    else if (phase === 'word') { c.font = fnt(400, sm ? 44 : 64, F.disp); c.fillStyle = C.ink; c.fillText(word, W / 2, H * .42); }
    else if (phase === 'mask') { c.font = fnt(400, sm ? 44 : 64, F.disp); c.fillStyle = C.ink; c.fillText('XQXWXMQX', W / 2, H * .42); }
    else if (phase === 'ask') { c.font = fnt(600, 18, F.hand); c.fillStyle = C.y; c.fillText('which word was it?', W / 2, H * .42); }
    else { c.font = fnt(600, 16, F.hand); c.fillStyle = C.ax; c.fillText('look at the centre, then press Flash', W / 2, H * .42); }
    c.textBaseline = 'alphabetic';
    // history strip
    const sh = hist.slice(-12), bw = Math.min(64, (W - 20) / 12); sh.forEach((h, i) => { const x = W / 2 - sh.length * bw / 2 + i * bw + bw / 2, y = H - 22; c.fillStyle = h.ok ? 'rgba(53,194,138,.25)' : 'rgba(255,46,136,.25)'; rr(c, x - bw / 2 + 2, y - 14, bw - 4, 26, 6); c.fill(); c.font = fnt(400, 10.5, F.mono); c.fillStyle = h.ok ? C.green : C.m; c.textAlign = 'center'; c.fillText(`${Math.round(h.f * fms)}ms ${h.ok ? '✓' : '✗'}`, x, y + 3); });
  };
  function frames(n, fn) { let k = 0; requestAnimationFrame(function f() { if (++k >= n) fn(); else requestAnimationFrame(f); }); }
  function run() { if (busy) return; busy = true; opts.innerHTML = ''; word = WORDS[Math.floor(Math.random() * WORDS.length)]; phase = 'fix'; o.draw();
    setTimeout(() => { phase = 'word'; o.draw(); frames(+rs.value, () => { phase = 'mask'; o.draw(); setTimeout(() => { phase = 'ask'; o.draw(); busy = false;
      opts.innerHTML = WORDS.map(w => `<button type="button" data-w="${w}">${w.toLowerCase()}</button>`).join('') + '<button type="button" data-w="?">no idea</button>';
      $$('button', opts).forEach(b => b.addEventListener('click', () => { const ok = b.dataset.w === word; hist.push({ f: +rs.value, ok }); b.classList.add(ok ? 'right' : 'wrong'); if (!ok) $$('button', opts).find(x => x.dataset.w === word)?.classList.add('right'); $$('button', opts).forEach(x => x.disabled = true); phase = 'idle'; o.draw(); read(ok, b.dataset.w === '?'); })); read(); }, 300); }); }, 700); }
  function read(ok, none) { const ms = Math.round(rs.value * fms);
    if (ok === undefined) { rd.innerHTML = phase === 'ask' ? 'Guess if you have to.' : `The word appears for <b>${ms} ms</b>, then a jumble of letters "masks" it, which stops your eye's afterimage from giving it away. Start long, then go short.`; return; }
    rd.innerHTML = `${ok ? '<b>Correct.</b>' : none ? '<b>No idea.</b>' : '<b>Missed it.</b>'} At about ${ms} ms ${ms <= 35 ? 'with a mask, most people can\'t report the word at all, and are close to guessing. That\'s the "subliminal" zone, where the Lipton Ice study worked, a little, on thirsty people only.' : ms <= 70 ? 'most people catch some of it. Try one or two frames.' : 'it\'s easy to read. Now drag the slider down to one or two frames.'}`; }
  rs.addEventListener('input', () => { lab(); read(); });
  go.addEventListener('click', run);
  lab(); o.draw(); read();
})();

/* ════ FIG 7 · the double jeopardy line ════ */
(() => {
  const o = mk('djcv', { mh: 420 }); if (!o) return; const rd = $('#dj-read');
  const B = [['Big Brew', 48], ['Kaapi King', 34], ['Morning Co', 26], ['Estate Gold', 18], ['Daily Cup', 12], ['Hill Roast', 8], ['Bean Bros', 5], ['Café Desi', 3]];
  const lineW = p => 1.9 / (1 - p / 100), rnd = seeded(7), BR = B.map(([n, p]) => ({ n, p, w: lineW(p) * (1 + (rnd() - .5) * .08) }));
  const ira = { p: 2, w: 2.0 };
  function geo() { const { W, H, sm } = o; const X0 = sm ? 40 : 56, X1 = W - 18, Y0 = 20, Y1 = H - 40; return { X0, X1, Y0, Y1, sx: p => X0 + p / 60 * (X1 - X0), sy: w => lerp(Y1, Y0, w / 7), ip: x => (x - X0) / (X1 - X0) * 60, iw: y => (Y1 - y) / (Y1 - Y0) * 7 }; }
  o.draw = () => { const { c, W, H, sm } = o, g = geo(); c.clearRect(0, 0, W, H);
    grid(c, g.X0, g.X1, [0, 1, 2, 3, 4, 5, 6, 7], g.sy, v => v);
    c.font = fnt(400, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; [0, 10, 20, 30, 40, 50, 60].forEach(p => c.fillText(p + '%', g.sx(p), g.Y1 + 16)); c.fillText('share of shoppers who bought it this year →', (g.X0 + g.X1) / 2, H - 6);
    c.save(); c.translate(12, (g.Y0 + g.Y1) / 2); c.rotate(-Math.PI / 2); c.fillText('purchases per buyer →', 0, 0); c.restore();
    const pts = []; for (let p = 0; p <= 60; p++) pts.push([g.sx(p), g.sy(lineW(p))]); c.save(); c.setLineDash([6, 5]); line(c, pts, 'rgba(255,210,58,.55)', 2); c.restore();
    BR.forEach((b, i) => { const r = 6 + b.p / 6; c.fillStyle = 'rgba(25,180,230,.85)'; c.beginPath(); c.arc(g.sx(b.p), g.sy(b.w), r, 0, TAU); c.fill(); if (b.p >= (W < 860 ? 12 : 5)) { c.font = fnt(600, 11); c.fillStyle = C.ink; c.textAlign = 'center'; c.fillText(b.n, g.sx(b.p), i % 2 ? g.sy(b.w) + r + 14 : g.sy(b.w) - r - 6); } });
    const x = g.sx(ira.p), y = g.sy(ira.w); c.fillStyle = C.turm; c.beginPath(); c.arc(x, y, 11, 0, TAU); c.fill(); c.strokeStyle = C.ink; c.lineWidth = 2.5; c.stroke(); label(c, 'Davara · drag me', x + 14, y - 12, C.y);
    c.font = fnt(400, 10.5, F.mono); c.fillStyle = C.ax; c.textAlign = 'right'; c.fillText('illustrative market · dashed line = double jeopardy', g.X1, g.Y0 - 4);
  };
  function read() { const d = ira.w - lineW(ira.p), sales = ira.p * ira.w, top = BR[0].p * BR[0].w;
    rd.innerHTML = d > 1.3 ? `Davara up here would be a small brand whose buyers buy it <b>${ira.w.toFixed(1)}</b> times a year, far more often than even Big Brew's. Real markets almost never look like this. Small brands with fanatical buyers are rare exceptions (often niche or premium brands bought by a tiny group), not a growth strategy.` : d < -1 ? 'Below the line: buyers who barely come back. That happens briefly after a big promotion pulls in one-time triers.' : `Right on the line, where real brands live. Davara reaches <b>${ira.p.toFixed(0)}%</b> of shoppers, and sells about <b>${Math.max(1, Math.round(sales / top * 100))}%</b> as much as Big Brew. ${ira.p < 15 ? 'To grow, the only realistic direction is to the right: more buyers.' : 'Notice that its loyalty rose too, as a side effect of reaching more people.'}`; }
  let dragging = false;
  drag(o, p => { const g = geo(); if (Math.hypot(p.x - g.sx(ira.p), p.y - g.sy(ira.w)) < 32) return true; ira.p = clamp(g.ip(p.x), .5, 60); ira.w = clamp(g.iw(p.y), .8, 7); o.draw(); read(); return true; }, p => { const g = geo(); ira.p = clamp(g.ip(p.x), .5, 60); ira.w = clamp(g.iw(p.y), .8, 7); o.draw(); read(); });
  o.draw(); read();
})();

/* ════ FIG 8 · split the budget ════ */
(() => {
  const o = mk('budcv', { mh: 380 }); if (!o) return; const rb = $('#r-brand'), rd = $('#bud-read');
  function sim(s) { let M = 0, h = 0; const out = []; for (let w = 0; w < 156; w++) { const A = w % 4 === 0 ? (1 - s) * 4 : 0; M = M * .988 + .017 * s * (1 - M / 3); h = h * .55 + A; const D = 100 * (1 + M); out.push(D * (.55 + .45 * (1 - Math.exp(-h / 1.1))) + A * 9); } return out; }
  const sum = (a, i, j) => a.slice(i, j).reduce((x, y) => x + y, 0);
  const TOT = []; for (let s = 0; s <= 10; s++) TOT.push(sum(sim(s / 10), 0, 156)); const BEST = TOT.indexOf(Math.max(...TOT)) * 10;
  let cur = sim(.1), prev = cur;
  o.draw = (k = 1) => { const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const X0 = sm ? 40 : 52, X1 = W - 14, Y0 = 18, Y1 = H - 36, sx = w => X0 + w / 155 * (X1 - X0), sy = v => lerp(Y1, Y0, (v - 40) / 140);
    grid(c, X0, X1, [50, 75, 100, 125, 150, 175], sy, v => v);
    c.font = fnt(400, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; ['Year 1', 'Year 2', 'Year 3'].forEach((t, i) => { c.fillText(t, sx(26 + 52 * i), Y1 + 16); if (i) dashed(c, sx(52 * i), Y0, sx(52 * i), Y1, 'rgba(255,255,255,.15)'); }); c.fillText('weekly sales (index)', (X0 + X1) / 2, H - 4);
    const data = cur.map((v, i) => lerp(prev[i], v, ease(k)));
    c.fillStyle = 'rgba(255,46,136,.18)'; c.beginPath(); c.moveTo(sx(0), Y1); data.forEach((v, i) => c.lineTo(sx(i), sy(v))); c.lineTo(sx(155), Y1); c.closePath(); c.fill();
    line(c, data.map((v, i) => [sx(i), sy(v)]), C.m, 2);
    // baseline (moving minimum)
    const base = data.map((v, i) => Math.min(...data.slice(Math.max(0, i - 3), i + 1))); line(c, base.map((v, i) => [sx(i), sy(v)]), C.c, 3);
    label(c, 'baseline: sales without a promo', sx(40), Y1 - 8, C.c);
    c.font = fnt(400, 10.5, F.mono); c.fillStyle = C.ax; c.textAlign = 'right'; c.fillText('illustrative model', X1, Y0 - 4);
  };
  function read() { const s = +rb.value, d = sim(s / 100), y1 = sum(d, 0, 52), y3 = sum(d, 104, 156), t = sum(d, 0, 156), d10 = sim(.1); $('#o-brand').textContent = s + '% brand · ' + (100 - s) + '% offers';
    rd.innerHTML = s <= 20 ? `Mostly offers: tall spikes every month, and a baseline that barely moves. Year one looks fine, but by year three weekly sales between promotions are about where they started. Three-year total: <b>${(t / 1000).toFixed(1)}k</b>.` : s >= 90 ? `All brand, no activation: the baseline climbs, but there's little to turn interest into purchases this week. Three-year total: <b>${(t / 1000).toFixed(1)}k</b>, below the balanced mix.` : `${s}% brand: smaller spikes, but the baseline rises year after year. Year one is ${y1 >= sum(d10, 0, 52) ? 'about the same as' : `<b>${Math.round((1 - y1 / sum(d10, 0, 52)) * 100)}%</b> lower than`} the 10% plan; year three is <b>${Math.round((y3 / sum(d10, 104, 156) - 1) * 100)}%</b> higher. Three-year total: <b>${(t / 1000).toFixed(1)}k</b>${s === BEST ? ', the best of any split in this model' : ''}.`; }
  rb.addEventListener('input', () => { prev = cur; cur = sim(+rb.value / 100); tween(500, k => o.draw(k)); read(); });
  o.draw(); read();
})();

/* ════ FIG 9 · two ads, two shapes ════ */
(() => {
  const o = mk('arccv', { mh: 380 }); if (!o) return; const rd = $('#arc-read'), play = $('#arc-play');
  const ADS = {
    feature: { col: C.c, mem: 14, link: 9, f: t => .58 - .3 * (1 - Math.exp(-t / 14)) + .07 * Math.exp(-((t - 21) ** 2) / 6) + .05 * Math.exp(-((t - 38) ** 2) / 6), brand: [52, 58],
      cap: [[0, 'Pack shot, upbeat music'], [8, '"100% arabica and robusta"'], [18, '"Rich aroma, strong taste"'], [28, '"Now in a resealable pouch"'], [40, '"Available everywhere"'], [52, 'Logo and price']] },
    story: { col: C.m, mem: 41, link: 33, f: t => (t < 30 ? .45 + .22 * t / 30 : .67 + .25 * Math.exp(-((t - 44) ** 2) / 40) - .05 * (t - 30) / 30) - .06 * Math.exp(-((t - 18) ** 2) / 10), brand: [9, 33, 52, 58],
      cap: [[0, '6 a.m. A grey Bengaluru morning'], [9, 'She finds the yellow pack at the back of the shelf'], [18, 'The steel tumbler. Pouring, the way Paati did'], [30, 'A video call home. Her grandmother\'s face'], [44, 'Both of them laugh, coffee in hand'], [52, 'Clink. Davara. Strong like home.']] },
  };
  let ad = 'feature', t = 0, played = { feature: false, story: false };
  o.draw = () => { const { c, W, H, sm } = o, A = ADS[ad]; c.clearRect(0, 0, W, H); const X0 = sm ? 38 : 50, X1 = W - (sm ? 92 : 130), Y0 = 54, Y1 = H - 34, sx = s => X0 + s / 60 * (X1 - X0), sy = v => lerp(Y1, Y0, v);
    grid(c, X0, X1, [0, .25, .5, .75, 1], sy, v => Math.round(v * 100));
    c.font = fnt(400, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; [0, 15, 30, 45, 60].forEach(s => c.fillText('0:' + String(s).padStart(2, '0'), sx(s), Y1 + 16)); c.fillText('absorption, second by second', (X0 + X1) / 2, H - 4);
    // other ad ghost
    const B = ADS[ad === 'feature' ? 'story' : 'feature']; if (played[ad === 'feature' ? 'story' : 'feature']) { const g = []; for (let s = 0; s <= 60; s += .5) g.push([sx(s), sy(B.f(s))]); c.globalAlpha = .25; line(c, g, B.col, 2); c.globalAlpha = 1; }
    const pts = []; for (let s = 0; s <= t; s += .5) pts.push([sx(s), sy(A.f(s))]); line(c, pts, A.col, 3.5);
    A.brand.forEach(b => { if (b <= t) { c.fillStyle = C.turm; c.beginPath(); c.arc(sx(b), Y1 - 8, 6, 0, TAU); c.fill(); } }); c.font = fnt(400, 10.5, F.mono); c.fillStyle = C.turm; c.textAlign = 'left'; c.fillText('● brand on screen', X0 + 4, Y1 - 20);
    const cap = A.cap.filter(k => k[0] <= t).pop(); if (cap && t > 0) { c.font = fnt(600, sm ? 13 : 15, F.hand); c.fillStyle = C.y; c.textAlign = 'left'; c.fillText(fitText(c, '▶ ' + cap[1], W - 20), X0, 30); }
    if (t >= 60) { const bx = W - (sm ? 78 : 100), bw = sm ? 30 : 32; [['recall', A.mem, C.ink], ['brand', A.link, C.turm]].forEach(([n, v, col], i) => { const x = bx + i * (bw + 8), h = (Y1 - Y0) * v / 50; c.fillStyle = col; c.fillRect(x, Y1 - h, bw, h); c.font = fnt(400, sm ? 14 : 18, F.disp); c.textAlign = 'center'; c.fillText(v + '%', x + bw / 2, Y1 - h - 6); c.font = fnt(400, 9.5, F.mono); c.fillStyle = C.ax; c.fillText(n, x + bw / 2, Y1 + 16); }); }
  };
  function read() { const A = ADS[ad]; rd.innerHTML = t < 60 ? (t ? 'Playing…' : 'Press <b>Play the ad</b>, then switch to the other version.') : ad === 'feature' ? `The feature ad starts strong and then slides as the claims pile up. A week later, about <b>${A.mem}%</b> of viewers remember it, and only <b>${A.link}%</b> remember which brand it was for. Every claim was true. None of them was a feeling.` : `The story ad builds to a peak of feeling, and the yellow pack is on screen from second nine. A week later, about <b>${A.mem}%</b> remember it and <b>${A.link}%</b> know it was Davara. Same budget, same product. (Illustrative numbers.)`; }
  function run() { t = 0; play.disabled = true; tween(RM ? 1 : 6000, k => { t = k * 60; o.draw(); if (k === 1) { played[ad] = true; play.disabled = false; read(); } }); read(); }
  play.addEventListener('click', run);
  segBind('#arc-ad', v => { ad = v; t = played[v] ? 60 : 0; o.draw(); read(); });
  o.draw(); read();
})();

window.__pm = { $, $$, RM, esc, clamp, lerp, TAU, ease, easeIO, seeded, inr, C, F, fnt, mk, ptr, drag, loop, once, tween, flash, segBind, rr, grid, ticks, label, dashed, line, fitText, halftone, burst, tumblerMark };
})();
