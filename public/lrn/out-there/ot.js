/* lrn · No.36 · Out There — chrome, hero, Rohan's line, figures 1–8 */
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
function seeded(s) { s = s % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

/* ════ theme ════ */
const C = { bg: '#221a3d', grid: 'rgba(255,255,255,.08)', grid2: 'rgba(255,255,255,.22)', ax: '#b4abcc', ink: '#f6f1e7', mute: '#7d7398', purple: '#9b5de5', green: '#2ec27e', amber: '#ffb81c', pink: '#ff5c8a', blue: '#3fa7ff', night2: '#2d2450', night3: '#3a3063' };
const F = { ui: 'Overpass, system-ui, sans-serif', mono: '"Overpass Mono", ui-monospace, monospace', disp: 'Overpass, system-ui, sans-serif', hand: '"Patrick Hand", cursive' };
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
// pointer position in canvas logical pixels
const ptr = (o, e) => { const r = o.cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * o.W / r.width, y: (e.clientY - r.top) * o.H / r.height }; };

/* ════ animation ════ */
const loops = []; const vio = new IntersectionObserver(es => es.forEach(e => { const o = e.target._loop; if (o) o.vis = e.isIntersecting; }), { rootMargin: '100px 0px' });
function loop(el, fn) { const o = { fn, vis: false }; el._loop = o; loops.push(o); vio.observe(el); }
let lastT = performance.now(); (function fr(now) { const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; loops.forEach(o => o.vis && o.fn(now / 1000, dt)); requestAnimationFrame(fr); })(lastT);
function once(el, fn, th = .45) { new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th }).observe(el); }
function tween(ms, fn, done) { if (RM) { fn(1); done && done(); return; } const t0 = performance.now(); (function f(now) { const t = Math.min(1, (now - t0) / ms); fn(t); if (t < 1) requestAnimationFrame(f); else done && done(); })(t0); }

/* ════ chart drawing ════ */
function grid(c, X0, X1, ys, sy, fmt) { c.font = fnt(500, 11, F.mono); c.textAlign = 'right'; c.textBaseline = 'middle'; ys.forEach(v => { const y = sy(v); c.strokeStyle = v === 0 ? C.grid2 : C.grid; c.lineWidth = 1; c.beginPath(); c.moveTo(X0, y); c.lineTo(X1, y); c.stroke(); c.fillStyle = C.ax; c.fillText(fmt(v), X0 - 7, y); }); c.textBaseline = 'alphabetic'; }
function label(c, txt, x, y, col, align = 'left', bg = 'rgba(34,26,61,.94)', size = 12) { c.font = fnt(700, size); const w = c.measureText(txt).width; let lx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; c.fillStyle = bg; rr(c, lx - 6, y - size - 2, w + 12, size + 9, 6); c.fill(); c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(txt, lx, y + 1); return w; }
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function dashed(c, x0, y0, x1, y1, col, w = 1.2, d = [4, 4]) { c.save(); c.setLineDash(d); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.restore(); }
function segs(id, fn) { const el = $('#' + id); if (!el) return () => null; const bs_ = $$('button', el); bs_.forEach(b => b.addEventListener('click', () => { bs_.forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); })); return () => $('button.on', el)?.dataset.v; }

// shared with otfigs.js
window.__ot = { $, $$, RM, esc, clamp, lerp, TAU, ease, seeded, C, F, fnt, mk, ptr, loop, once, tween, grid, label, rr, dashed, segs };

/* ════ chrome ════ */
const mast = $('#mast'), hero = $('#hero'), prog = $('#progress');
const tocItems = $$('section[data-ch], .part'), toc = $('#toc'), tocBtn = $('#toc-btn'); let n = 0;
toc.innerHTML = tocItems.map(s => s.classList.contains('part') ? `<a href="#${s.id}" class="tpart">${esc($('span', s).textContent)} · ${esc($('h2', s).textContent)}</a>` : `<a href="#${s.id}"><small>${s.id === 'ch-open' ? '00' : s.id === 'ch-end' ? '—' : String(++n).padStart(2, '0')}</small>${esc(s.dataset.ch)}</a>`).join('');
const tocLinks = $$('a', toc); const closeToc = () => { toc.hidden = true; tocBtn.setAttribute('aria-expanded', 'false'); };
tocBtn.addEventListener('click', () => { const o = toc.hidden; toc.hidden = !o; tocBtn.setAttribute('aria-expanded', String(o)); });
tocLinks.forEach(a => a.addEventListener('click', closeToc));
document.addEventListener('click', e => { if (!toc.hidden && !toc.contains(e.target) && !tocBtn.contains(e.target)) closeToc(); });

/* Rohan's line: a 12-station strip that follows the chapter in view */
const rl = $('#rline'), rlSvg = $('#rl-svg'); let curWk = 0, flashT;
function drawLine(wk) {
  const xs = i => 10 + i * (220 / 11);
  let s = `<line x1="10" y1="17" x2="230" y2="17" stroke="#3a3063" stroke-width="6" stroke-linecap="round"/>`;
  s += `<line x1="10" y1="17" x2="${xs(wk - 1)}" y2="17" stroke="#9b5de5" stroke-width="6" stroke-linecap="round"/>`;
  for (let i = 0; i < 12; i++) { const past = i < wk; s += `<circle cx="${xs(i)}" cy="17" r="${i === wk - 1 ? 7.5 : 4.5}" fill="${i === wk - 1 ? '#ffb81c' : past ? '#f6f1e7' : '#221a3d'}" stroke="${past ? '#f6f1e7' : '#6a6190'}" stroke-width="2"/>`; }
  rlSvg.innerHTML = s;
}
function setWeek(sec) {
  const wk = +sec.dataset.wk || 1;
  $('#rl-wk').textContent = 'Week ' + wk; $('#rl-names').textContent = sec.dataset.names || 0; $('#rl-friends').textContent = sec.dataset.friends || 0; $('#rl-note').textContent = sec.dataset.note || '';
  if (wk !== curWk || rl._note !== sec.dataset.note) { drawLine(wk); rl._note = sec.dataset.note; if (innerWidth <= 1300 && curWk) { rl.classList.add('flash'); clearTimeout(flashT); flashT = setTimeout(() => rl.classList.remove('flash'), 2600); } curWk = wk; }
}
const wkSecs = $$('section[data-wk]'); let lastSec = null;

