/* lrn · No.39 · Blocked Out: How to Plan a Calendar You'll Actually Keep
 * cal.js: helpers, chrome, the signature "Nisha's week" planner, hero, figures 1–8.
 * calfigs.js reads the shared helpers from window.__cal and draws figures 9–16.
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
const bounce = t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; };
function seeded(s) { s = s % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const hm = h => { const H = Math.floor(h + 1e-6), M = Math.round((h - H) * 60); const hh = ((H + 11) % 12) + 1; return hh + (M ? ':' + String(M).padStart(2, '0') : '') + (H % 24 < 12 ? ' a.m.' : ' p.m.'); };
const hshort = h => { const H = Math.floor(h + 1e-6) % 24, M = Math.round((h - Math.floor(h + 1e-6)) * 60); return (((H + 11) % 12) + 1) + (M ? ':' + String(M).padStart(2, '0') : '') + (H < 12 ? 'a' : 'p'); };
const durTxt = h => { const H = Math.floor(h + 1e-6), M = Math.round((h - H) * 60); return H ? (H + ' h' + (M ? ' ' + M + ' min' : '')) : M + ' min'; };

/* ════ theme ════ */
const C = { bg: '#1a1310', grid: 'rgba(255,255,255,.07)', grid2: 'rgba(255,255,255,.2)', ax: '#b3a596', ink: '#fbf4e8', mute: '#7b6d61', acc: '#ff6b4a', gold: '#f6c945', panel: '#2d221d', card: '#fffbf3', sleep: '#3a3550', phone: '#7d6458', commute: '#6f655c', open: 'rgba(251,244,232,.0)' };
const CATS = {
  work: { n: 'Work', c: '#5b8def' }, deep: { n: 'Deep work', c: '#8a6cf0' }, proj: { n: 'Projects', c: '#ff9a3c' }, people: { n: 'People', c: '#f06b9a' },
  body: { n: 'Body', c: '#3fbf7f' }, rest: { n: 'Rest', c: '#f6c945' }, admin: { n: 'Admin', c: '#a59d93' },
  sleep: { n: 'Sleep', c: '#3a3550' }, phone: { n: 'Phone & drift', c: '#7d6458' }, commute: { n: 'Commute', c: '#6f655c' }, meet: { n: 'Meetings', c: '#3f6fd1' }, open: { n: 'Open buffer', c: '#fbf4e8' },
};
const CAT7 = ['work', 'deep', 'proj', 'people', 'body', 'rest', 'admin'];
const F = { ui: 'Figtree, system-ui, sans-serif', mono: '"Azeret Mono", ui-monospace, monospace', disp: 'Gabarito, "Arial Black", sans-serif', hand: '"Caveat Brush", "Comic Sans MS", cursive' };
const fnt = (w, s, f = F.ui) => `${w} ${s}px ${f}`;
const darkText = k => ['proj', 'body', 'rest', 'admin', 'open'].includes(k);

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

/* ════ animation ════ */
const loops = []; const vio = new IntersectionObserver(es => es.forEach(e => { const o = e.target._loop; if (o) o.vis = e.isIntersecting; }), { rootMargin: '100px 0px' });
function loop(el, fn) { const o = { fn, vis: false }; el._loop = o; loops.push(o); vio.observe(el); }
let lastT = performance.now(); (function fr(now) { const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; loops.forEach(o => o.vis && o.fn(now / 1000, dt)); requestAnimationFrame(fr); })(lastT);
function once(el, fn, th = .4) { new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th }).observe(el); }
function tween(ms, fn, done) { if (RM) { fn(1); done && done(); return; } const t0 = performance.now(); (function f(now) { const t = Math.min(1, (now - t0) / ms); fn(t); if (t < 1) requestAnimationFrame(f); else done && done(); })(t0); }
function flash(el) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 600); }