let lastY = 0;
function onScroll() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight;
  prog.style.width = (h > 0 ? y / h * 100 : 0) + '%';
  mast.classList.toggle('solid', y > hh - 80);
  if (y > hh && y > lastY + 4) mast.classList.add('hide'); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y;
  const mid = innerHeight * .45; let ci = -1; tocItems.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) ci = i; }); tocLinks.forEach((a, i) => a.classList.toggle('cur', i === ci));
  let cs = null; wkSecs.forEach(s => { if (s.getBoundingClientRect().top < mid) cs = s; });
  const nearEnd = $('.sources').getBoundingClientRect().top < innerHeight * .8;
  rl.classList.toggle('show', !!cs && y > hh * .7 && !nearEnd);
  if (cs && cs !== lastSec) { lastSec = cs; setWeek(cs); }
}
addEventListener('scroll', onScroll, { passive: true }); drawLine(1); onScroll();

$$('.prose > p, .prose > h3, .photo, .pcard, .fig, .terms > div, .order li, .callout, .formula').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .04 });
$$('.rv').forEach(el => io.observe(el));
const lb = $('#lightbox');
$$('.zoomable img').forEach(img => img.addEventListener('click', () => { $('img', lb).src = img.src; $('p', lb).textContent = (img.closest('figure').querySelector('figcaption')?.textContent || '').replace('Tap to enlarge', '').trim(); lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true);
addEventListener('keydown', e => { if (e.key === 'Escape') { lb.hidden = true; closeToc(); } });

/* ════ HERO: a night metro map; stations near the pointer light up and connect ════ */
(() => {
  const cv = $('#herocanvas'); if (!cv) return; const c = cv.getContext('2d'); let W = 0, H = 0;
  const LINES = [
    { col: C.purple, p: [[-1, 6], [4, 6], [6, 4], [11, 4], [13, 2], [17, 2]] },
    { col: C.green, p: [[8.5, -1], [8.5, 3], [10, 4.5], [10, 11]] },
    { col: C.amber, p: [[2, 11], [6, 7], [12, 7], [14, 5], [17, 5]] },
    { col: C.pink, p: [[5, -1], [5, 2], [9, 6], [13, 6], [17, 10]] },
    { col: C.blue, p: [[1.5, -1], [1.5, 3], [6.5, 8], [17, 8]] },
  ];
  let geo = [], stations = [], win = [];
  function build() {
    const gx = g => g / 16 * W, gy = g => H * .06 + g / 10 * H * .88;
    geo = LINES.map(L => { const pts = L.p.map(([a, b]) => [gx(a), gy(b)]); let len = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); len += d; } return { col: L.col, pts, seg, len }; });
    stations = [];
    const step = Math.max(70, Math.min(W, H) / 7);
    geo.forEach((g, li) => { for (let s = step * .5; s < g.len; s += step) { const [x, y] = at(g, s); if (x < 8 || x > W - 8 || y < 8 || y > H - 8) continue; const near = stations.find(o => Math.hypot(o.x - x, o.y - y) < 22); if (near) { near.inter = true; near.lines.push(li); } else stations.push({ x, y, lines: [li], inter: false, glow: 0 }); } });
    const r = seeded(7); win = []; for (let i = 0; i < 260; i++) win.push({ x: r() * W, y: r() * H, s: 1 + r() * 2.2, ph: r() * TAU, sp: .2 + r() * .6 });
  }
  function at(g, s) { s = ((s % g.len) + g.len) % g.len; for (let i = 0; i < g.seg.length; i++) { if (s <= g.seg[i]) { const t = s / g.seg[i], a = g.pts[i], b = g.pts[i + 1]; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; } s -= g.seg[i]; } return g.pts[g.pts.length - 1]; }
  function size() { const dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); build(); }
  size(); addEventListener('resize', size);
  let mx = -999, my = -999, idleT = 0;
  hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; idleT = 0; });
  hero.addEventListener('pointerleave', () => { mx = my = -999; });
  function draw(t, dt = .016) {
    c.clearRect(0, 0, W, H);
    // distant windows
    win.forEach(w => { const a = .05 + .1 * (.5 + .5 * Math.sin(t * w.sp + w.ph)); c.fillStyle = `rgba(255,214,140,${a})`; c.fillRect(w.x, w.y, w.s * 2, w.s * 1.4); });
    // idle wander: a ghost pointer drifts across the right half
    idleT += dt; let px = mx, py = my;
    if (mx < -900 || idleT > 4) { px = W * (.62 + .25 * Math.sin(t * .23)); py = H * (.45 + .3 * Math.sin(t * .31 + 1)); }
    // lines
    geo.forEach(g => { c.strokeStyle = g.col; c.globalAlpha = .55; c.lineWidth = Math.max(5, W / 200); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); g.pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); });
    c.globalAlpha = 1;
    // stations glow by pointer distance
    const R = Math.min(W, H) * .22;
    stations.forEach(s => { const d = Math.hypot(s.x - px, s.y - py), tgt = d < R ? 1 - d / R : 0; s.glow += (tgt - s.glow) * Math.min(1, dt * 6); });
    // connections between lit stations (new friendships)
    const lit = stations.filter(s => s.glow > .25);
    for (let i = 0; i < lit.length; i++) for (let j = i + 1; j < lit.length; j++) { const a = lit[i], b = lit[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d < R * 1.1) { c.strokeStyle = `rgba(255,184,28,${Math.min(a.glow, b.glow) * .55})`; c.setLineDash([3, 5]); c.lineWidth = 1.5; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.setLineDash([]); } }
    stations.forEach(s => {
      const r = (s.inter ? 7 : 5) + s.glow * 4;
      if (s.glow > .05) { const gr = c.createRadialGradient(s.x, s.y, 0, s.x, s.y, 34 * s.glow + 6); gr.addColorStop(0, `rgba(255,184,28,${.5 * s.glow})`); gr.addColorStop(1, 'rgba(255,184,28,0)'); c.fillStyle = gr; c.beginPath(); c.arc(s.x, s.y, 34 * s.glow + 6, 0, TAU); c.fill(); }
      c.fillStyle = s.glow > .4 ? C.amber : '#f6f1e7'; c.strokeStyle = C.bg; c.lineWidth = 3; c.beginPath(); c.arc(s.x, s.y, r, 0, TAU); c.fill(); c.stroke();
      if (s.inter) { c.strokeStyle = '#f6f1e7'; c.lineWidth = 2; c.beginPath(); c.arc(s.x, s.y, r + 3, 0, TAU); c.stroke(); }
    });
    // trains
    geo.forEach((g, i) => { for (let k = 0; k < 2; k++) { const s = (t * (60 + i * 9) + k * g.len / 2 + i * 137) % g.len; const [x, y] = at(g, s), [x2, y2] = at(g, s + 4); const ang = Math.atan2(y2 - y, x2 - x); c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = '#f6f1e7'; rr(c, -11, -4.5, 22, 9, 4); c.fill(); c.fillStyle = g.col; c.fillRect(-7, -2, 14, 4); c.restore(); } });
  }
  loop(hero, (t, dt) => { if (W !== cv.clientWidth || H !== cv.clientHeight) size(); draw(RM ? 0 : t, dt); }); draw(0);
})();