/* ════ drawing helpers ════ */
function rr(c, x, y, w, h, r) { c.beginPath(); r = Math.max(0, Math.min(r, w / 2, h / 2)); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
function grid(c, X0, X1, ys, sy, fmt) { c.font = fnt(500, 11, F.mono); c.textAlign = 'right'; c.textBaseline = 'middle'; ys.forEach(v => { const y = sy(v); c.strokeStyle = v === 0 ? C.grid2 : C.grid; c.lineWidth = 1; c.beginPath(); c.moveTo(X0, y); c.lineTo(X1, y); c.stroke(); c.fillStyle = C.ax; c.fillText(fmt(v), X0 - 7, y); }); c.textBaseline = 'alphabetic'; }
function ticks(min, max, n = 5) { const st0 = (max - min) / n, mag = Math.pow(10, Math.floor(Math.log10(st0))), r = st0 / mag, st = (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * mag, out = []; for (let v = Math.ceil(min / st) * st; v <= max + 1e-9; v += st) out.push(Math.abs(v) < 1e-9 ? 0 : +v.toPrecision(12)); return out; }
function label(c, txt, x, y, col, align = 'left', bg = 'rgba(26,19,16,.92)', size = 12) { c.font = fnt(700, size); const w = c.measureText(txt).width; let lx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; c.fillStyle = bg; rr(c, lx - 6, y - size - 1, w + 12, size + 8, 5); c.fill(); c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(txt, lx, y + 1); }
function xt(c, t, x, X0, X1, y) { const w = c.measureText(t).width; c.textAlign = x + w / 2 > X1 + 4 ? 'right' : x - w / 2 < X0 - 4 ? 'left' : 'center'; c.fillText(t, c.textAlign === 'right' ? Math.min(x, X1 + 4) : x, y); c.textAlign = 'center'; }
function dashed(c, x0, y0, x1, y1, col, w = 1.2, d = [4, 4]) { c.save(); c.setLineDash(d); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.restore(); }
function line(c, pts, col, w = 2.5) { if (pts.length < 2) return; c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
function hatch(c, x, y, w, h, col, gap = 6) { c.save(); rr(c, x, y, w, h, 3); c.clip(); c.strokeStyle = col; c.lineWidth = 1.5; c.beginPath(); for (let k = -h; k < w + h; k += gap) { c.moveTo(x + k, y + h); c.lineTo(x + k + h, y); } c.stroke(); c.restore(); }
// fit text into a width by trimming
function fitText(c, t, w) { if (c.measureText(t).width <= w) return t; while (t.length > 1 && c.measureText(t + '…').width > w) t = t.slice(0, -1); return t.length > 1 ? t + '…' : ''; }
// draw one calendar block
function block(c, x, y, w, h, k, txt, opt = {}) {
  const col = (CATS[k] || CATS.admin).c, r = opt.r ?? Math.min(6, h / 3);
  if (k === 'open') { c.save(); c.setLineDash([4, 3]); c.strokeStyle = 'rgba(251,244,232,.55)'; c.lineWidth = 1.5; rr(c, x + 1, y + 1, w - 2, h - 2, r); c.stroke(); c.restore(); }
  else if (k === 'sleep') { c.fillStyle = col; rr(c, x, y, w, h, r); c.fill(); hatch(c, x, y, w, h, 'rgba(255,255,255,.08)', 7); }
  else { c.fillStyle = col; rr(c, x, y, w, h, r); c.fill(); if (k === 'meet') hatch(c, x, y, w, h, 'rgba(255,255,255,.18)', 6); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x + 2, y + 1, Math.max(0, w - 4), 1.2); }
  if (txt && h >= (opt.minH || 13) && w > 24) { const fs = opt.fs || clamp(Math.min(h - 4, 12), 8, 12); c.font = fnt(700, fs); c.fillStyle = k === 'open' ? 'rgba(251,244,232,.8)' : darkText(k) ? '#2a211c' : '#fff'; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText(fitText(c, txt, w - 8), x + 4, y + 3); c.textBaseline = 'alphabetic'; }
}

/* ════ Nisha's week: the blocks, revealed chapter by chapter ════ */
// [day 0=Mon, start hour, end hour, category, label, step]
const D5 = [0, 1, 2, 3, 4], D7 = [0, 1, 2, 3, 4, 5, 6];
const WEEK = [];
const add = (days, s, e, k, t, st) => days.forEach(d => WEEK.push({ d, s, e, k, t, st }));
add(D7, 6, 6.5, 'sleep', '', 1); add(D7, 23, 24, 'sleep', 'Sleep', 1);
add(D5, 9.5, 18.5, 'work', 'Work', 2);
add([1, 2, 3], 10, 12, 'deep', 'Deep work', 3);
add([0, 1, 2, 3], 14.5, 16.5, 'meet', 'Meetings', 4); add([4], 16.5, 18.5, 'admin', 'Admin', 4);
add(D5, 13, 13.67, 'rest', 'Lunch walk', 5); add([6], 6.5, 11, 'rest', 'Slow morning', 5); add(D7, 22.5, 23, 'rest', 'Wind down', 5);
add([0, 2, 4], 6.75, 7.5, 'body', 'Run', 6); add([5], 7, 8.5, 'body', 'Long run', 6); add([1, 3], 19.5, 20.25, 'proj', 'Guitar', 6); add([5], 10, 11, 'proj', 'Guitar', 6);
add([6], 11.5, 12.25, 'people', 'Call home', 7); add([4], 20.5, 22, 'people', 'Dinner with Arjun', 7); add([5], 18, 21.5, 'people', 'Friends', 7);
add([5], 14, 17.5, 'rest', 'Open, for fun', 8); add([0], 9.5, 9.75, 'admin', 'Plan', 8);
add([6], 18, 18.5, 'admin', 'Sunday twenty', 9);
add([2], 19.5, 21.5, 'open', 'Buffer', 10); add([6], 15, 17, 'open', 'Buffer', 10);
add([3], 20.5, 22, 'people', 'Thursday dosa', 11);
const STEP_MSG = ['', 'Sleep: 11 p.m. to 6:30 a.m., every night', 'Work hours, honestly: 9:30 to 6:30', 'Deep work: Tue to Thu, 10 to 12', 'Meetings batched after lunch, Friday admin', 'Rest goes in first: lunch walks, slow Sunday', 'Big rocks: three runs and guitar', 'People: Sunday call, Friday date, Saturday friends', 'A shape: Monday plan, Saturday open for fun', 'The Sunday twenty, 6 p.m.', 'Buffers: room for surprises', 'Fun anchors: Thursday dosa, Goa in 8 weeks', 'Week twelve: the week is hers'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], DAYL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
// draw a week planner of blocks into a rect; prog maps block index -> 0..1 (drop-in)
function drawWeek(c, x, y, w, h, blocks, opt = {}) {
  const H0 = opt.h0 ?? 6, H1 = opt.h1 ?? 24, head = opt.head ?? 18, gut = opt.gut ?? 30, cw = (w - gut) / 7, sy = v => y + head + (v - H0) / (H1 - H0) * (h - head);
  c.fillStyle = opt.bg || '#fffbf3'; rr(c, x, y, w, h, opt.r ?? 8); c.fill();
  if (opt.lines !== false) { c.strokeStyle = opt.lineCol || 'rgba(42,33,28,.08)'; c.lineWidth = 1; for (let v = H0; v <= H1; v += (opt.step || 2)) { c.beginPath(); c.moveTo(x + gut, sy(v)); c.lineTo(x + w, sy(v)); c.stroke(); } for (let d = 1; d < 7; d++) { c.beginPath(); c.moveTo(x + gut + d * cw, y + head); c.lineTo(x + gut + d * cw, y + h); c.stroke(); } }
  if (head) { c.font = fnt(800, opt.hf || 10); c.textAlign = 'center'; c.fillStyle = opt.headCol || '#6b5f55'; DAYS.forEach((dn, d) => c.fillText(opt.sm ? dn[0] : dn, x + gut + d * cw + cw / 2, y + head - 5)); }
  if (gut > 14) { c.font = fnt(500, opt.tf || 9, F.mono); c.textAlign = 'right'; c.fillStyle = opt.headCol || '#6b5f55'; for (let v = H0; v < H1; v += (opt.step || 2)) c.fillText(hshort(v), x + gut - 4, sy(v) + 3); }
  blocks.forEach((b, i) => {
    const p = opt.prog ? opt.prog(b, i) : 1; if (p <= 0) return;
    const bx = x + gut + b.d * cw + 1.5, bw = cw - 3, by = sy(b.s), bh = Math.max(2, sy(b.e) - sy(b.s) - 1);
    const off = (1 - bounce(Math.min(1, p))) * -(by - y + bh);
    c.globalAlpha = Math.min(1, p * 2.5); block(c, bx, by + off, bw, bh, b.k, opt.labels ? b.t : '', { fs: opt.fs, minH: opt.minH, r: opt.br }); c.globalAlpha = 1;
  });
}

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
  wkBtn.classList.toggle('show', y > hh * .7 && !nearEnd());
  if (!RM) parts.forEach(p => { const r = p.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) $('.part-bg', p).style.transform = `translateY(${((r.top + r.height / 2) - innerHeight / 2) * -.12}px)`; });
}
function nearEnd() { const b = $('#fig-build'); if (!b) return false; const r = b.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }
$$('.prose > p, .prose > h3, .photo, .pcard, .fig, .callout, .story-card, .formula, .duo, .plan').forEach(el => el.classList.add('rv'));
$$('.terms, .order').forEach(el => { el.classList.add('stag'); $$(':scope > div, :scope > li', el).forEach((k, i) => k.style.transitionDelay = (i * 70) + 'ms'); });
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .04 });
$$('.rv, .stag, .chap-n').forEach(el => io.observe(el));
const pio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); pio.unobserve(e.target); } }), { threshold: .35 });
parts.forEach(p => pio.observe(p));
const lb = $('#lightbox');
$$('.zoomable img, .story-card img, .duo img').forEach(img => img.addEventListener('click', () => { $('img', lb).src = img.src; $('p', lb).textContent = (img.closest('figure, .story-card').querySelector('figcaption, h4')?.textContent || '').replace('Tap to enlarge', '').trim(); lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true);
addEventListener('keydown', e => { if (e.key === 'Escape') { lb.hidden = true; closeToc(); closeWk(); } });

/* ════ signature device: Nisha's week ════ */
const wkBtn = $('#wk-btn'), wkModal = $('#wk'), wkToast = $('#wk-toast'), mini = $('#wkmini');
let step = 0, dropT0 = 0, dropFrom = 0, toastT;
const mc = mini.getContext('2d'); (() => { const dpr = Math.min(2, devicePixelRatio || 1); mini.width = 188 * dpr; mini.height = 96 * dpr; mc.setTransform(dpr, 0, 0, dpr, 0, 0); })();
function shown() { return WEEK.filter(b => b.st <= step); }
function progFor(now) { return b => b.st < dropFrom + 1 ? 1 : clamp((now - dropT0 - (b.d * 40 + (b.s - 6) * 12)) / 650, 0, 1); }
function drawMini(now) { mc.clearRect(0, 0, 188, 96); drawWeek(mc, 0, 0, 188, 96, shown(), { head: 11, gut: 0, hf: 8, lines: true, step: 3, prog: progFor(now), br: 2 }); }
let miniAnim = false;
function animMini() { if (miniAnim) return; miniAnim = true; const t0 = performance.now(); (function f(now) { drawMini(now); if (now - t0 < 2600) requestAnimationFrame(f); else { miniAnim = false; drawMini(1e12); } })(t0); }
function setStep(s) {
  if (s <= step) return; dropFrom = step; step = s; dropT0 = performance.now();
  const cnt = shown().filter(b => b.k !== 'sleep').length; $('#wk-count').textContent = cnt + ' blocks'; $('#wk-last').textContent = STEP_MSG[s].split(':')[0].toLowerCase();
  if (RM) drawMini(1e12); else animMini();
  wkToast.innerHTML = `<small>added to Nisha's week</small>${esc(STEP_MSG[s])}`; wkToast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => wkToast.classList.remove('on'), 2900);
  wkBtn.classList.remove('pop'); void wkBtn.offsetWidth; wkBtn.classList.add('pop');
  if (!wkModal.hidden) drawBig();
}
const big = mk('wkbig', { mh: 520 });
function drawBig() { if (!big) return; big.fit(); const { c, W, H, sm } = big; c.clearRect(0, 0, W, H); drawWeek(c, 0, 0, W, H, shown(), { head: 24, gut: sm ? 30 : 44, hf: sm ? 11 : 13, tf: sm ? 9 : 10, labels: true, fs: sm ? 8.5 : 11, minH: sm ? 12 : 14, sm, step: sm ? 3 : 2, bg: '#fffbf3' });
  $('#wk-sub').textContent = step >= 12 ? 'Twelve weeks on: a week with room for work, music, running, the people she loves and real rest.' : step ? `So far: ${STEP_MSG[step].toLowerCase()}. It keeps filling in as she learns.` : 'It fills in as she learns. Keep reading.'; }
if (big) big.draw = () => { if (!wkModal.hidden) drawBig(); };
function closeWk() { wkModal.hidden = true; wkBtn.setAttribute('aria-expanded', 'false'); }
wkBtn.addEventListener('click', () => { wkModal.hidden = false; wkBtn.setAttribute('aria-expanded', 'true'); drawBig(); $('#wk-x').focus(); });
$('#wk-x').addEventListener('click', closeWk);
wkModal.addEventListener('click', e => { if (e.target === wkModal) closeWk(); });
const sio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setStep(+e.target.dataset.step); }), { rootMargin: '0px 0px -55% 0px' });
$$('section[data-step]').forEach(s => sio.observe(s));
drawMini(0);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ════ hero: a week falling into place ════ */
(() => {
  const cv = $('#herocanvas'); if (!cv) return; const c = cv.getContext('2d'); let W = 0, H = 0, sm = false, mx = -1, my = -1;
  const rnd = seeded(39), CHAOS = []; for (let i = 0; i < 26; i++) { const d = Math.floor(rnd() * 7), s = 8 + Math.floor(rnd() * 26) / 2; CHAOS.push({ d, s, e: s + .5 + Math.floor(rnd() * 3) / 2, k: 'admin' }); }
  const DES = WEEK.filter(b => b.k !== 'open');
  function size() { const dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); sm = W < 900; }
  size(); addEventListener('resize', size);
  hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  hero.addEventListener('pointerleave', () => { mx = my = -1; });
  const lift = Array(7).fill(0); const CYC = 15;
  function draw(t, dt) {
    c.clearRect(0, 0, W, H);
    // leather grain
    const g = c.createRadialGradient(W * .7, H * .4, 40, W * .7, H * .5, Math.max(W, H)); g.addColorStop(0, '#33251e'); g.addColorStop(1, '#1d1512'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const x = sm ? W * .06 : W * .5, w = sm ? W * .88 : Math.min(W * .45, 820), y = sm ? 64 : H * .12, h = sm ? Math.min(H * .3, innerHeight * .2) : H * .76;
    const gut = sm ? 0 : 40, cw = (w - gut) / 7, head = sm ? 16 : 26;
    const hovD = mx > x + gut && mx < x + w && my > y && my < y + h ? Math.floor((mx - x - gut) / cw) : -1;
    for (let d = 0; d < 7; d++) lift[d] += ((d === hovD ? 1 : 0) - lift[d]) * Math.min(1, dt * 10);
    // the page
    c.save(); if (sm) c.globalAlpha = .9; c.translate(x + w / 2, y + h / 2); c.rotate(sm ? 0 : -.018); c.translate(-(x + w / 2), -(y + h / 2));
    c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 40; c.shadowOffsetY = 18; c.fillStyle = '#f7f1e6'; rr(c, x - 12, y - 12, w + 24, h + 24, 14); c.fill(); c.shadowColor = 'transparent';
    const ph = (t % CYC) / CYC, sec = t % CYC;
    const sy = v => y + head + (v - 6) / 18 * (h - head);
    c.strokeStyle = 'rgba(42,33,28,.08)'; c.lineWidth = 1; for (let v = 6; v <= 24; v += 2) { c.beginPath(); c.moveTo(x + gut, sy(v)); c.lineTo(x + w, sy(v)); c.stroke(); }
    for (let d = 0; d < 7; d++) { if (lift[d] > .02) { c.fillStyle = `rgba(255,107,74,${.08 * lift[d]})`; c.fillRect(x + gut + d * cw, y, cw, h); } c.font = fnt(800, sm ? 10 : 13); c.textAlign = 'center'; c.fillStyle = d === hovD ? '#ff6b4a' : '#6b5f55'; c.fillText(sm ? DAYS[d][0] : DAYS[d].toUpperCase(), x + gut + d * cw + cw / 2, y + head - 8); }
    if (!sm) { c.font = fnt(500, 10, F.mono); c.textAlign = 'right'; c.fillStyle = '#9a8b7d'; for (let v = 6; v < 24; v += 2) c.fillText(hshort(v), x + gut - 6, sy(v) + 3); }
    // chaos (0–3 s), falls away (3–4 s), designed blocks drop (4–9 s), hold, fade (14–15 s)
    if (sec < 4.2 && !RM) { const fall = clamp((sec - 2.8) / 1.4, 0, 1); CHAOS.forEach((b, i) => { const jy = Math.sin(t * 3 + i) * 1.5, fy = fall * fall * (H + 200) * (0.6 + (i % 5) * .1); const bx = x + gut + b.d * cw + 2, by = sy(b.s) + jy + fy; c.globalAlpha = 1 - fall * .6; block(c, bx, by, cw - 4, sy(b.e) - sy(b.s) - 2, 'admin', sm ? '' : 'sync?', { fs: 10 }); }); c.globalAlpha = 1; }
    const fadeOut = RM ? 1 : clamp((CYC - sec) / 1, 0, 1);
    DES.forEach((b, i) => { const st = RM ? 0 : 4 + b.d * .35 + (b.s - 6) * .06 + (b.st % 3) * .1; const p = RM ? 1 : clamp((sec - st) / .8, 0, 1); if (p <= 0) return; const bx = x + gut + b.d * cw + 2, bh = sy(b.e) - sy(b.s) - 2, by0 = sy(b.s) - lift[b.d] * 8; const off = (1 - bounce(p)) * -(by0 - y + bh + 40); c.globalAlpha = Math.min(1, p * 3) * fadeOut; block(c, bx, by0 + off, cw - 4, bh, b.k, sm ? '' : b.t, { fs: 10.5, minH: 15 }); c.globalAlpha = 1; });
    c.restore();
    // a hand-written note pinned to the page edge
    if (!sm && sec > 9 && sec < 14.2) { c.globalAlpha = clamp((sec - 9) * 2, 0, 1) * clamp((14.2 - sec) * 2, 0, 1); c.font = fnt(400, 22, F.hand); c.fillStyle = '#f6c945'; c.textAlign = 'left'; c.fillText('← this one is hers', x + w + 8 > W - 150 ? x + 30 : x + w - 120, y + h + 44); c.globalAlpha = 1; }
  }
  loop(hero, (t, dt) => { if (W !== cv.clientWidth || H !== cv.clientHeight) size(); draw(t, dt); }); draw(RM ? 99 : 0, .016);
})();