/* ════ FIG 1: where do you sit? ════ */
(() => {
  const o = mk('scalecv', { mh: 230 }), box = $('#scale-qs'), rd = $('#scale-read'); if (!o) return;
  const Q = [
    ['After a big party I need a quiet day to recover.', -1],
    ['I start conversations with strangers easily.', 1],
    ['I prefer one long talk to many short ones.', -1],
    ['I think out loud and talk to work out ideas.', 1],
    ['A free evening alone sounds like a treat.', -1],
    ['I feel energised in a busy, noisy room.', 1],
    ['I like to watch a group for a while before joining in.', -1],
    ['Too long without company makes me restless.', 1],
  ];
  const vals = Q.map(() => 2);
  box.innerHTML = Q.map((q, i) => `<div class="sq"><p>${esc(q[0])}</p><input type="range" min="0" max="4" step="1" value="2" data-i="${i}" aria-label="${esc(q[0])}"><div class="ends"><span>Not me</span><span>Very me</span></div></div>`).join('');
  $$('input', box).forEach(inp => inp.addEventListener('input', () => { vals[+inp.dataset.i] = +inp.value; o.draw(); }));
  const pdf = z => Math.exp(-z * z / 2);
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    const score = Q.reduce((s, q, i) => s + (vals[i] - 2) * q[1], 0) / 16; // −1 … 1
    const z = score * 2.6, X0 = 20, X1 = W - 20, Y0 = H - 46, Y1 = 24, sx = v => X0 + (v + 3) / 6 * (X1 - X0), sy = v => Y0 - v * (Y0 - Y1);
    // bands
    const bands = [[-3, -1, C.purple, sm ? 'Intro' : 'Introvert'], [-1, 1, C.green, 'Ambivert'], [1, 3, C.pink, sm ? 'Extra' : 'Extravert']];
    bands.forEach(([a, b, col, name]) => { c.fillStyle = col; c.globalAlpha = .22; c.beginPath(); c.moveTo(sx(a), Y0); for (let v = a; v <= b + 1e-6; v += .05) c.lineTo(sx(v), sy(pdf(v))); c.lineTo(sx(b), Y0); c.closePath(); c.fill(); c.globalAlpha = 1; c.fillStyle = col; c.font = fnt(800, sm ? 11 : 13); c.textAlign = 'center'; c.fillText(name.toUpperCase(), sx((a + b) / 2), Y0 + 22); });
    c.strokeStyle = C.ink; c.lineWidth = 2.5; c.beginPath(); for (let v = -3; v <= 3; v += .03) { const x = sx(v), y = sy(pdf(v)); v === -3 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
    c.strokeStyle = C.grid2; c.lineWidth = 1; c.beginPath(); c.moveTo(X0, Y0); c.lineTo(X1, Y0); c.stroke();
    c.fillStyle = C.ax; c.font = fnt(500, 10.5, F.mono); c.textAlign = 'left'; c.fillText('about 68% of people', sx(-.9), sy(.25));
    const x = sx(z), y = sy(pdf(z));
    dashed(c, x, y, x, Y0, C.amber, 1.5);
    c.fillStyle = C.amber; c.strokeStyle = C.bg; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); c.stroke();
    label(c, 'You', x, y - 16, C.amber, x > W - 60 ? 'right' : x < 60 ? 'left' : 'center');
    const pct = Math.round(100 * (0.5 * (1 + erf(z / Math.SQRT2))));
    const mid = Math.abs(z) < .15; const zone = z < -1 ? 'the introvert end' : z > 1 ? 'the extravert end' : 'the big middle, the ambiverts';
    rd.innerHTML = mid ? `Your answers put you <b>right in the middle</b>, an ambivert: about as many people are more introverted than you as more extraverted. Most people land near here.` : `Your answers put you in <b>${zone}</b>, roughly ${pct <= 50 ? `more introverted than <b>${100 - pct}%</b>` : `more extraverted than <b>${pct}%</b>`} of people on this rough scale. ${Math.abs(z) < 1 ? 'Most people land here.' : Math.abs(z) > 2 ? 'Even out here, the skills in this guide work; you will just want more recharge time.' : 'Plenty of company, and plenty of skilled, sociable people, at this point on the curve.'}`;
  };
  function erf(x) { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + .3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x)); }
  o.draw();
})();

/* ════ FIG 2: a week on one battery ════ */
(() => {
  const o = mk('batcv', { mh: 260 }), daysEl = $('#bat-days'), actsEl = $('#bat-acts'), rd = $('#bat-read'); if (!o) return;
  const ACT = {
    work: { n: 'Work day', k: 's', v: -18 }, lunch: { n: 'Team lunch', k: 's', v: -12 }, party: { n: 'Big party, 3 h', k: 's', v: -40 }, dinner: { n: 'Dinner for three', k: 's', v: -16 }, run: { n: 'Run club + chai', k: 's', v: -14 }, call: { n: 'Call a friend', k: 's', v: -6 },
    alone: { n: 'Evening alone', k: 'q', v: 18 }, walk: { n: 'Walk or read', k: 'q', v: 12 },
  };
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const week = [['work'], ['work'], ['work', 'lunch'], ['work'], ['work', 'party'], ['run'], ['alone']];
  let sel = 4, who = 'i';
  const PROF = { i: { s: 1.3, q: 1.1, lonely: 0, name: 'introvert' }, a: { s: .9, q: .9, lonely: 3, name: 'ambivert' }, e: { s: .45, q: .6, lonely: 9, name: 'extravert' } };
  actsEl.innerHTML = Object.entries(ACT).map(([k, a]) => `<button type="button" class="${a.k}" data-a="${k}">+ ${a.n}</button>`).join('') + `<button type="button" class="x" data-a="clear">Clear day</button>`;
  $$('button', actsEl).forEach(b => b.addEventListener('click', () => { const a = b.dataset.a; if (a === 'clear') week[sel] = []; else if (week[sel].length < 4) week[sel].push(a); render(); }));
  segs('bat-who', v => { who = v; render(); });
  function render() {
    daysEl.innerHTML = DAYS.map((d, i) => `<button type="button" class="bday${i === sel ? ' on' : ''}" data-d="${i}"><b>${d}</b>${week[i].map(a => `<i class="${ACT[a].k}">${ACT[a].n}</i>`).join('')}</button>`).join('');
    $$('.bday', daysEl).forEach(b => b.addEventListener('click', () => { sel = +b.dataset.d; render(); }));
    o.draw();
  }
  function sim() {
    const P = PROF[who]; let b = 80; const pts = [[0, b]]; let low = 100, lowDay = 0, empty = [], soc = 0;
    week.forEach((acts, d) => {
      const n = acts.length || 1; let social = false;
      acts.forEach((a, k) => { const A = ACT[a]; if (A.k === 's') { social = true; if (a !== 'work') soc++; } let v = A.k === 's' ? A.v * P.s : A.v * P.q; if (who === 'e' && A.k === 's' && a !== 'work') v = Math.abs(A.v) * .25; b = clamp(b + v, 0, 100); pts.push([d + (k + 1) / (n + 1) * .8, b]); if (b < low) { low = b; lowDay = d; } if (b <= 0 && !empty.includes(d)) empty.push(d); });
      if (!social && P.lonely) { b = clamp(b - P.lonely * 2, 0, 100); }
      b = clamp(b + 16, 0, 100); pts.push([d + 1, b]);
    });
    return { pts, low, lowDay, empty, soc };
  }
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    const X0 = sm ? 38 : 50, X1 = W - 14, Y0 = H - 34, Y1 = 16, sx = v => X0 + v / 7 * (X1 - X0), sy = v => Y0 - v / 100 * (Y0 - Y1);
    grid(c, X0, X1, [0, 25, 50, 75, 100], sy, v => v + '%');
    c.fillStyle = 'rgba(255,92,138,.12)'; c.fillRect(X0, sy(15), X1 - X0, sy(0) - sy(15));
    c.fillStyle = C.pink; c.font = fnt(700, 10.5, F.mono); c.textAlign = 'left'; c.fillText('RUNNING ON EMPTY', X0 + 6, sy(0) - 5);
    DAYS.forEach((d, i) => { c.fillStyle = i === sel ? C.amber : C.ax; c.font = fnt(700, 11); c.textAlign = 'center'; c.fillText(sm ? d[0] : d, sx(i + .5), H - 12); if (i) { c.strokeStyle = C.grid; c.beginPath(); c.moveTo(sx(i), Y1); c.lineTo(sx(i), Y0); c.stroke(); } });
    const r = sim();
    const grd = c.createLinearGradient(0, sy(100), 0, sy(0)); grd.addColorStop(0, C.green); grd.addColorStop(.6, C.amber); grd.addColorStop(1, C.pink);
    c.strokeStyle = grd; c.lineWidth = 3.5; c.lineJoin = 'round'; c.beginPath(); r.pts.forEach(([x, y], i) => i ? c.lineTo(sx(x), sy(y)) : c.moveTo(sx(x), sy(y))); c.stroke();
    r.pts.forEach(([x, y], i) => { if (i && Math.abs(x - Math.round(x)) > .01) { c.fillStyle = C.ink; c.beginPath(); c.arc(sx(x), sy(y), 3, 0, TAU); c.fill(); } });
    const P = PROF[who];
    if (r.empty.length) rd.innerHTML = `On the <b>${P.name}</b> battery this week hits empty on <b>${r.empty.map(d => DAYS[d]).join(', ')}</b>. That's the "I'm not a people person" feeling. Try moving the big event to a day after a quiet one, swapping it for something smaller, or adding an evening alone before it.`;
    else rd.innerHTML = `On the <b>${P.name}</b> battery you fit <b>${r.soc}</b> social thing${r.soc === 1 ? '' : 's'} into the week, and the lowest point is <b>${Math.round(r.low)}%</b> on ${DAYS[r.lowDay]}. ${r.soc >= 3 ? 'A full social week without burning out: this is the shape to aim for.' : 'Room for more: try adding a dinner for three or a run club, with a quiet evening after.'}${who === 'e' ? ' Notice how a quiet weekend actually drains the extravert battery.' : ''}`;
  };
  render();
})();