/* ════ FIG 1: your 168 hours ════ */
(() => {
  const o = mk('c168', { mh: 430 }); if (!o) return; const rs = $('#r-sleep'), rw = $('#r-work'), rc = $('#r-commute'), rb = $('#r-basics'), rd = $('#r168-read');
  let cur = null, target = null;
  function calc() { const sl = +rs.value * 7, wk = +rw.value, cm = +rc.value / 60 * 6, bs = +rb.value * 7; const free = 168 - sl - wk - cm - bs; return { sleep: sl, work: wk, commute: cm, basics: bs, free }; }
  function upd() { $('#o-sleep').textContent = rs.value + ' h'; $('#o-work').textContent = rw.value + ' h'; $('#o-commute').textContent = rc.value + ' min'; $('#o-basics').textContent = rb.value + ' h'; target = calc(); if (!cur) cur = { ...target }; read(); }
  function read() { const v = target, f = v.free;
    rd.innerHTML = f <= 0 ? `That adds up to <b>more than 168 hours</b>. Something has to give, and usually it's sleep. Look again at the work and commute sliders.` :
      `That leaves <b>${Math.round(f)} hours a week</b> that are yours, about ${(f / 7).toFixed(1)} hours a day. ${f >= 35 ? 'That\'s close to another full-time job\'s worth of time, scattered in evenings and weekends.' : f >= 20 ? 'Less than it could be, but enough for exercise, a project and the people you love, if you plan it.' : 'Tight. Planning matters most when time is scarce: every hour you place deliberately counts double.'}`; }
  [rs, rw, rc, rb].forEach(r => r.addEventListener('input', upd));
  const KEYS = [['sleep', C.sleep, 'Sleep'], ['work', CATS.work.c, 'Work'], ['commute', C.commute, 'Commute'], ['basics', '#8b6f5a', 'Basics'], ['free', C.gold, 'Yours']];
  let pulse = 0;
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const v = cur || calc();
    const cols = sm ? 12 : 24, rows = 168 / cols, legW = sm ? 0 : 190, gx = 14, gy = sm ? 14 : 22, cell = Math.min((W - legW - gx * 2) / cols, (H - gy * 2 - (sm ? 120 : 0)) / rows), gap = Math.max(1.5, cell * .12);
    const counts = KEYS.map(k => Math.max(0, v[k[0]])); let tot = counts.reduce((a, b) => a + b, 0); const scale = tot > 168 ? 168 / tot : 1;
    let idx = 0, acc = 0; const bounds = counts.map(cn => { acc += cn * scale; return acc; });
    for (let i = 0; i < 168; i++) { const ci = bounds.findIndex(b => i + .5 < b); const k = ci < 0 ? -1 : ci, r = Math.floor(i / cols), col = i % cols, x = gx + col * cell, y = gy + r * cell;
      if (k === 4) { const a = .55 + .45 * Math.sin(pulse * 2 + i * .15); c.fillStyle = `rgba(246,201,69,${a})`; } else c.fillStyle = k < 0 ? 'rgba(255,255,255,.05)' : KEYS[k][1];
      rr(c, x + gap / 2, y + gap / 2, cell - gap, cell - gap, Math.min(4, cell / 4)); c.fill(); idx++; }
    if (!sm) { c.font = fnt(600, 10.5, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('ONE SQUARE = ONE HOUR', gx, gy - 8); }
    const lx = sm ? gx : W - legW + 10, ly0 = sm ? gy + rows * cell + 22 : gy + 6;
    KEYS.forEach((k, i) => { const lx2 = sm ? lx + (i % 2) * (W / 2 - 10) : lx, ly = sm ? ly0 + Math.floor(i / 2) * 30 : ly0 + i * 46; c.fillStyle = k[1]; rr(c, lx2, ly, 16, 16, 4); c.fill(); c.font = fnt(700, 14); c.fillStyle = C.ink; c.textAlign = 'left'; c.fillText(k[2], lx2 + 24, ly + 13); c.font = fnt(600, sm ? 13 : 20, F.mono); c.fillStyle = i === 4 ? C.gold : C.ax; c.fillText(Math.round(Math.max(0, v[k[0]])) + ' h', sm ? lx2 + 100 : lx2 + 24, sm ? ly + 13 : ly + 36); });
  };
  loop($('#fig-168'), (t, dt) => { pulse = t; if (cur && target) { let moving = false; Object.keys(target).forEach(k => { const d = target[k] - cur[k]; if (Math.abs(d) > .01) { cur[k] += d * Math.min(1, dt * 8); moving = true; } else cur[k] = target[k]; }); } o.draw(); });
  upd(); o.draw();
})();