/* ════ FIG 3: strong and weak ties ════ */
(() => {
  const o = mk('tiescv', { mh: 380 }), rd = $('#ties-read'); if (!o) return;
  // x,y in 0..1; g = group colour; w12 = only in week 12
  const N = [
    { id: 'me', n: 'Rohan', x: .5, y: .5, g: 'amber', t: 'You are here.' },
    { id: 'mum', n: 'Mum', x: .2, y: .2, g: 'purple', t: 'Love, advice, a daily call. Knows all the same people Rohan does.' },
    { id: 'dad', n: 'Papa', x: .12, y: .34, g: 'purple', t: 'Cricket scores and worries about his diet.' },
    { id: 'sis', n: 'Neha', x: .28, y: .08, g: 'purple', t: 'His sister in Lucknow: gossip from home, memes.' },
    { id: 'sch', n: 'Kabir', x: .08, y: .14, g: 'purple', t: 'School friend in Lucknow. Same circle as Neha and Mum.' },
    { id: 'w1', n: 'Desk-mate', x: .78, y: .22, g: 'blue', t: 'Work chat, lunch, complaints about the manager. Ends at the lift.' },
    { id: 'w2', n: 'Manager', x: .9, y: .34, g: 'blue', t: 'Deadlines.' },
    { id: 'w3', n: 'Team', sz: 12, x: .7, y: .1, g: 'blue', t: 'The same work news Rohan already hears.' },
    { id: 'arj', n: 'Arjun', x: .3, y: .82, g: 'green', t: 'College friend in Pune. Reconnected in week 11: now a bridge to a whole Pune circle, and to job news in his industry.', w12: 1 },
    { id: 'p1', n: 'Arjun’s flatmate', x: .12, y: .9, g: 'green', t: 'Works at a startup that is hiring. Rohan would never have heard of it otherwise.', w12: 1 },
    { id: 'p2', n: 'Pune group', sz: 8, x: .1, y: .7, g: 'green', t: 'Arjun’s friends: a trek in December, a wedding invite.', w12: 1 },
    { id: 'vik', n: 'Vikram', x: .72, y: .7, g: 'pink', t: 'Run club. Quiz team. Knows a landlord with a cheaper flat near the metro.', w12: 1 },
    { id: 'meg', n: 'Meghna', x: .86, y: .58, g: 'pink', t: 'Vikram’s friend from the quiz. Runs a weekend pottery class.', w12: 1 },
    { id: 'rc', n: 'Run club', sz: 20, x: .6, y: .88, g: 'pink', t: 'Twenty-odd regulars. Saturday chai, a WhatsApp group full of events.', w12: 1 },
    { id: 'pot', n: 'Pottery class', sz: 10, x: .94, y: .8, g: 'pink', t: 'Meghna’s students: an entirely new circle, two steps away.', w12: 1 },
    { id: 'shr', n: 'Shruti', x: .4, y: .32, g: 'amber', t: 'Neighbour, nurse, beagle owner. Waters his plants when he travels.', w12: 1 },
  ];
  const E = [['me', 'mum', 2], ['me', 'dad', 2], ['me', 'sis', 2], ['me', 'sch', 1], ['mum', 'dad', 2], ['mum', 'sis', 2], ['sis', 'sch', 1], ['dad', 'sch', 1], ['me', 'w1', 1], ['me', 'w2', 1], ['me', 'w3', 1], ['w1', 'w2', 1], ['w1', 'w3', 1], ['w2', 'w3', 1],
    ['me', 'arj', 1, 1], ['arj', 'p1', 2, 1], ['arj', 'p2', 2, 1], ['p1', 'p2', 1, 1], ['me', 'vik', 1, 1], ['vik', 'meg', 2, 1], ['vik', 'rc', 2, 1], ['me', 'rc', 1, 1], ['meg', 'pot', 2, 1], ['me', 'meg', 1, 1], ['me', 'shr', 1, 1]];
  const COL = { amber: C.amber, purple: C.purple, blue: C.blue, green: C.green, pink: C.pink };
  let wk = 0, pick = null;
  segs('ties-wk', v => { wk = +v; pick = null; o.draw(); });
  const vis = nd => wk || !nd.w12;
  const pos = nd => { const { W, H, sm } = o; return [24 + nd.x * (W - 48), 26 + nd.y * (H - 52)]; };
  o.cv.addEventListener('click', e => { const p = ptr(o, e); let best = null, bd = 30; N.filter(vis).forEach(nd => { const [x, y] = pos(nd), d = Math.hypot(x - p.x, y - p.y); if (d < bd) { bd = d; best = nd; } }); pick = best; o.draw(); });
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    E.forEach(([a, b, s, w]) => { if (w && !wk) return; const A = N.find(x => x.id === a), B = N.find(x => x.id === b), [x1, y1] = pos(A), [x2, y2] = pos(B); const hl = pick && (pick.id === a || pick.id === b); c.strokeStyle = hl ? C.amber : s === 2 ? 'rgba(246,241,231,.55)' : 'rgba(246,241,231,.35)'; c.lineWidth = s === 2 ? 3.5 : 1.5; c.setLineDash(s === 2 ? [] : [5, 5]); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.setLineDash([]); });
    N.filter(vis).forEach(nd => { const [x, y] = pos(nd), r = nd.id === 'me' ? 13 : 9; c.fillStyle = COL[nd.g]; c.strokeStyle = pick === nd ? '#fff' : C.bg; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); c.font = fnt(700, sm ? 10.5 : 12); c.fillStyle = C.ink; c.textAlign = x > W - 90 ? 'right' : x < 90 ? 'left' : 'center'; c.fillText(nd.n, c.textAlign === 'right' ? x + 10 : c.textAlign === 'left' ? x - 10 : x, y + r + 15); });
    // reach: within two steps
    const adj = {}; E.forEach(([a, b, s, w]) => { if (w && !wk) return; (adj[a] = adj[a] || []).push(b); (adj[b] = adj[b] || []).push(a); });
    const one = new Set(adj.me), two = new Set(); one.forEach(x => (adj[x] || []).forEach(y => { if (y !== 'me' && !one.has(y)) two.add(y); }));
    const groups = new Set(N.filter(vis).filter(nd => nd.id !== 'me').map(nd => nd.g));
    const reachN = [...one, ...two].reduce((s, id) => s + (N.find(x => x.id === id).sz || 1), 0);
    if (pick && pick.id !== 'me') rd.innerHTML = `<b>${esc(pick.n)}:</b> ${esc(pick.t)}`;
    else rd.innerHTML = wk ? `Week 12: about <b>${reachN} people</b> now sit within two steps of Rohan, across <b>${groups.size}</b> separate groups. Almost all the new reach runs through thin, weak ties: Arjun, Vikram, Meghna. Tap a dot to see what flows through it.` : `Week 1: about <b>${reachN} people</b> within two steps, all in two tight clusters, family and work, where everyone already knows everyone else. New information has almost no way in. Tap a dot, then try week 12.`;
  };
  o.draw();
})();

/* ════ FIG 4: predict the experiment ════ */
(() => {
  const box = $('#pred'), rd = $('#pred-read'); if (!box) return;
  const P = [
    { h: 'The train', q: 'Chicago commuters are told to talk to a stranger, or to sit alone. Which commute do they enjoy more?', o: ['Sitting alone', 'About the same', 'Talking'], a: 2, ex: 'Talking. Commuters predicted solitude would be nicer, but those who talked reported the most pleasant journeys, and nobody reported being rebuffed (Epley &amp; Schroeder, 2014).' },
    { h: 'After the chat', q: 'Two strangers talk for a few minutes. Afterwards, how much do they think the other person liked them, compared with reality?', o: ['They overestimate', 'They get it right', 'They underestimate'], a: 2, ex: 'They underestimate. Boothby and colleagues called it the liking gap, and it lasted for months between new college roommates (2018).' },
    { h: 'The T-shirt', q: 'A student wears an embarrassing T-shirt into a room. They guess half the room noticed. Roughly what share actually did?', o: ['About 75%', 'About 50%', 'About 25% or fewer'], a: 2, ex: 'About a quarter or fewer, in most write-ups of Gilovich’s 2000 study. We feel far more watched than we are.' },
    { h: 'The message', q: 'You send a short "thinking of you" note to a friend you have not spoken to in a while. How much do they appreciate it, compared with your guess?', o: ['Less than you guess', 'About what you guess', 'More than you guess'], a: 2, ex: 'More. Senders underestimated appreciation across 13 experiments and 5,900+ people, especially when the message was a surprise (Liu et al., 2022).' },
  ];
  let score = 0, done = 0;
  box.innerHTML = P.map((p, i) => `<div class="pcard2" data-i="${i}"><h4>${p.h}</h4><p>${p.q}</p><div class="opts">${p.o.map((t, k) => `<button type="button" data-k="${k}">${t}</button>`).join('')}</div><div class="ans">${p.ex}</div></div>`).join('');
  $$('.pcard2', box).forEach(card => { const p = P[+card.dataset.i]; $$('button', card).forEach(b => b.addEventListener('click', () => { if (card.classList.contains('done')) return; const k = +b.dataset.k; card.classList.add('done'); b.classList.add('pick'); $$('button', card)[p.a].classList.add('right'); if (k === p.a) score++; done++; upd(); })); });
  function upd() { rd.innerHTML = done < 4 ? `${done} of 4 revealed. Score so far: <b>${score}</b>.` : `You got <b>${score} of 4</b>. ${score === 4 ? 'Impressive, though knowing it and feeling it are different things.' : 'Notice the pattern: in every case the real answer is the more hopeful one. Our social forecasts lean pessimistic.'}`; }
  upd();
})();

/* ════ FIG 5: the room that isn't looking ════ */
(() => {
  const o = mk('spotcv', { mh: 280 }), rg = $('#r-spot'), rd = $('#spot-read'), go = $('#spot-go'); if (!o) return;
  const r = seeded(11), seats = []; for (let i = 0; i < 20; i++) seats.push({ ph: r() * TAU });
  const notice = [2, 9, 13, 17, 6]; // 5 of 20 = 25%
  let shown = 0; // 0..1 reveal
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const g = +rg.value; $('#o-spot').textContent = g + ' of 20';
    const cols = 5, rows = 4, X0 = W * .08, X1 = W * .92, Y0 = 34, Y1 = H - 90, cw = (X1 - X0) / cols, ch = (Y1 - Y0) / rows;
    for (let i = 0; i < 20; i++) {
      const cx = X0 + (i % cols + .5) * cw, cy = Y0 + (Math.floor(i / cols) + .5) * ch, isN = notice.includes(i), guess = i < g;
      const look = isN ? shown : 0, rad = Math.min(cw, ch) * .26;
      // desk
      c.fillStyle = C.night3; rr(c, cx - rad * 1.5, cy + rad * .6, rad * 3, rad * .7, 4); c.fill();
      // head
      c.fillStyle = guess && shown < .5 ? 'rgba(255,184,28,.35)' : isN && shown > .5 ? C.amber : '#7d7398';
      c.beginPath(); c.arc(cx, cy, rad, 0, TAU); c.fill();
      // eyes: looking down at paper, or up at you
      c.fillStyle = C.bg; const ey = cy + lerp(rad * .35, -rad * .1, look), ex = rad * .35;
      c.beginPath(); c.arc(cx - ex, ey, rad * .12, 0, TAU); c.arc(cx + ex, ey, rad * .12, 0, TAU); c.fill();
      if (guess) { c.strokeStyle = C.amber; c.lineWidth = 2; c.setLineDash([3, 3]); c.beginPath(); c.arc(cx, cy, rad + 5, 0, TAU); c.stroke(); c.setLineDash([]); }
    }
    // you, at the door
    const yx = W / 2, yy = H - 42; c.fillStyle = C.pink; rr(c, yx - 16, yy - 6, 32, 30, 6); c.fill(); c.fillStyle = C.ink; c.font = fnt(800, 9); c.textAlign = 'center'; c.fillText('UNCOOL', yx, yy + 12); c.beginPath(); c.fillStyle = '#e7c3a0'; c.arc(yx, yy - 14, 10, 0, TAU); c.fill();
    c.fillStyle = C.ax; c.font = fnt(600, 12); c.fillText(sm ? 'you, in the shirt' : 'you, in the embarrassing T-shirt', yx, H - 4);
    if (shown >= 1) rd.innerHTML = g === 5 ? 'Spot on: about <b>5 of 20</b>, a quarter, which is roughly what Gilovich’s study found. Most people guess far higher.' : g > 5 ? `You guessed <b>${g}</b>; about <b>5</b> noticed. The other ${g - 5} you were bracing for were busy with their own questionnaires, and their own worries.` : `You guessed <b>${g}</b>; about <b>5</b> noticed. Unusually calm of you. Most people guess around half the room.`;
    else rd.innerHTML = `Dashed circles show the <b>${g}</b> people you expect to notice. Press <b>Walk in</b>.`;
  };
  rg.addEventListener('input', () => { shown = 0; o.draw(); });
  go.addEventListener('click', () => { shown = 0; tween(1100, t => { shown = ease(t); o.draw(); }); });
  o.draw();
})();