/* ════ FIG 2: Nisha's guess vs her log ════ */
(() => {
  const o = mk('gcv', { mh: 400 }); if (!o) return; const rg = $('#r-guess'), rd = $('#g-read');
  const ROWS = [['Phone, outside work', 12, 31, 'phone'], ['Meetings', 14, 21, 'meet'], ['Focused design work', 20, 9, 'deep'], ['Exercise', 4, 1.5, 'body'], ['Friends and family', 10, 4, 'people']];
  let rev = 0;
  rg.addEventListener('input', () => { $('#o-guess').textContent = rg.value + ' h'; if (rev < 1) read(); o.draw(); });
  $('#g-show').addEventListener('click', () => { if (rev >= 1) return; tween(1400, t => { rev = ease(t); o.draw(); }, read); });
  $('#g-reset').addEventListener('click', () => { rev = 0; read(); o.draw(); });
  function read() { const g = +rg.value; rd.innerHTML = rev < 1 ? `Nisha guessed <b>12 hours</b> of phone time a week outside work. You guessed <b>${g}</b>. Now press <em>Show her log</em>.` :
    `Her log said <b>31 hours</b> on her phone, more than her time with people, exercise and focused design work put together. ${Math.abs(g - 31) <= 4 ? 'You guessed well: you knew more about drift than Nisha did.' : g < 31 ? `Your guess was ${31 - g} hours short. Most people's is.` : 'You guessed high. Fair: the real numbers are often worse than this.'} Meetings ran 7 hours over her guess, and focused work 11 hours under.`; }
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const lw = sm ? 0 : 200, X0 = 16 + lw, X1 = W - (sm ? 40 : 70), max = 40, sx = v => X0 + v / max * (X1 - X0), rh = (H - 50) / ROWS.length;
    c.font = fnt(500, 10.5, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; [0, 10, 20, 30, 40].forEach(v => { dashed(c, sx(v), 26, sx(v), H - 10, 'rgba(255,255,255,.08)', 1, [3, 4]); c.fillText(v + ' h', sx(v), 18); });
    ROWS.forEach((r, i) => { const y = 34 + i * rh, bh = Math.min(16, rh * .26);
      c.font = fnt(700, sm ? 12.5 : 14); c.fillStyle = C.ink; c.textAlign = sm ? 'left' : 'right'; c.fillText(r[0], sm ? X0 : X0 - 12, sm ? y + 2 : y + bh + 6);
      const yb = sm ? y + 8 : y; const col = CATS[r[3]].c;
      c.globalAlpha = .35; c.fillStyle = col; rr(c, X0, yb, sx(r[1]) - X0, bh, 4); c.fill(); c.globalAlpha = 1;
      c.font = fnt(600, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('guess ' + r[1], sx(r[1]) + 6, yb + bh - 3);
      if (rev > 0) { const v = lerp(r[1], r[2], rev); c.fillStyle = col; rr(c, X0, yb + bh + 4, sx(v) - X0, bh, 4); c.fill(); c.font = fnt(700, 12, F.mono); c.fillStyle = C.ink; c.fillText((rev >= 1 ? r[2] : v.toFixed(0)) + ' h logged', sx(v) + 6, yb + bh * 2 + 1); }
      if (i === 0) { const gx = sx(+rg.value); c.fillStyle = C.gold; c.beginPath(); c.moveTo(gx, yb - 4); c.lineTo(gx - 6, yb - 12); c.lineTo(gx + 6, yb - 12); c.closePath(); c.fill(); c.font = fnt(800, 11); c.textAlign = 'center'; c.fillText('you', gx, yb - 15); }
    });
  };
  $('#o-guess').textContent = rg.value + ' h'; read(); o.draw();
})();

/* ════ FIG 3: three days on a clock ════ */
(() => {
  const o = mk('frcv', { mh: 420 }); if (!o) return; const rd = $('#fr-read');
  const P = {
    franklin: [[0, 5, 'sleep', 'Sleep'], [5, 8, 'proj', 'Rise, plan, study'], [8, 12, 'work', 'Work'], [12, 14, 'rest', 'Read, accounts, dine'], [14, 18, 'work', 'Work'], [18, 22, 'people', 'Supper, music, talk'], [22, 24, 'sleep', 'Sleep']],
    before: [[0, 1, 'phone', 'Scrolling'], [1, 8, 'sleep', 'Sleep'], [8, 9, 'admin', 'Rush'], [9, 9.67, 'commute', 'Commute'], [9.67, 19.5, 'work', 'Work, mostly meetings'], [19.5, 20.17, 'commute', 'Commute'], [20.17, 21, 'admin', 'Dinner, chores'], [21, 24, 'phone', 'Scrolling']],
    after: [[0, 6.5, 'sleep', 'Sleep'], [6.5, 6.75, 'rest', ''], [6.75, 7.5, 'body', 'Run'], [7.5, 8.75, 'admin', 'Breakfast'], [8.75, 9.5, 'commute', 'Commute'], [9.5, 10, 'work', ''], [10, 12, 'deep', 'Deep work'], [12, 13, 'work', ''], [13, 13.67, 'rest', 'Lunch walk'], [13.67, 18.5, 'work', 'Meetings, work'], [18.5, 19.17, 'commute', ''], [19.17, 19.5, 'admin', ''], [19.5, 20.25, 'proj', 'Guitar'], [20.25, 21, 'admin', 'Dinner'], [21, 22.5, 'people', 'Call, flatmate'], [22.5, 23, 'rest', 'Wind down'], [23, 24, 'sleep', 'Sleep']],
  };
  const TXT = {
    franklin: 'Franklin\'s plan has <b>8 hours of work</b> in two blocks, two hours at midday for reading and dinner, and a whole evening for people and music. Seven hours of sleep. Simple, and every block has a job.',
    before: 'Nisha\'s weekday before: <b>4 hours a day on her phone</b> in the evening and after midnight, <b>under 7 hours of sleep</b>, and nothing that was her choice. Work and the commute ate the middle; scrolling ate the edges.',
    after: 'The goal: <b>7½ hours of sleep</b>, a run, two hours of deep work at her peak, a real lunch, guitar, dinner and time with people, and the same working hours as before. Nothing here needs more time. It needs the time placed.',
  };
  let cur = 'franklin', prev = null, t = 1;
  segs('fr-pre', v => { if (v === cur) return; prev = cur; cur = v; tween(900, k => { t = ease(k); o.draw(); }); rd.innerHTML = TXT[v]; });
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const cx = W / 2, cy = H / 2 + 4, R = Math.min(W, H) * (sm ? .3 : .36), r0 = R * .58;
    const ang = h => -Math.PI / 2 + h / 24 * TAU;
    const ring = (segsA, sweep, alpha) => { segsA.forEach(([a, b, k]) => { const e = Math.min(b, sweep); if (e <= a) return; c.globalAlpha = alpha; c.fillStyle = (CATS[k] || CATS.admin).c; c.beginPath(); c.arc(cx, cy, R, ang(a), ang(e)); c.arc(cx, cy, r0, ang(e), ang(a), true); c.closePath(); c.fill(); c.globalAlpha = 1; c.strokeStyle = '#1a1310'; c.lineWidth = 2; c.stroke(); }); };
    if (prev && t < 1) ring(P[prev], 24, 1 - t);
    ring(P[cur], 24 * (prev ? t : 1), 1);
    // hour ticks
    c.font = fnt(600, sm ? 9.5 : 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let h = 0; h < 24; h += 3) { const a = ang(h); c.fillText(h === 0 ? 'midnight' : h === 12 ? 'noon' : hshort(h), cx + Math.cos(a) * (r0 - (sm ? 18 : 24)), cy + Math.sin(a) * (r0 - (sm ? 18 : 24))); }
    c.textBaseline = 'alphabetic';
    // labels outside, for segments >= 1 h (hide while animating)
    if (t >= 1) { const used = []; P[cur].forEach(([a, b, k, txt]) => { if (!txt || b - a < (sm ? 1.2 : .7)) return; const m = (a + b) / 2, an = ang(m), lx = cx + Math.cos(an) * (R + 14), ly = cy + Math.sin(an) * (R + 14); let y = ly; used.forEach(u => { if (Math.abs(u.y - y) < 18 && Math.sign(u.x - cx) === Math.sign(lx - cx)) y = u.y + (y >= u.y ? 18 : -18); }); used.push({ x: lx, y });
      c.font = fnt(700, sm ? 11 : 12.5); c.fillStyle = C.ink; c.textAlign = Math.cos(an) >= 0 ? 'left' : 'right'; if (Math.abs(Math.cos(an)) < .2) c.textAlign = 'center'; c.fillText(sm ? txt.split(',')[0] : txt, lx, y + 4); }); }
    c.font = fnt(900, sm ? 15 : 20, F.disp); c.fillStyle = C.ink; c.textAlign = 'center'; c.fillText(cur === 'franklin' ? 'Franklin' : cur === 'before' ? 'Before' : 'The goal', cx, cy + 6);
  };
  rd.innerHTML = TXT.franklin; o.draw();
})();

/* ════ FIG 4: your energy through the day ════ */
(() => {
  const o = mk('encv', { mh: 400 }); if (!o) return; const rw = $('#r-wake'), rd = $('#en-read'); let type = 'third';
  const PR = { lark: { p: 2.8, t: 7.8, r: 10.5, rh: .62 }, third: { p: 3.6, t: 7.6, r: 10.8, rh: .7 }, owl: { p: 11, t: 6.2, r: 2.6, rh: .7 } };
  const gauss = (x, m, s) => Math.exp(-((x - m) * (x - m)) / (2 * s * s));
  function alert(h) { const w = +rw.value, x = h - w, pr = PR[type]; if (x < 0 || x > 16.5) return 0; const ramp = Math.min(1, x / 1.2); let v = .28 + (type === 'owl' ? .52 * gauss(x, pr.p, 2.4) + .3 * gauss(x, pr.r, 1.6) : .62 * gauss(x, pr.p, 2.1) + pr.rh * .45 * gauss(x, pr.r, 1.8)) - .2 * gauss(x, pr.t, 1.1); return clamp(v * ramp * (x > 15 ? Math.max(0, (16.5 - x) / 1.5) : 1), 0, 1); }
  const q4 = v => Math.round(v * 4) / 4;
  function zones() { const w = +rw.value, pr = PR[type]; return zones0(w, pr).map(([k, a, b]) => [k, q4(a), q4(b)]); }
  function zones0(w, pr) { if (type === 'owl') return [['recovery', w + pr.r - 1.4, w + pr.r + 1.4], ['trough', w + pr.t - 1.2, w + pr.t + 1.2], ['peak', w + pr.p - 1.8, w + pr.p + 1.8]]; return [['peak', w + pr.p - 1.6, w + pr.p + 1.6], ['trough', w + pr.t - 1, w + pr.t + 1.1], ['recovery', w + pr.r - 1.3, w + pr.r + 1.5]]; }
  segs('en-type', v => { type = v; o.draw(); read(); }); rw.addEventListener('input', () => { o.draw(); read(); });
  const ZC = { peak: CATS.deep.c, trough: CATS.admin.c, recovery: CATS.proj.c }, ZT = { peak: 'Deep work', trough: 'Admin, easy meetings', recovery: 'Creative, people' };
  function read() { $('#o-wake').textContent = hm(+rw.value); const z = zones(), f = k => z.find(q => q[0] === k), pk = f('peak'), tr = f('trough'), rc = f('recovery');
    rd.innerHTML = type === 'owl' ? `As an owl waking at ${hm(+rw.value)}, your <b>peak comes in the evening, around ${hm(pk[1] % 24)} to ${hm(pk[2] % 24)}</b>. Owls often do best with easy work early, meetings in the afternoon and their hardest thinking late. A 10 a.m. deep-work block may simply be the wrong slot for you.` :
      `Waking at ${hm(+rw.value)}, your best focus is likely <b>${hm(pk[1])} to ${hm(pk[2])}</b>: put deep work there. The dip arrives around <b>${hm(tr[1])} to ${hm(tr[2])}</b>, good for email and routine meetings. ${type === 'lark' ? 'Larks fade earlier in the evening, so protect early nights.' : 'The late-afternoon recovery suits brainstorming, creative work and people.'}`; }
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const X0 = sm ? 34 : 50, X1 = W - 16, Y0 = H - 36, Y1 = sm ? 60 : 50, h0 = 5, h1 = 25, sx = h => X0 + (h - h0) / (h1 - h0) * (X1 - X0), sy = v => Y0 - v * (Y0 - Y1);
    zones().forEach(([k, a, b]) => { const xa = sx(clamp(a, h0, h1)), xb = sx(clamp(b, h0, h1)); if (xb <= xa) return; c.fillStyle = ZC[k] + '33'; c.fillRect(xa, Y1 - 6, xb - xa, Y0 - Y1 + 6); c.fillStyle = ZC[k]; c.fillRect(xa, Y1 - 6, xb - xa, 4); if (xb - xa > 50) { c.font = fnt(800, sm ? 10 : 12); c.fillStyle = ZC[k]; c.textAlign = 'center'; c.fillText(k.toUpperCase(), (xa + xb) / 2, Y1 - 14); if (!sm) { c.font = fnt(600, 11); c.fillStyle = C.ink; c.fillText(ZT[k], (xa + xb) / 2, Y1 + 12); } } });
    c.font = fnt(500, 10.5, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; for (let h = 6; h <= 24; h += (sm ? 4 : 2)) xt(c, h === 24 ? 'midnight' : hshort(h), sx(h), X0, X1, Y0 + 18);
    c.strokeStyle = C.grid2; c.beginPath(); c.moveTo(X0, Y0); c.lineTo(X1, Y0); c.stroke();
    c.save(); c.translate(X0 - 14, (Y0 + Y1) / 2); c.rotate(-Math.PI / 2); c.font = fnt(600, 10.5, F.mono); c.textAlign = 'center'; c.fillStyle = C.ax; c.fillText('ALERTNESS', 0, 0); c.restore();
    const pts = []; for (let h = h0; h <= h1; h += .05) pts.push([sx(h), sy(alert(h))]);
    c.fillStyle = 'rgba(246,201,69,.12)'; c.beginPath(); c.moveTo(sx(h0), Y0); pts.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(sx(h1), Y0); c.fill();
    line(c, pts, C.gold, 3.5);
    const w = +rw.value; c.fillStyle = C.ink; c.beginPath(); c.arc(sx(w), Y0, 5, 0, TAU); c.fill(); label(c, 'wake', sx(w), Y0 - 10, C.ink, 'center');
  };
  read(); o.draw();
})();

/* ════ FIG 5: same meetings, different day ════ */
(() => {
  const o = mk('frgcv', { mh: 280 }); if (!o) return; const rd = $('#frg-read');
  const D0 = 9.5, D1 = 18.5, LUNCH = [13, 13.67], START = [10.5, 12, 15, 17]; let M = START.slice(), drag = -1, dx = 0;
  const NAMES = ['Sync', 'Review', 'Check-in', '1:1'];
  function geo() { const { W, H, sm } = o; const X0 = sm ? 14 : 30, X1 = W - (sm ? 14 : 30), y = sm ? 70 : 74, h = sm ? 70 : 80; return { X0, X1, y, h, sx: v => X0 + (v - D0) / (D1 - D0) * (X1 - X0), iv: x => D0 + (x - X0) / (X1 - X0) * (D1 - D0) }; }
  function free() { const busy = M.map(s => [s, s + 1]).concat([LUNCH]).sort((a, b) => a[0] - b[0]); const out = []; let t = D0; busy.forEach(([a, b]) => { if (a > t + 1e-6) out.push([t, a]); t = Math.max(t, b); }); if (D1 > t + 1e-6) out.push([t, D1]); return out; }
  function settle(i) { // keep meetings inside the day, off lunch, no overlaps (push neighbours)
    M[i] = clamp(Math.round(M[i] * 4) / 4, D0, D1 - 1); if (M[i] < LUNCH[1] && M[i] + 1 > LUNCH[0]) M[i] = (M[i] + .5 < (LUNCH[0] + LUNCH[1]) / 2) ? LUNCH[0] - 1 : LUNCH[1];
    const ord = M.map((s, k) => [s, k]).sort((a, b) => a[0] - b[0]); for (let a = 1; a < ord.length; a++) { if (ord[a][0] < ord[a - 1][0] + 1) { ord[a][0] = ord[a - 1][0] + 1; if (ord[a][0] < LUNCH[1] && ord[a][0] + 1 > LUNCH[0]) ord[a][0] = LUNCH[1]; } }
    if (ord[ord.length - 1][0] > D1 - 1) { ord[ord.length - 1][0] = D1 - 1; for (let a = ord.length - 2; a >= 0; a--) if (ord[a][0] > ord[a + 1][0] - 1) { ord[a][0] = ord[a + 1][0] - 1; if (ord[a][0] < LUNCH[1] && ord[a][0] + 1 > LUNCH[0]) ord[a][0] = LUNCH[0] - 1; } }
    ord.forEach(([s, k]) => M[k] = s);
  }
  function read() { const f = free(), lg = Math.max(...f.map(q => q[1] - q[0])), big = f.filter(q => q[1] - q[0] >= 1.5 - 1e-6).length; rd.innerHTML = `Longest unbroken block: <b>${durTxt(lg)}</b>. ${big ? `Blocks of 90 minutes or more: <b>${big}</b>.` : 'Not a single block of 90 minutes or more.'} ${lg >= 3 ? 'That\'s a real morning for design work, with the same four hours of meetings.' : lg < 1.6 ? 'The meetings are only four hours, but they\'ve shattered the day into crumbs.' : 'Better. Keep pushing them together.'}`; }
  o.draw = () => {
    const { c, W, H, sm } = o, g = geo(); c.clearRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.04)'; rr(c, g.X0, g.y, g.X1 - g.X0, g.h, 8); c.fill();
    const f = free(), lg = Math.max(...f.map(q => q[1] - q[0]));
    f.forEach(([a, b]) => { const big = b - a >= 1.5 - 1e-6, best = Math.abs(b - a - lg) < 1e-6; c.fillStyle = big ? 'rgba(138,108,240,.32)' : 'rgba(255,255,255,.06)'; rr(c, g.sx(a) + 2, g.y + 4, g.sx(b) - g.sx(a) - 4, g.h - 8, 6); c.fill(); if (best) { c.strokeStyle = C.gold; c.lineWidth = 2.5; c.stroke(); } if (g.sx(b) - g.sx(a) > 44) { c.font = fnt(700, sm ? 10 : 12, F.mono); c.fillStyle = big ? '#d6ccff' : C.ax; c.textAlign = 'center'; c.fillText(durTxt(b - a).replace(' min', 'm').replace(' h', 'h'), (g.sx(a) + g.sx(b)) / 2, g.y + g.h / 2 + 4); } });
    block(c, g.sx(LUNCH[0]) + 1, g.y + 4, g.sx(LUNCH[1]) - g.sx(LUNCH[0]) - 2, g.h - 8, 'rest', sm ? '' : 'Lunch', { fs: 10 });
    M.forEach((s, i) => { block(c, g.sx(s) + 1, g.y - (drag === i ? 6 : 0), g.sx(s + 1) - g.sx(s) - 2, g.h, 'meet', sm ? '' : NAMES[i], { fs: 12 }); if (sm) { c.font = fnt(800, 10); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('M', (g.sx(s) + g.sx(s + 1)) / 2, g.y + g.h / 2 + 4); } });
    c.font = fnt(500, 10.5, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; for (let h = 10; h <= 18; h += (sm ? 2 : 1)) xt(c, hshort(h), g.sx(h), g.X0, g.X1, g.y + g.h + 22);
    c.textAlign = 'left'; c.font = fnt(600, 11, F.mono); c.fillText('9:30 A.M.', g.X0, g.y - 16); c.textAlign = 'right'; c.fillText('6:30 P.M.', g.X1, g.y - 16);
    c.textAlign = 'center'; c.font = fnt(600, 11); c.fillStyle = '#d6ccff'; c.fillText('violet = blocks of 90 min or more · gold outline = longest', W / 2, H - 12);
  };
  o.cv.addEventListener('pointerdown', e => { const p = ptr(o, e), g = geo(); const i = M.findIndex(s => p.x >= g.sx(s) && p.x <= g.sx(s + 1) && p.y >= g.y - 8 && p.y <= g.y + g.h + 8); if (i < 0) return; drag = i; dx = g.iv(p.x) - M[i]; o.cv.setPointerCapture(e.pointerId); o.draw(); });
  o.cv.addEventListener('pointermove', e => { if (drag < 0) return; const g = geo(); M[drag] = g.iv(ptr(o, e).x) - dx; M[drag] = clamp(M[drag], D0, D1 - 1); o.draw(); });
  o.cv.addEventListener('pointerup', () => { if (drag < 0) return; settle(drag); drag = -1; o.draw(); read(); });
  function animTo(T) { const F0 = M.slice(); tween(800, t => { M = F0.map((s, i) => lerp(s, T[i], ease(t))); o.draw(); }, read); }
  $('#frg-batch').addEventListener('click', () => animTo([14, 15, 16, 17]));
  $('#frg-reset').addEventListener('click', () => animTo(START));
  read(); o.draw();
})();

/* ════ FIG 6: back to back, or with breathing room ════ */
(() => {
  const o = mk('b2bcv', { mh: 340 }); if (!o) return; const cb = $('#c-breaks'), rd = $('#b2b-read');
  function sim(br) { const out = []; let s = .22; const segsL = []; for (let m = 0; m < 4; m++) { segsL.push(['m', 30]); if (br && m < 3) segsL.push(['b', 10]); }
    let tm = 0; segsL.forEach(([k, len], si) => { for (let i = 0; i < len; i++) { if (k === 'm') { s += .0062 * (1 - s) * 1.6; if (i < 3 && si > 0 && segsL[si - 1][0] === 'm') s += .028 * (1 - s); } else s -= .045 * (s - .18); out.push([tm++, s, k]); } }); return out; }
  const A = sim(false), B = sim(true); let shown = { a: 0, b: 0 }, played = { a: false, b: false };
  $('#b2b-play').addEventListener('click', () => { const k = cb.checked ? 'b' : 'a', d = k === 'a' ? A : B; played[k] = true; tween(3200, t => { shown[k] = Math.round(t * d.length); o.draw(); }, read); });
  cb.addEventListener('change', () => { read(); o.draw(); });
  function read() { const fa = A[A.length - 1][1], fb = B[B.length - 1][1];
    rd.innerHTML = !played.a && !played.b ? 'Press play to sit through two hours of meetings.' : played.a && played.b ? `Back to back, the stress meter ends at <b>${Math.round(fa * 100)}</b>, with jumps at every switch. With ten-minute breaks it ends at <b>${Math.round(fb * 100)}</b>. Same four meetings, half an hour longer, a very different afternoon.` : played.a ? `Back to back, stress climbs steadily to <b>${Math.round(fa * 100)}</b>, with a jump at each changeover when you rush from one call to the next. Now tick the breaks box and play again.` : `With breaks, the meter resets a little after every meeting and ends at <b>${Math.round(fb * 100)}</b>. Untick the box and play the back-to-back version to compare.`; }
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const X0 = sm ? 36 : 54, X1 = W - 18, Y0 = H - 66, Y1 = 30, sx = m => X0 + m / 150 * (X1 - X0), sy = v => Y0 - v * (Y0 - Y1);
    grid(c, X0, X1, [0, .25, .5, .75, 1], sy, v => Math.round(v * 100));
    c.font = fnt(600, 10.5, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('STRESS METER (ILLUSTRATIVE)', X0, Y1 - 12);
    const strip = (d, y, k) => { let m0 = 0; d.forEach(([m, , kk], i) => { if (i === d.length - 1 || d[i + 1][2] !== kk) { block(c, sx(m0) + 1, y, sx(m + 1) - sx(m0) - 2, 16, kk === 'm' ? 'meet' : 'rest', '', { r: 4 }); m0 = m + 1; } }); c.font = fnt(700, 11); c.fillStyle = C.ink; c.textAlign = 'right'; };
    strip(cb.checked ? B : A, Y0 + 10, 'x');
    c.font = fnt(500, 10.5, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; [0, 30, 60, 90, 120, 150].forEach(m => xt(c, m + ' min', sx(m), X0, X1, Y0 + 46));
    if (played.a && shown.a) { const pts = A.slice(0, shown.a).map(([m, s]) => [sx(m), sy(s)]); c.globalAlpha = cb.checked ? .45 : 1; line(c, pts, CATS.people.c, 3.5); c.globalAlpha = 1; const L = pts[pts.length - 1]; if (shown.a >= A.length) label(c, 'back to back', Math.min(L[0], X1 - 90), L[1] - 10, CATS.people.c, 'left'); }
    if (played.b && shown.b) { const pts = B.slice(0, shown.b).map(([m, s]) => [sx(m), sy(s)]); c.globalAlpha = cb.checked ? 1 : .45; line(c, pts, CATS.body.c, 3.5); c.globalAlpha = 1; const L = pts[pts.length - 1]; if (shown.b >= B.length) label(c, 'with breaks', Math.min(L[0], X1 - 80), L[1] + 24, CATS.body.c, 'left'); }
  };
  read(); o.draw();
})();

/* ════ FIG 7: your ideal week, in colours ════ */
(() => {
  const o = mk('rgcv', { mh: 440 }); if (!o) return; const rd = $('#rg-read'), KEY = 'lrn-calendar-ideal', WAKE = 115.5;
  const ACT = [['work', 39], ['deep', 9], ['proj', 0], ['people', 4], ['body', 1.5], ['rest', 6], ['admin', 25], ['phone', 31]];
  const NI = { work: 36, deep: 12, proj: 4.5, people: 10, body: 4.5, rest: 16, admin: 22 };
  let ideal = { ...NI }; try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s.work === 'number') ideal = { ...NI, ...s }; } catch (e) { }
  let shownI = { ...ideal };
  const box = $('#st7'); box.innerHTML = CAT7.map(k => `<div class="st7"><i style="background:${CATS[k].c}"></i><span>${CATS[k].n}</span><button type="button" data-k="${k}" data-d="-1" aria-label="Fewer hours of ${CATS[k].n}">−</button><output id="st7-${k}"></output><button type="button" data-k="${k}" data-d="1" aria-label="More hours of ${CATS[k].n}">+</button></div>`).join('');
  $$('button', box).forEach(b => b.addEventListener('click', () => { const k = b.dataset.k, d = +b.dataset.d, step = k === 'work' || k === 'admin' ? 2 : 1; ideal[k] = clamp(ideal[k] + d * step, 0, 80); save(); }));
  $('#rg-nisha').addEventListener('click', () => { ideal = { ...NI }; save(); });
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ideal)); } catch (e) { } window.dispatchEvent(new Event('lrn-ideal')); const F0 = { ...shownI }; tween(450, t => { CAT7.forEach(k => shownI[k] = lerp(F0[k], ideal[k], ease(t))); o.draw(); }); read(); }
  function read() { CAT7.forEach(k => $('#st7-' + k).textContent = ideal[k] + ' h'); const tot = CAT7.reduce((s, k) => s + ideal[k], 0), open = WAKE - tot;
    const gain = ['proj', 'people', 'body', 'rest'].reduce((s, k) => s + ideal[k], 0) - (0 + 4 + 1.5 + 6);
    rd.innerHTML = open < 0 ? `That's <b>${Math.round(-open)} hours more</b> than a week's waking hours (about ${WAKE}, with 7½ hours of sleep a night). Something has to come down: every "yes" is a "no" somewhere else.` :
      `Your ideal week plans <b>${Math.round(tot)} of ${WAKE} waking hours</b> and leaves <b>${Math.round(open)} hours open</b> as buffer. Projects, people, body and rest get <b>${Math.round(gain + 11.5)} hours</b>, ${gain > 0 ? `${Math.round(gain)} more than Nisha's actual week gave them` : 'no more than before'}. ${open > 30 ? 'Plenty of slack: you could give more to the things you care about.' : open < 8 ? 'Very little slack left: Chapter 12 explains why you\'ll want some.' : ''}`; }
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const cx = sm ? W / 2 : W * .36, cy = sm ? H * .5 : H / 2, R = Math.min(sm ? W * .44 : W * .3, H * .44), r1 = R * .7, r2 = R * .5, r3 = R * .3, ang = v => -Math.PI / 2 + v / WAKE * TAU;
    const arc = (a, b, ro, ri, col, alpha = 1) => { if (b - a <= 0.001) return; c.globalAlpha = alpha; c.fillStyle = col; c.beginPath(); c.arc(cx, cy, ro, ang(a), ang(b)); c.arc(cx, cy, ri, ang(b), ang(a), true); c.closePath(); c.fill(); c.globalAlpha = 1; c.strokeStyle = '#1a1310'; c.lineWidth = 2; c.stroke(); };
    let a = 0; ACT.forEach(([k, v]) => { arc(a, a + v, r2 - 4, r3, CATS[k].c); a += v; });
    a = 0; const tot = CAT7.reduce((s, k) => s + shownI[k], 0), sc = tot > WAKE ? WAKE / tot : 1; CAT7.forEach(k => { const v = shownI[k] * sc; arc(a, a + v, R, r1 - 2, CATS[k].c); a += v; });
    if (a < WAKE) { c.save(); c.setLineDash([5, 5]); c.strokeStyle = 'rgba(251,244,232,.5)'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, (R + r1) / 2, ang(a) + .02, ang(WAKE) - .02); c.stroke(); c.restore(); }
    c.font = fnt(800, sm ? 11 : 13); c.textAlign = 'center'; c.fillStyle = C.ink; c.fillText('ideal', cx, cy - (r1 + R) / 2 * 0 - R - 8 < 12 ? 12 : cy - R - 8); c.fillStyle = C.ax; c.font = fnt(700, sm ? 10 : 11, F.mono); c.fillText('ACTUAL', cx, cy + 4);
    if (!sm) { const lx = W * .7, ly = 40; c.font = fnt(600, 10.5, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('HOURS A WEEK: ACTUAL → IDEAL', lx, ly - 12); [...CAT7, 'phone'].forEach((k, i) => { const y = ly + i * 38; c.fillStyle = CATS[k].c; rr(c, lx, y, 14, 14, 4); c.fill(); c.font = fnt(700, 14); c.fillStyle = C.ink; c.fillText(CATS[k].n, lx + 22, y + 12); const av = (ACT.find(q => q[0] === k) || [0, 0])[1]; c.font = fnt(600, 13, F.mono); c.fillStyle = C.ax; c.fillText(av + ' → ' + (k === 'phone' ? '—' : Math.round(ideal[k] * 2) / 2), lx + 22, y + 30); }); }
  };
  read(); o.draw();
})();

/* ════ FIG 8: the jar ════ */
(() => {
  const o = mk('jarcv', { mh: 420 }); if (!o) return; const rd = $('#jar-read');
  const ROCKS = [['Run', 'body'], ['Guitar', 'proj'], ['Amma', 'people'], ['Arjun', 'people'], ['Friends', 'people'], ['Long run', 'body'], ['Guitar', 'proj']];
  let mode = null, t = 0, layout = null;
  function geo() { const { W, H, sm } = o; const jw = sm ? W * .56 : Math.min(260, W * .36), jh = H * .74, jx = W / 2 - jw / 2, jy = H * .14; return { jx, jy, jw, jh, rr: jw * .17 }; }
  function build(m) { const g = geo(), rnd = seeded(m === 'rocks' ? 8 : 9), r = g.rr; const rocks = [], sand = [];
    const slots = []; for (let row = 0; row < 4; row++) for (let col = 0; col < 3; col++) slots.push([g.jx + r + 4 + col * ((g.jw - 2 * r - 8) / 2) + (row % 2 ? r * .25 : 0), g.jy + g.jh - r - 4 - row * r * 1.72]);
    if (m === 'rocks') { ROCKS.forEach((rk, i) => rocks.push({ ...slotPos(slots[i]), rk, out: false, delay: i * .08 })); const level = g.jy + g.jh * .06; for (let k = 0; k < 700; k++) { const x = g.jx + 6 + rnd() * (g.jw - 12), y = level + rnd() * (g.jh - g.jh * .06 - 6); if (rocks.some(q => Math.hypot(q.x - x, q.y - y) < r + 2)) continue; sand.push({ x, y, d: (g.jy + g.jh - y) / g.jh }); } }
    else { const level = g.jy + g.jh * .3; for (let k = 0; k < 700; k++) { const x = g.jx + 6 + rnd() * (g.jw - 12), y = level + rnd() * (g.jy + g.jh - 6 - level); sand.push({ x, y, d: (g.jy + g.jh - y) / g.jh }); }
      const top = [[g.jx + g.jw * .3, level - r + 2], [g.jx + g.jw * .7, level - r + 2]]; const outs = [[g.jx - r * 1.6, g.jy + g.jh - r], [g.jx - r * 3.6, g.jy + g.jh - r], [g.jx + g.jw + r * 1.6, g.jy + g.jh - r], [g.jx + g.jw + r * 3.6, g.jy + g.jh - r], [g.jx - r * 2.6, g.jy + g.jh - r * 2.7]];
      ROCKS.forEach((rk, i) => { const p = i < 2 ? top[i] : outs[i - 2]; rocks.push({ x: p[0], y: p[1], rk, out: i >= 2, delay: .55 + i * .07 }); }); }
    return { rocks, sand }; function slotPos(s) { return { x: s[0], y: s[1] }; } }
  function play(m) { mode = m; layout = build(m); tween(m === 'rocks' ? 3000 : 3000, k => { t = k; o.draw(); }, read); read(); }
  $('#jar-sand').addEventListener('click', () => play('sand')); $('#jar-rocks').addEventListener('click', () => play('rocks'));
  once($('#fig-jar'), () => play('sand'));
  function read() { rd.innerHTML = !mode ? 'Pour the week in.' : mode === 'sand' ? (t < 1 ? 'Sand first: email, errands, scrolling…' : `Sand first, the small stuff fills the week, and only <b>2 of 7</b> big rocks fit. Guitar, the calls home, Arjun and friends end up on the table, "for when there's time".`) : (t < 1 ? 'Rocks first…' : `Rocks first, <b>all 7</b> fit, and the same amount of sand still pours into the gaps. The week didn't get bigger. The order changed.`); }
  o.draw = () => {
    const { c, W, H, sm } = o, g = geo(); c.clearRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.04)'; c.fillRect(0, g.jy + g.jh + 2, W, H - g.jy - g.jh);
    if (layout) {
      const sandT = mode === 'rocks' ? clamp((t - .45) / .55, 0, 1) : clamp(t / .5, 0, 1);
      c.fillStyle = '#d9b77c'; layout.sand.forEach(s => { if (s.d > sandT * 1.02) return; c.globalAlpha = .9; c.fillRect(s.x, s.y, 2.6, 2.6); }); c.globalAlpha = 1;
      layout.rocks.forEach(q => { const p = clamp((t - q.delay) / .35, 0, 1); if (p <= 0) return; const y = lerp(g.jy - g.rr * 2, q.y, bounce(p)); c.fillStyle = CATS[q.rk[1]].c; c.beginPath(); c.arc(q.x, y, g.rr, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.arc(q.x - g.rr * .3, y - g.rr * .35, g.rr * .3, 0, TAU); c.fill(); c.font = fnt(800, sm ? 9.5 : 11.5); c.fillStyle = darkText(q.rk[1]) ? '#2a211c' : '#fff'; c.textAlign = 'center'; c.fillText(q.rk[0], q.x, y + 4); });
    }
    // jar glass
    c.strokeStyle = 'rgba(251,244,232,.75)'; c.lineWidth = 4; c.beginPath(); c.moveTo(g.jx, g.jy); c.lineTo(g.jx, g.jy + g.jh - 14); c.quadraticCurveTo(g.jx, g.jy + g.jh, g.jx + 14, g.jy + g.jh); c.lineTo(g.jx + g.jw - 14, g.jy + g.jh); c.quadraticCurveTo(g.jx + g.jw, g.jy + g.jh, g.jx + g.jw, g.jy + g.jh - 14); c.lineTo(g.jx + g.jw, g.jy); c.stroke();
    c.fillStyle = 'rgba(251,244,232,.06)'; c.fillRect(g.jx + 8, g.jy + 8, 8, g.jh - 30);
    c.font = fnt(600, 10.5, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; c.fillText('ONE WEEK', g.jx + g.jw / 2, g.jy - 10);
  };
  read(); o.draw();
})();

/* ════ share helpers with calfigs.js ════ */
function segs(id, fn) { const el = $('#' + id); if (!el) return () => null; const bs = $$('button', el); bs.forEach(b => b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); })); return () => $('button.on', el)?.dataset.v; }
window.__cal = { $, $$, RM, esc, clamp, lerp, TAU, ease, bounce, seeded, hm, hshort, durTxt, C, CATS, CAT7, F, fnt, darkText, mk, ptr, loop, once, tween, flash, rr, grid, ticks, label, xt, dashed, line, hatch, fitText, block, drawWeek, WEEK, DAYS, DAYL, segs };
})();