/* ════ FIG 6: pick your flat (Westgate-style corridor) ════ */
(() => {
  const o = mk('westcv', { mh: 300 }), rd = $('#west-read'); if (!o) return;
  const NF = 10, MAIL = 4.5; // stairs at the left of flat 0; mailboxes between 4 and 5
  const byDist = d => [0, .41, .22, .16, .12, .10, .09, .08, .07, .06][d] || .05;
  const passers = i => { // flats whose daily walk to the stairs or mailboxes passes door i
    let n = 0; for (let j = 0; j < NF; j++) { if (j === i) continue; const passStairs = j > i; const passMail = (j < MAIL && i > j && i < MAIL) || (j > MAIL && i < j && i > MAIL); if (passStairs || passMail) n++; } return n; };
  const odds = (i, j) => { const pass = (j > i ? 1 : 0) + (i > j && i < MAIL ? .5 : 0) + (i < j && i > MAIL ? .5 : 0); return clamp(byDist(Math.abs(i - j)) * (1 + .35 * pass), 0, .7); };
  const expected = i => { let s = 0; for (let j = 0; j < NF; j++) if (j !== i) s += odds(i, j); return s; };
  const ranks = [...Array(NF).keys()].map(i => [i, expected(i)]).sort((a, b) => b[1] - a[1]);
  let me = 8;
  const geom = () => { const { W, H, sm } = o; const X0 = sm ? 40 : 90, X1 = W - 16, fw = (X1 - X0) / NF, cy = H * .62; return { X0, X1, fw, cy, fh: Math.min(70, H * .26) }; };
  o.cv.addEventListener('click', e => { const p = ptr(o, e), g = geom(); const i = Math.floor((p.x - g.X0) / g.fw); if (i >= 0 && i < NF) { me = i; o.draw(); } });
  o.draw = () => {
    const { c, W, H, sm } = o, g = geom(); c.clearRect(0, 0, W, H);
    // corridor
    c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(g.X0 - 4, g.cy + g.fh / 2, g.X1 - g.X0 + 8, 26);
    c.fillStyle = C.ax; c.font = fnt(700, 10.5, F.mono); c.textAlign = 'center'; c.fillText('CORRIDOR', g.X0 + (g.X1 - g.X0) * .22, g.cy + g.fh / 2 + 17);
    // stairs
    const sx = g.X0 - (sm ? 30 : 60); c.strokeStyle = C.green; c.lineWidth = 3; c.beginPath(); for (let k = 0; k < 5; k++) { c.moveTo(sx + k * (sm ? 5 : 9), g.cy + g.fh / 2 - k * 10); c.lineTo(sx + (k + 1) * (sm ? 5 : 9), g.cy + g.fh / 2 - k * 10); c.lineTo(sx + (k + 1) * (sm ? 5 : 9), g.cy + g.fh / 2 - (k + 1) * 10); } c.stroke();
    c.fillStyle = C.green; c.font = fnt(800, sm ? 9 : 11); c.fillText('STAIRS', sx + (sm ? 14 : 24), g.cy + g.fh / 2 + 17);
    // mailboxes
    const mx = g.X0 + (MAIL + .5) * g.fw; c.fillStyle = C.blue; rr(c, mx - 10, g.cy + g.fh / 2 + 4, 20, 14, 3); c.fill(); c.font = fnt(800, sm ? 9 : 11); c.fillText('MAIL', mx, g.cy + g.fh / 2 + 40);
    // arcs of friendship odds
    for (let j = 0; j < NF; j++) { if (j === me) continue; const p = odds(me, j), x1 = g.X0 + (me + .5) * g.fw, x2 = g.X0 + (j + .5) * g.fw, top = g.cy - g.fh / 2; const hgt = Math.min(top - 22, 18 + Math.abs(x2 - x1) * .35); c.strokeStyle = `rgba(255,184,28,${.25 + p * 1.2})`; c.lineWidth = 1 + p * 14; c.beginPath(); c.moveTo(x1, top); c.quadraticCurveTo((x1 + x2) / 2, top - hgt * 2, x2, top); c.stroke(); if (!sm || Math.abs(j - me) <= 2) { c.fillStyle = C.ink; c.font = fnt(700, 10.5, F.mono); c.textAlign = 'center'; c.fillText(Math.round(p * 100) + '%', x2, top - 6); } }
    // flats
    for (let i = 0; i < NF; i++) { const x = g.X0 + i * g.fw; c.fillStyle = i === me ? C.amber : C.night3; rr(c, x + 3, g.cy - g.fh / 2, g.fw - 6, g.fh, 6); c.fill(); c.fillStyle = i === me ? C.bg : C.ink; c.font = fnt(800, sm ? 11 : 13); c.textAlign = 'center'; c.fillText(i === me ? (sm ? 'YOU' : 'YOU') : String(i + 1), x + g.fw / 2, g.cy + 5); }
    const ex = expected(me), rank = ranks.findIndex(r => r[0] === me) + 1, best = ranks[0][0];
    rd.innerHTML = `From flat ${me + 1}, you can expect roughly <b>${ex.toFixed(1)} friends</b> among nine neighbours, and <b>${passers(me)}</b> of them walk past your door each day. That makes it number <b>${rank} of ${NF}</b> in the building.${rank === 1 ? ' This is the friendliest flat: close to the middle of the traffic, passed on the way to both stairs and mail.' : ` The friendliest is flat ${best + 1}.`} An illustrative model built on the reported Westgate pattern.`;
  };
  o.draw();
})();

/* ════ FIG 7: third place finder ════ */
(() => {
  const box = $('#finder'), rd = $('#finder-read'); if (!box) return;
  const L = ['Low', 'Medium', 'High'], T = ['Little', 'Some', 'Lots'], M = ['Free', 'Modest', 'Spendy'];
  // e energy, t talk, m money, a activity, r recurring
  const P = [
    { n: 'Running or walking club', d: 'Cubbon Park, Lodhi Garden, Marine Drive. Free, weekly, chai after.', e: 2, t: 1, m: 0, a: 1, r: 1 },
    { n: 'Weekly quiz night', d: 'A team of four, a reason to come back, built-in topics.', e: 1, t: 2, m: 1, a: 1, r: 1 },
    { n: 'Pottery or art class', d: 'Hands busy, eyes on the work, talk whenever you like.', e: 0, t: 1, m: 2, a: 1, r: 1 },
    { n: 'Volunteering shift', d: 'Teaching, animal shelters, food banks. Same crew every week, a shared purpose.', e: 1, t: 1, m: 0, a: 1, r: 1 },
    { n: 'Board game café', d: 'Rules do the talking. Many cafés run regulars’ nights.', e: 0, t: 1, m: 1, a: 1, r: 1 },
    { n: 'Book club', d: 'One topic a month, pre-loaded. Ideal for depth-lovers.', e: 0, t: 2, m: 0, a: 0, r: 1 },
    { n: 'Badminton or football group', d: 'Sweat first, chat later. Pick-up groups are easy to join.', e: 2, t: 0, m: 1, a: 1, r: 1 },
    { n: 'The same chai stall, daily', d: 'Be a regular. Faces become nods become names.', e: 0, t: 0, m: 0, a: 0, r: 1 },
    { n: 'Trek or hiking group', d: 'Long walks, small groups, lots of side-by-side talk.', e: 2, t: 1, m: 2, a: 1, r: 0 },
    { n: 'Dance or music class', d: 'Salsa, tabla, guitar. Structured contact with the same people.', e: 2, t: 0, m: 2, a: 1, r: 1 },
    { n: 'Big networking event', d: 'One-off, loud, many strangers. Draining for most introverts.', e: 2, t: 2, m: 1, a: 0, r: 0 },
    { n: 'House party of strangers', d: 'Fun for some; a battery-killer with little repeat contact.', e: 2, t: 2, m: 0, a: 0, r: 0 },
  ];
  const ids = ['energy', 'talk', 'cost'], lab = [L, T, M];
  ids.forEach((id, k) => $('#f-' + id).addEventListener('input', draw));
  const COLS = [C.amber, C.green, C.blue, C.pink, C.purple];
  function draw() {
    const [e, t, m] = ids.map((id, k) => { const v = +$('#f-' + id).value; $('#o-' + id).textContent = lab[k][v]; return v; });
    const sc = P.map(p => ({ p, s: -Math.abs(p.e - e) - Math.abs(p.t - t) * 1.2 - Math.max(0, p.m - m) * 1.6 + p.a * .9 + p.r * 1.1 })).sort((a, b) => b.s - a.s);
    box.innerHTML = sc.map((x, i) => `<div class="fitem${i > 5 ? ' dim' : ''}"><span class="rk" style="background:${i < 5 ? COLS[i] : '#7d7398'}">${i + 1}</span><b>${esc(x.p.n)}</b>${esc(x.p.d)}<div class="tags">${x.p.a ? '<span>activity</span>' : ''}${x.p.r ? '<span>recurring</span>' : '<span>one-off</span>'}<span>${M[x.p.m]}</span></div></div>`).slice(0, 8).join('');
    rd.innerHTML = `Top pick for you: <b>${esc(sc[0].p.n)}</b>, then ${esc(sc[1].p.n.toLowerCase())}. ${sc[0].p.r ? 'It recurs, so you’ll see the same faces, and the hours add up.' : 'It’s a one-off, so pair it with something weekly.'}`;
  }
  draw();
})();

/* ════ FIG 8: the friendship clock ════ */
(() => {
  const o = mk('clockcv', { mh: 280 }), rh = $('#r-hrs'), rw = $('#r-work'), rd = $('#clock-read'); if (!o) return;
  const MS = [[50, 'casual friend', C.green], [90, 'friend', C.amber], [200, 'close friend', C.pink]];
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    const h = +rh.value, w = +rw.value / 100; $('#o-hrs').textContent = h + ' h'; $('#o-work').textContent = Math.round(w * 100) + '%';
    const eff = h * (1 - w) + h * w / 3, need = MS.map(m => m[0] / eff);
    const maxW = Math.min(260, Math.max(30, Math.ceil(need[2] * 1.12 / 10) * 10));
    const X0 = sm ? 40 : 52, X1 = W - 16, Y0 = H - 34, Y1 = 16, sx = v => X0 + v / maxW * (X1 - X0), sy = v => Y0 - v / 230 * (Y0 - Y1);
    grid(c, X0, X1, [0, 50, 100, 150, 200], sy, v => v + 'h');
    c.fillStyle = C.ax; c.font = fnt(500, 11, F.mono); c.textAlign = 'center';
    const step = maxW > 150 ? 52 : maxW > 60 ? 13 : 5; for (let v = 0; v <= maxW; v += step) c.fillText(v === 0 ? '0' : step === 52 ? (v / 52) + 'y' : v + 'w', sx(v), H - 12);
    MS.forEach(([v, n, col]) => dashed(c, X0, sy(v), X1, sy(v), col, 1, [3, 5]));
    c.strokeStyle = C.ink; c.lineWidth = 3; c.beginPath(); c.moveTo(sx(0), sy(0)); const endW = Math.min(maxW, 230 / eff); c.lineTo(sx(endW), sy(Math.min(230, eff * endW))); c.stroke();
    MS.forEach(([v, n, col], i) => { if (need[i] > maxW) return; const x = sx(need[i]), y = sy(v); c.fillStyle = col; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); label(c, (sm ? n.split(' ')[0] : n) + ' · ' + fmtW(need[i]), x + (x > W - 170 ? -10 : 10), y - 8, col, x > W - 170 ? 'right' : 'left'); });
    rd.innerHTML = `At <b>${h} hours a week</b>${w ? ` (${Math.round(w * 100)}% of it at work)` : ''}, a new acquaintance becomes a casual friend in about <b>${fmtW(need[0])}</b>, a friend in <b>${fmtW(need[1])}</b>, and a close friend in <b>${fmtW(need[2])}</b>. ${need[2] > 104 ? 'Slow going: more chosen hours, outside work, speed this up more than anything else.' : 'That pace comes from a regular weekly thing, not occasional big nights.'}`;
  };
  const fmtW = wk => wk < 1.5 ? 'a week' : wk < 10 ? Math.round(wk) + ' weeks' : wk < 52 ? `${Math.round(wk / 4.35)} months` : `${(wk / 52).toFixed(1).replace('.0', '')} years`;
  rh.addEventListener('input', o.draw); rw.addEventListener('input', o.draw); o.draw();
})();

})();
