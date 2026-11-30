/* lrn · No.26 · The Other Side of the Trade */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const ease = t => 1 - Math.pow(1 - t, 3);
const inr = v => (v < 0 ? '−' : '') + '₹' + Math.round(Math.abs(v)).toLocaleString('en-IN');
const rs = v => { const a = Math.abs(v), s = v < 0 ? '−' : ''; if (a >= 1e7) return s + '₹' + (a / 1e7).toFixed(2) + ' crore'; if (a >= 1e5) return s + '₹' + (a / 1e5).toFixed(2).replace(/\.?0+$/, '') + ' lakh'; return s + '₹' + Math.round(a).toLocaleString('en-IN'); };
const kfmt = v => { const a = Math.abs(v), s = v < 0 ? '−' : ''; if (a >= 1e7) return s + '₹' + (a / 1e7).toFixed(1) + 'cr'; if (a >= 1e5) return s + '₹' + (a / 1e5).toFixed(a >= 1e6 ? 0 : 1).replace(/\.0$/, '') + 'L'; if (a >= 1e3) return s + '₹' + (a / 1e3).toFixed(0) + 'k'; return s + '₹' + Math.round(a); };
const pm = v => (v >= 0 ? '+' : '') + rs(v);
const num = v => Math.round(v).toLocaleString('en-IN');
function seeded(s) { s = s % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function gauss(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); }
function tdist(r, df) { const z = gauss(r); let ch = 0; for (let i = 0; i < df; i++) { const g = gauss(r); ch += g * g; } return z / Math.sqrt(ch / df) * Math.sqrt((df - 2) / df); }

/* Black–Scholes */
const ncdf = x => { const t = 1 / (1 + .2316419 * Math.abs(x)), d = .3989423 * Math.exp(-x * x / 2), p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };
const npdf = x => Math.exp(-x * x / 2) / Math.sqrt(TAU);
const RF = .06;
function bs(S, K, T, v, put) { if (T <= 1e-7 || v <= 0) return Math.max(0, put ? K - S : S - K); const sq = v * Math.sqrt(T), d1 = (Math.log(S / K) + (RF + v * v / 2) * T) / sq, d2 = d1 - sq, df = Math.exp(-RF * T); return put ? K * df * ncdf(-d2) - S * ncdf(-d1) : S * ncdf(d1) - K * df * ncdf(d2); }
function greeks(S, K, T, v, put) {
  if (T <= 1e-7) { const itm = put ? S < K : S > K; return { d: itm ? (put ? -1 : 1) : 0, g: 0, th: 0, ve: 0 }; }
  const sq = v * Math.sqrt(T), d1 = (Math.log(S / K) + (RF + v * v / 2) * T) / sq, d2 = d1 - sq, df = Math.exp(-RF * T), a = -S * npdf(d1) * v / (2 * Math.sqrt(T));
  return { d: put ? ncdf(d1) - 1 : ncdf(d1), g: npdf(d1) / (S * sq), ve: S * npdf(d1) * Math.sqrt(T) / 100, th: (put ? a + RF * K * df * ncdf(-d2) : a - RF * K * df * ncdf(d2)) / 365 };
}

const C = { bg: '#14171d', grid: 'rgba(255,255,255,.06)', grid2: 'rgba(255,255,255,.14)', ax: '#8a93a3', ink: '#e7eaf0', mute: '#5d6575', call: '#2bd576', put: '#ff4d5e', amber: '#ffb020', orange: '#ff5a1f', orange2: '#ff8a3d', cyan: '#38bdf8' };
const F = { ui: 'Archivo, system-ui, sans-serif', mono: '"IBM Plex Mono", ui-monospace, monospace' };
const fnt = (w, s, f = F.ui) => `${w} ${s}px ${f}`;
const figs = [];
function mk(id, opt = {}) {
  const cv = document.getElementById(id), c = cv.getContext('2d'), aw = +cv.getAttribute('width'), ah = +cv.getAttribute('height');
  const o = { cv, c, W: aw, H: ah, sm: false, draw: null };
  o.fit = () => { const w = cv.clientWidth || aw, sm = w < 620, h = Math.round(sm ? Math.max(w * ah / aw, opt.mh || 300) : w * ah / aw), dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + 'px'; c.setTransform(dpr, 0, 0, dpr, 0, 0); o.W = w; o.H = h; o.sm = sm; };
  o.fit(); figs.push(o); return o;
}
let rzW = innerWidth, rzT; addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { if (Math.abs(innerWidth - rzW) < 2) return; rzW = innerWidth; figs.forEach(o => { o.fit(); o.draw && o.draw(); }); }, 160); });
const loops = []; const vio = new IntersectionObserver(es => es.forEach(e => { const o = e.target._loop; if (o) o.vis = e.isIntersecting; }), { rootMargin: '100px 0px' });
function loop(el, fn) { const o = { fn, vis: false }; el._loop = o; loops.push(o); vio.observe(el); }
let lastT = performance.now(); (function fr(now) { const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; loops.forEach(o => o.vis && o.fn(now / 1000, dt)); requestAnimationFrame(fr); })(lastT);
function once(el, fn, th = .45) { new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th }).observe(el); }
function tween(ms, fn, done) { if (RM) { fn(1); done && done(); return; } const t0 = performance.now(); (function f(now) { const t = Math.min(1, (now - t0) / ms); fn(t); if (t < 1) requestAnimationFrame(f); else done && done(); })(t0); }
function grid(c, X0, X1, ys, sy, fmt) { c.font = fnt(500, 11, F.mono); c.textAlign = 'right'; c.textBaseline = 'middle'; ys.forEach(v => { const y = sy(v); c.strokeStyle = v === 0 ? C.grid2 : C.grid; c.lineWidth = 1; c.beginPath(); c.moveTo(X0, y); c.lineTo(X1, y); c.stroke(); c.fillStyle = C.ax; c.fillText(fmt(v), X0 - 7, y); }); c.textBaseline = 'alphabetic'; }
function ticks(min, max, n = 5) { const st0 = (max - min) / n, mag = Math.pow(10, Math.floor(Math.log10(st0))), r = st0 / mag, st = (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * mag, out = []; for (let v = Math.ceil(min / st) * st; v <= max + 1e-9; v += st) out.push(Math.abs(v) < 1e-9 ? 0 : +v.toPrecision(12)); return out; }
function label(c, txt, x, y, col, align = 'left', bg = 'rgba(14,16,20,.85)') { c.font = fnt(600, 12); const w = c.measureText(txt).width; let lx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; c.fillStyle = bg; c.fillRect(lx - 5, y - 13, w + 10, 19); c.fillStyle = col; c.textAlign = 'left'; c.fillText(txt, lx, y + 1); }
function xt(c, t, x, X0, X1, y) { const w = c.measureText(t).width; c.textAlign = x + w / 2 > X1 + 4 ? 'right' : x - w / 2 < X0 - 4 ? 'left' : 'center'; c.fillText(t, c.textAlign === 'right' ? Math.min(x, X1 + 4) : x, y); c.textAlign = 'center'; }
function dashed(c, x0, y0, x1, y1, col, w = 1.2, d = [4, 4]) { c.save(); c.setLineDash(d); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.restore(); }
function segs(id, fn) { const el = $('#' + id); const bs_ = $$('button', el); bs_.forEach(b => b.addEventListener('click', () => { bs_.forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); })); return () => $('button.on', el)?.dataset.v; }

/* ════ chrome ════ */
const mast = $('#mast'), hero = $('#hero'), prog = $('#progress');
const tocItems = $$('section[data-ch], .part'), toc = $('#toc'), tocBtn = $('#toc-btn'); let n = 0;
toc.innerHTML = tocItems.map(s => s.classList.contains('part') ? `<a href="#${s.id}" class="tpart">${esc($('span', s).textContent)} · ${esc($('h2', s).textContent)}</a>` : `<a href="#${s.id}"><small>${s.id === 'ch-open' ? '00' : s.id === 'ch-end' ? '—' : String(++n).padStart(2, '0')}</small>${esc(s.dataset.ch)}</a>`).join('');
const tocLinks = $$('a', toc); const closeToc = () => { toc.hidden = true; tocBtn.setAttribute('aria-expanded', 'false'); };
tocBtn.addEventListener('click', () => { const o = toc.hidden; toc.hidden = !o; tocBtn.setAttribute('aria-expanded', String(o)); });
tocLinks.forEach(a => a.addEventListener('click', closeToc));
document.addEventListener('click', e => { if (!toc.hidden && !toc.contains(e.target) && !tocBtn.contains(e.target)) closeToc(); });
$('#ticker').innerHTML = '<span>' + [['INDIVIDUALS WHO LOST MONEY · FY26', '<i>87.7%</i>'], ['NET LOSS · FY26', '<i>₹91,685 cr</i>'], ['LOST MONEY · FY22–24', '<i>93%</i>'], ['PROP + FPI GROSS PROFIT · FY24', '<u>≈₹61,000 cr</u>'], ['SHARE OF FPI PROFIT FROM ALGOS', '97%'], ['NIFTY LOT', '65 units'], ['STT ON OPTIONS SOLD', '0.15% of premium'], ['WEEKLY EXPIRY', 'NSE Tue · BSE Thu'], ['JANE STREET IMPOUND', '₹4,844 cr']].map(([a, b]) => `${a} <b>${b}</b>`).join('<em>·</em>') + '</span>';
let lastY = 0;
function onScroll() { const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight; prog.style.width = (h > 0 ? y / h * 100 : 0) + '%'; mast.classList.toggle('solid', y > hh - 80); if (y > hh && y > lastY + 4) mast.classList.add('hide'); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y; const mid = innerHeight * .45; let ci = -1; tocItems.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) ci = i; }); tocLinks.forEach((a, i) => a.classList.toggle('cur', i === ci)); }
addEventListener('scroll', onScroll, { passive: true }); onScroll();
$$('.prose > p, .prose > h3, .photo, .pcard, .fig, .terms > div, .two-up > div, .stats > div, .winners li, .order li, .toolgrid > div, .callout, .story-card, .formula').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .04 });
$$('.rv').forEach(el => io.observe(el));
const lb = $('#lightbox');
$$('.zoomable img').forEach(img => img.addEventListener('click', () => { $('img', lb).src = img.src; $('p', lb).textContent = (img.closest('figure').querySelector('figcaption')?.textContent || '').replace('Tap to enlarge', '').trim(); lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true);
addEventListener('keydown', e => { if (e.key === 'Escape') { lb.hidden = true; closeToc(); } });

/* ════ hero: the tape ════ */
(() => {
  const cv = $('#tape'), c = cv.getContext('2d'); let W = 0, H = 0;
  function size() { const dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); addEventListener('resize', size);
  const r = seeded(2026), K = 25000; let S = 24880, cur = null; const cs = [];
  const step = () => { S += gauss(r) * 4.2 + (24872 - S) * .004; cur.c = S; cur.h = Math.max(cur.h, S); cur.l = Math.min(cur.l, S); };
  const newC = () => { cur = { o: S, h: S, l: S, c: S }; cs.push(cur); if (cs.length > 220) cs.shift(); };
  for (let i = 0; i < 160; i++) { newC(); for (let j = 0; j < 8; j++) step(); }
  let tick = 0, ticks_ = 0, mins = 50, hold = 0, lo = 24800, hi = 25060, uiT = 0; const px = $('#hp-px'), ch = $('#hp-ch');
  const opt = () => bs(S, K, Math.max(mins, 0) / 525600, .42, false);
  function draw() {
    c.clearRect(0, 0, W, H); const CW = W < 700 ? 9 : 13, right = W - (W < 700 ? 70 : 120), nV = Math.min(cs.length, Math.floor(right / CW) + 2), vis = cs.slice(-nV);
    let mn = Infinity, mx = -Infinity; vis.forEach(k => { mn = Math.min(mn, k.l); mx = Math.max(mx, k.h); }); mn = Math.min(mn, K - 30); mx = Math.max(mx, K + 30); lo = lerp(lo, mn - 25, .05); hi = lerp(hi, mx + 25, .05);
    const top = H * .14, bot = H * .9, sy = v => bot - (v - lo) / (hi - lo) * (bot - top);
    c.strokeStyle = 'rgba(255,255,255,.04)'; c.lineWidth = 1; for (let y = 0; y < H; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } for (let x = W % 48; x < W; x += 48) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
    vis.forEach((k, i) => { const x = right - (vis.length - 1 - i) * CW, up = k.c >= k.o, col = up ? C.call : C.put; c.globalAlpha = .25 + .6 * (i / vis.length); c.strokeStyle = col; c.fillStyle = col; c.beginPath(); c.moveTo(x, sy(k.h)); c.lineTo(x, sy(k.l)); c.stroke(); const y0 = sy(Math.max(k.o, k.c)), y1 = sy(Math.min(k.o, k.c)); c.fillRect(x - CW * .32, y0, CW * .64, Math.max(1.5, y1 - y0)); });
    c.globalAlpha = 1; const ky = sy(K); dashed(c, 0, ky, W, ky, 'rgba(255,90,31,.7)', 1.5, [8, 6]);
    c.font = fnt(600, 12, F.mono); c.fillStyle = C.orange2; c.textAlign = 'right'; c.fillText('STRIKE 25,000', W - 14, ky - 8);
    const yS = sy(S); dashed(c, right, yS, W, yS, 'rgba(255,255,255,.35)', 1, [2, 3]);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(right, yS, 4, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.15)'; c.beginPath(); c.arc(right, yS, 10 + 3 * Math.sin(performance.now() / 300), 0, TAU); c.fill();
    c.fillStyle = '#e7eaf0'; c.textAlign = 'right'; c.fillText('NIFTY ' + S.toFixed(2), W - 14, yS + 20);
  }
  loop(hero, (t, dt) => {
    if (W !== cv.clientWidth || H !== cv.clientHeight) size();
    if (!RM) { tick += dt; while (tick > .07) { tick -= .07; step(); if (++ticks_ % 9 === 0) newC(); } }
    if (hold > 0) { hold -= dt; if (hold <= 0) mins = 50; } else { mins -= dt * 50 / 70; if (mins <= 0) { mins = 0; hold = 3.5; } }
    draw(); uiT += dt; if (uiT > .2) { uiT = 0; const p = opt(), chg = (p / 6 - 1) * 100; px.textContent = '₹' + p.toFixed(2); ch.textContent = mins <= 0 ? 'EXPIRED · ' + (p > 0.004 ? 'in the money' : 'worthless') : `${chg >= 0 ? '+' : ''}${chg.toFixed(0)}% vs ₹6 · ${Math.ceil(mins)} min left`; ch.className = chg >= 0 ? 'up' : 'dn'; }
  });
  draw();
})();

/* ════ FIG 1: forward ════ */
(() => {
  const o = mk('fwd', { mh: 310 }), rg = $('#r-harv'), rd = $('#fwd-read'), Q = 100, F0 = 2400;
  o.draw = () => {
    const { c, W, H, sm } = o, P = +rg.value; $('#o-harv').textContent = '₹' + P.toLocaleString('en-IN') + ' a quintal';
    c.clearRect(0, 0, W, H); const X0 = sm ? 52 : 70, X1 = W - 16, Y0 = H - 46, Y1 = 22, sx = p => X0 + (p - 1600) / 1600 * (X1 - X0), sy = v => Y0 - (v - 1.5e5) / (3.3e5 - 1.5e5) * (Y0 - Y1);
    grid(c, X0, X1, [1.6e5, 2e5, 2.4e5, 2.8e5, 3.2e5], sy, v => '₹' + (v / 1e5).toFixed(1) + 'L');
    c.fillStyle = C.ax; c.font = fnt(500, 11, F.mono); c.textAlign = 'center'; for (let p = 1600; p <= 3200; p += sm ? 800 : 400) xt(c, '₹' + p.toLocaleString('en-IN'), sx(p), X0, X1, Y0 + 17);
    c.font = fnt(500, 12); c.fillText('Market price of wheat in April (per quintal)', (X0 + X1) / 2, Y0 + 36);
    const yM = sy(P * Q), yF = sy(F0 * Q), xP = sx(P), xF = sx(F0);
    if (P !== F0) { c.fillStyle = P < F0 ? 'rgba(43,213,118,.16)' : 'rgba(255,77,94,.16)'; c.beginPath(); c.moveTo(xF, yF); c.lineTo(xP, yF); c.lineTo(xP, yM); c.closePath(); c.fill(); }
    c.lineWidth = 3; c.strokeStyle = C.cyan; c.beginPath(); c.moveTo(sx(1600), sy(1.6e5)); c.lineTo(sx(3200), sy(3.2e5)); c.stroke();
    c.strokeStyle = C.amber; c.beginPath(); c.moveTo(X0, yF); c.lineTo(X1, yF); c.stroke();
    dashed(c, xP, Y1, xP, Y0, 'rgba(255,255,255,.35)');
    c.fillStyle = C.cyan; c.beginPath(); c.arc(xP, yM, 6, 0, TAU); c.fill(); c.fillStyle = C.amber; c.beginPath(); c.arc(xP, yF, 6, 0, TAU); c.fill();
    label(c, 'Without a contract: crop sold at market', sm ? X0 + 4 : sx(2700), sm ? Y1 + 12 : sy(2.95e5) - 14, C.cyan, 'left');
    label(c, 'With the contract: ₹2.4 lakh, always', X0 + 6, yF + (P > 2900 ? 24 : -14), C.amber);
    if (Math.abs(P - F0) >= 50) { const g = Math.abs(P - F0) * Q; label(c, (P < F0 ? 'Farmer gains ' : 'Miller gains ') + rs(g), xP + (xP > W * .6 ? -10 : 10), (yM + yF) / 2 + 5, P < F0 ? C.call : C.put, xP > W * .6 ? 'right' : 'left'); }
    const g = Math.abs(P - F0) * Q;
    rd.innerHTML = P === F0 ? 'At ₹2,400 the contract and the market agree exactly. Neither side gained or lost anything by signing, and both slept better all winter.' : P < F0 ? `Wheat fell to ₹${P.toLocaleString('en-IN')}. Without the contract, the farmer would get only <b>${rs(P * Q)}</b>. With it, she gets <b>₹2.4 lakh</b>: <span class="g">${rs(g)} better off</span>. The miller pays ${rs(g)} more than the market price, <span class="r">exactly what she gained</span>. He gave up a windfall in exchange for certainty.` : `Wheat rose to ₹${P.toLocaleString('en-IN')}. The miller still pays only <b>₹2.4 lakh</b> for a crop worth <b>${rs(P * Q)}</b>: <span class="g">${rs(g)} saved</span>. The farmer misses out on <span class="r">exactly that ${rs(g)}</span>. She gave up a windfall in exchange for certainty.`;
  };
  rg.addEventListener('input', o.draw); o.draw();
})();

/* ════ FIG 2: futures margin ride ════ */
(() => {
  const o = mk('mtm', { mh: 360 }), rd = $('#mtm-read'), CL = [25000, 25180, 25060, 24400, 24150, 24600], DAYS = ['Buy', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'], LOT = 65, START = 250000, MARG = 200000;
  let side = 1, day = 0, prog_ = 1, busy = false;
  segs('mtm-side', v => { side = +v; day = 0; prog_ = 1; o.draw(); });
  const bal = () => { const b = [START]; for (let i = 1; i < CL.length; i++) b.push(b[i - 1] + side * (CL[i] - CL[i - 1]) * LOT); return b; };
  const msgL = ['You buy one Nifty futures lot at 25,000. Your ₹2.5 lakh sits in your account, and ₹2 lakh of it is blocked as margin. Press <b>Next day</b>.', 'Monday: the Nifty closes at 25,180. +180 points × 65 = <span class="g">+₹11,700</span>, credited to your account tonight.', 'Tuesday: 25,060. −120 × 65 = <span class="r">−₹7,800</span>, debited tonight.', 'Wednesday: bad news overnight, and the Nifty closes at 24,400. −660 × 65 = <span class="r">−₹42,900</span>. You\'re down to ₹2.11 lakh, only just above margin.', 'Thursday: 24,150. Another <span class="r">−₹16,250</span>. Your account is ₹1.95 lakh, below the ₹2 lakh margin. <b>Margin call:</b> add ₹5,250 by tomorrow morning, or your broker closes the position and you lock in a loss of ₹55,250.', 'Friday: the market bounces to 24,600, <span class="g">+₹29,250</span>. If you paid the margin call, you\'re down <b>₹26,000</b> for the week. If you couldn\'t, you were squared off near the bottom and lost <b>₹55,250</b>. Same prediction, very different result.'];
  const msgS = ['You sell one Nifty futures lot at 25,000, betting it will fall. ₹2 lakh of your ₹2.5 lakh is blocked as margin. Press <b>Next day</b>.', 'Monday: the Nifty rises to 25,180. You\'re short, so that\'s <span class="r">−₹11,700</span>, debited tonight.', 'Tuesday: 25,060. <span class="g">+₹7,800</span>.', 'Wednesday: a crash day, 24,400. <span class="g">+₹42,900</span>. Your account is ₹2.89 lakh, up 16% in three days.', 'Thursday: 24,150. <span class="g">+₹16,250</span>, taking you to ₹3.05 lakh. This is what leverage feels like when it\'s on your side.', 'Friday: a bounce to 24,600 costs you <span class="r">₹29,250</span>. You end the week <b>up ₹26,000</b>, about 10% on your money. If the market had moved 1,000 points the other way instead, you\'d have had a margin call by Tuesday.'];
  o.draw = () => {
    const { c, W, H, sm } = o, B = bal(); c.clearRect(0, 0, W, H);
    const X0 = sm ? 54 : 74, X1 = W - (sm ? 14 : 24), sx = i => X0 + (i + .5) / 6 * (X1 - X0), split = H * .5;
    const p1 = [18, split - 24], sy1 = v => p1[1] - (v - 23900) / (25400 - 23900) * (p1[1] - p1[0]);
    grid(c, X0, X1, [24000, 24500, 25000], sy1, v => num(v));
    c.font = fnt(600, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('NIFTY CLOSE', X0 + 4, p1[0] + 2);
    const pts = []; for (let i = 0; i <= day; i++) { const y = i < day ? CL[i] : lerp(CL[Math.max(0, i - 1)], CL[i], prog_); pts.push([sx(i), sy1(y), y]); }
    c.strokeStyle = C.ink; c.lineWidth = 2.5; c.beginPath(); pts.forEach(([x, y], i) => { const xx = i === day && i > 0 ? lerp(sx(i - 1), x, prog_) : x; i ? c.lineTo(xx, y) : c.moveTo(xx, y); }); c.stroke();
    pts.forEach(([x, y, v], i) => { const xx = i === day && i > 0 ? lerp(sx(i - 1), x, prog_) : x; c.fillStyle = i && v < CL[i - 1] ? C.put : i ? C.call : C.ink; c.beginPath(); c.arc(xx, y, 5, 0, TAU); c.fill(); if (i === day && prog_ === 1 || i < day) { c.font = fnt(500, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; c.fillText(num(CL[i]), xx, y - 10); } });
    const p2 = [split + 14, H - 30], mxB = 320000, sy2 = v => p2[1] - v / mxB * (p2[1] - p2[0]);
    grid(c, X0, X1, [0, 100000, 200000, 300000], sy2, kfmt);
    c.font = fnt(600, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('YOUR ACCOUNT', X0 + 4, p2[0] - 2);
    const bw = Math.min(56, (X1 - X0) / 6 * .5);
    for (let i = 0; i <= day; i++) { const v = i === day && i > 0 ? lerp(B[i - 1], B[i], prog_) : B[i], low = v < MARG, x = sx(i); c.fillStyle = low ? C.put : (i && B[i] < B[i - 1] ? 'rgba(255,77,94,.5)' : i ? C.call : 'rgba(255,255,255,.5)'); c.fillRect(x - bw / 2, sy2(v), bw, sy2(0) - sy2(v)); if (i < day || prog_ === 1) { c.font = fnt(600, 11, F.mono); c.fillStyle = low ? '#fff' : C.ink; c.textAlign = 'center'; c.fillText(kfmt(v), x, low ? sy2(v) + 16 : sy2(v) - 6); } }
    const ym = sy2(MARG); dashed(c, X0, ym, X1, ym, C.amber, 1.5, [6, 4]); sm ? label(c, 'margin', X1 - 2, ym + 15, C.amber, 'right') : label(c, 'margin needed ₹2L', X1 - 4, ym - 8, C.amber, 'right');
    c.font = fnt(600, 12); c.textAlign = 'center'; DAYS.forEach((d, i) => { c.fillStyle = i <= day ? C.ink : C.mute; c.fillText(d, sx(i), H - 10); });
    if (day >= 4 && side === 1 && (day > 4 || prog_ === 1)) { const x = sx(4); c.strokeStyle = C.put; c.lineWidth = 2; c.strokeRect(x - bw / 2 - 5, sy2(MARG) - 26, bw + 10, sy2(0) - sy2(MARG) + 30); label(c, 'MARGIN CALL', x, sy2(MARG) - 34, C.put, 'center'); }
    rd.innerHTML = (side === 1 ? msgL : msgS)[day];
    $('#mtm-next').disabled = day >= 5 || busy;
  };
  $('#mtm-next').addEventListener('click', () => { if (day >= 5 || busy) return; day++; busy = true; prog_ = 0; tween(650, t => { prog_ = ease(t); o.draw(); }, () => { busy = false; prog_ = 1; o.draw(); }); });
  $('#mtm-reset').addEventListener('click', () => { day = 0; prog_ = 1; o.draw(); });
  o.draw();
})();

/* ════ FIG 3: payoff ════ */
(() => {
  const o = mk('pay', { mh: 320 }), rg = $('#r-exp'), rd = $('#pay-read'), K = 25000, PR = 150, LOT = 65;
  let kind = 'lc'; segs('pay-kind', v => { kind = v; o.draw(); });
  const pnl = (S, k = kind) => { const call = Math.max(0, S - K), put = Math.max(0, K - S); return LOT * ({ lc: call - PR, lp: put - PR, sc: PR - call, sp: PR - put }[k]); };
  o.draw = () => {
    const { c, W, H, sm } = o, S = +rg.value; $('#o-exp').textContent = num(S); c.clearRect(0, 0, W, H);
    const X0 = sm ? 56 : 74, X1 = W - 16, Y0 = H - 40, Y1 = 16, sx = s => X0 + (s - 24000) / 2000 * (X1 - X0), sy = v => Y0 - (v + 66000) / 132000 * (Y0 - Y1);
    grid(c, X0, X1, [-60000, -30000, 0, 30000, 60000], sy, kfmt);
    c.fillStyle = C.ax; c.font = fnt(500, 11, F.mono); c.textAlign = 'center'; for (let s = 24000; s <= 26000; s += sm ? 1000 : 500) xt(c, num(s), sx(s), X0, X1, Y0 + 17); c.font = fnt(500, 12); c.fillText('Nifty on expiry day', (X0 + X1) / 2, Y0 + 34);
    const z = sy(0), N = 200, pts = []; for (let i = 0; i <= N; i++) { const s = 24000 + 2000 * i / N; pts.push([sx(s), sy(pnl(s))]); }
    ['g', 'r'].forEach(w => { c.save(); c.beginPath(); w === 'g' ? c.rect(X0, Y1, X1 - X0, z - Y1) : c.rect(X0, z, X1 - X0, Y0 - z); c.clip(); c.beginPath(); c.moveTo(pts[0][0], z); pts.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(pts[N][0], z); c.closePath(); c.fillStyle = w === 'g' ? 'rgba(43,213,118,.18)' : 'rgba(255,77,94,.18)'; c.fill(); c.restore(); });
    c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
    dashed(c, sx(K), Y1, sx(K), Y0, 'rgba(255,90,31,.6)'); label(c, 'strike 25,000', sx(K) + 6, Y1 + 12, C.orange2);
    const be = kind === 'lc' || kind === 'sc' ? K + PR : K - PR; c.fillStyle = C.amber; c.beginPath(); c.arc(sx(be), z, 4.5, 0, TAU); c.fill(); label(c, 'breakeven ' + num(be), sx(be) + (kind === 'lc' || kind === 'sc' ? 8 : -8), z + (kind[0] === 'l' ? 20 : -12), C.amber, kind === 'lc' || kind === 'sc' ? 'left' : 'right');
    const v = pnl(S), x = sx(S), y = sy(v); dashed(c, x, Y1, x, Y0, 'rgba(255,255,255,.3)', 1, [2, 3]); c.fillStyle = v >= 0 ? C.call : C.put; c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
    label(c, (v >= 0 ? '+' : '') + kfmt(v), x + (x > W * .7 ? -12 : 12), y - 10, v >= 0 ? C.call : C.put, x > W * .7 ? 'right' : 'left');
    const call = Math.max(0, S - K), put = Math.max(0, K - S), pv = rs(Math.abs(v));
    const T = {
      lc: call > 0 ? `At ${num(S)}, the call is worth ${num(call)} points. Minus the 150 you paid, that's ${call - PR >= 0 ? '<span class="g">a profit of ' + pv + '</span>' : '<span class="r">still a loss of ' + pv + '</span>'} for one lot. ${call < PR ? 'You were right about the direction but the move didn\'t cover the premium.' : 'Above 25,150, every extra point adds ₹65, with no ceiling.'}` : `At ${num(S)}, the call expires worthless. You lose the whole premium, <span class="r">₹9,750</span>, and not a rupee more, however far the Nifty falls.`,
      lp: put > 0 ? `At ${num(S)}, the put is worth ${num(put)} points. After the 150 premium, that's ${put - PR >= 0 ? '<span class="g">a profit of ' + pv + '</span>' : '<span class="r">a loss of ' + pv + '</span>'}. A put is insurance: it pays out when prices fall.` : `At ${num(S)}, the put expires worthless and you lose the <span class="r">₹9,750</span> premium. Like an insurance policy you didn't claim on.`,
      sc: call > 0 ? `At ${num(S)}, the buyer exercises: you owe ${num(call)} points but collected 150. ${PR - call >= 0 ? '<span class="g">You keep ' + pv + '</span>.' : '<span class="r">You lose ' + pv + '</span>, and the loss keeps growing the higher the Nifty goes. There is no ceiling.'}` : `At ${num(S)}, the call expires worthless and you keep the full premium: <span class="g">+₹9,750</span>. That's the most a call seller can ever make.`,
      sp: put > 0 ? `At ${num(S)}, you owe the buyer ${num(put)} points but collected 150. ${PR - put >= 0 ? '<span class="g">You keep ' + pv + '</span>.' : '<span class="r">You lose ' + pv + '</span>. You\'re the insurance company, and disaster just struck.'}` : `At ${num(S)}, the put expires worthless. You keep the <span class="g">₹9,750</span> premium, the most you can make.`
    };
    rd.innerHTML = T[kind];
  };
  rg.addEventListener('input', o.draw);
  const fromX = e => { const r = o.cv.getBoundingClientRect(), X0 = o.sm ? 56 : 74, X1 = o.W - 16; rg.value = Math.round(clamp(24000 + (e.clientX - r.left - X0) / (X1 - X0) * 2000, 24000, 26000) / 10) * 10; o.draw(); };
  let down = false; o.cv.addEventListener('pointerdown', e => { down = true; fromX(e); }); addEventListener('pointermove', e => { if (down) fromX(e); }); addEventListener('pointerup', () => down = false);
  o.draw();
})();

/* ════ FIG 4: option chain ════ */
(() => {
  const tb = $('#chain tbody'), rs_ = $('#r-cs'), rd_ = $('#r-cd'), sp = $('#chain-split'), KS = []; for (let k = 24600; k <= 25400; k += 100) KS.push(k);
  let sel = { k: 25000, put: false }; const IV = .13;
  tb.innerHTML = KS.map(k => `<tr data-k="${k}"><td class="px" data-p="0"></td><td class="dl c"></td><td class="k">${num(k)}</td><td class="px" data-p="1"></td><td class="dl p"></td></tr>`).join('');
  $$('td.px', tb).forEach(td => td.addEventListener('click', () => { sel = { k: +td.parentNode.dataset.k, put: td.dataset.p === '1' }; draw(); }));
  function draw() {
    const S = +rs_.value, D = +rd_.value, T = D / 365; $('#o-cs').textContent = num(S); $('#o-cd').textContent = D === 0 ? 'expiry (0)' : D + (D === 1 ? ' day' : ' days');
    let atm = KS.reduce((a, k) => Math.abs(k - S) < Math.abs(a - S) ? k : a, KS[0]);
    $$('tr', tb).forEach(tr => { const k = +tr.dataset.k, cs = tr.children, cp = bs(S, k, T, IV, false), pp = bs(S, k, T, IV, true), gc = greeks(S, k, T, IV, false), gp = greeks(S, k, T, IV, true);
      cs[0].textContent = cp.toFixed(2); cs[1].textContent = gc.d.toFixed(2); cs[3].textContent = pp.toFixed(2); cs[4].textContent = gp.d.toFixed(2);
      cs[0].classList.toggle('itm', k < S); cs[1].classList.toggle('itm', k < S); cs[3].classList.toggle('itm', k > S); cs[4].classList.toggle('itm', k > S);
      tr.classList.toggle('atm', k === atm); cs[0].classList.toggle('sel', !sel.put && sel.k === k); cs[3].classList.toggle('sel', sel.put && sel.k === k); });
    const p = bs(S, sel.k, T, IV, sel.put), iv = Math.max(0, sel.put ? sel.k - S : S - sel.k), tv = Math.max(0, p - iv), tot = Math.max(p, .01);
    const nm = `${num(sel.k)} ${sel.put ? 'put' : 'call'}`, mon = iv > 0 ? 'in the money' : Math.abs(sel.k - S) < 50 ? 'at the money' : 'out of the money';
    sp.innerHTML = `<b>${nm} at ₹${p.toFixed(2)}</b> (${mon}): intrinsic value <b>₹${iv.toFixed(2)}</b> + time value <b>₹${tv.toFixed(2)}</b>.<div class="bar"><i class="iv" style="width:${iv / tot * 100}%"></i><i class="tv" style="width:${tv / tot * 100}%"></i></div><span class="lg"><i style="background:var(--amber)"></i>intrinsic: what it's worth if it expired right now &nbsp; <i style="background:var(--cyan)"></i>time value: what you pay for the chance of more${D === 0 ? ' (gone at expiry)' : ''}</span>`;
  }
  [rs_, rd_].forEach(i => i.addEventListener('input', draw)); draw();
})();

/* ════ FIG 5: pricing lab ════ */
(() => {
  const o = mk('bs', { mh: 300 }), rS = $('#r-bs'), rD = $('#r-bd'), rV = $('#r-bv'), gk = $('#greeks'), K = 25000, LOT = 65;
  o.draw = () => {
    const { c, W, H, sm } = o, S = +rS.value, D = +rD.value, v = +rV.value / 100, T = D / 365;
    $('#o-bs').textContent = num(S); $('#o-bd').textContent = D === 0 ? 'expiry' : D + ' days'; $('#o-bv').textContent = rV.value + '%';
    c.clearRect(0, 0, W, H); const X0 = sm ? 50 : 66, X1 = W - 16, Y0 = H - 40, Y1 = 16, sx = s => X0 + (s - 24000) / 2000 * (X1 - X0), mxY = 1320, sy = p => Y0 - p / mxY * (Y0 - Y1);
    grid(c, X0, X1, [0, 250, 500, 750, 1000, 1250], sy, p => "₹" + p);
    c.fillStyle = C.ax; c.font = fnt(500, 11, F.mono); c.textAlign = 'center'; for (let s = 24000; s <= 26000; s += sm ? 1000 : 500) xt(c, num(s), sx(s), X0, X1, Y0 + 17); c.font = fnt(500, 12); c.fillText('Nifty price', (X0 + X1) / 2, Y0 + 34);
    c.save(); c.setLineDash([6, 5]); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(sx(24000), sy(0)); c.lineTo(sx(K), sy(0)); c.lineTo(sx(26000), sy(1000)); c.stroke(); c.restore();
    c.strokeStyle = C.orange; c.lineWidth = 3.5; c.beginPath(); for (let i = 0; i <= 160; i++) { const s = 24000 + 2000 * i / 160, p = Math.min(mxY, bs(s, K, T, v, false)); i ? c.lineTo(sx(s), sy(p)) : c.moveTo(sx(s), sy(p)); } c.stroke();
    const p = bs(S, K, T, v, false), g = greeks(S, K, T, v, false), x = sx(S), y = sy(Math.min(mxY, p)), iv = Math.max(0, S - K);
    c.fillStyle = 'rgba(56,189,248,.35)'; c.fillRect(x - 3, y, 6, sy(iv) - y); c.fillStyle = 'rgba(255,176,32,.5)'; c.fillRect(x - 3, sy(iv), 6, sy(0) - sy(iv));
    c.fillStyle = C.orange; c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
    label(c, '₹' + p.toFixed(2), x + (x > W * .7 ? -12 : 12), y - 8, C.orange2, x > W * .7 ? 'right' : 'left');
    label(c, 'value at expiry', sx(25700), sy(700) + (sm ? 26 : 30), 'rgba(255,255,255,.75)', 'left');
    label(c, D > 0 ? `today, ${D} days left` : 'today = expiry', sx(24150), sy(Math.min(mxY, bs(24150, K, T, v, false))) - 16, C.orange2, 'left');
    gk.innerHTML = `<div><span>Price</span><b>₹${p.toFixed(2)}</b><small>${rs(p * LOT)} per lot</small></div><div><span>Delta</span><b>${g.d.toFixed(2)}</b><small>gains ≈ ₹${(g.d * 100).toFixed(0)} per 100-pt rise</small></div><div><span>Gamma</span><b>${(g.g * 100).toFixed(3)}</b><small>delta change per 100 pts</small></div><div><span>Theta</span><b>${g.th === 0 ? '0' : '−₹' + Math.abs(g.th).toFixed(1)}</b><small>lost per day, all else equal</small></div><div><span>Vega</span><b>₹${g.ve.toFixed(1)}</b><small>per 1-point rise in IV</small></div>`;
  };
  [rS, rD, rV].forEach(i => i.addEventListener('input', o.draw)); o.draw();
})();

/* ════ FIG 6: theta melt ════ */
(() => {
  const o = mk('theta', { mh: 300 }), rd = $('#th-read'), btn = $('#th-play'), OPTS = [{ k: 25000, n: 'At the money (25,000)', col: C.orange }, { k: 25300, n: 'Out of the money (25,300)', col: C.amber }, { k: 25700, n: 'Far out (25,700)', col: C.cyan }], IV = .14, S = 25000;
  OPTS.forEach(op => { op.v = []; for (let d = 0; d <= 120; d++) op.v.push(bs(S, op.k, (30 - d / 4) / 365, IV, false)); op.v0 = op.v[0]; });
  let cur = 0, busy = false;
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const X0 = sm ? 46 : 62, X1 = W - (sm ? 16 : 150), Y0 = H - 40, Y1 = 18, sx = i => X0 + i / 120 * (X1 - X0), sy = f => Y0 - f * (Y0 - Y1);
    grid(c, X0, X1, [0, .25, .5, .75, 1], sy, f => Math.round(f * 100) + '%');
    c.fillStyle = C.ax; c.font = fnt(500, 11, F.mono); c.textAlign = 'center'; [30, 20, 10, 5, 0].forEach(d => c.fillText(d === 0 ? 'expiry' : d + 'd', sx((30 - d) * 4), Y0 + 17)); c.font = fnt(500, 12); c.fillText('Days left (value as % of what you paid)', (X0 + X1) / 2, Y0 + 34);
    const ci = Math.round(cur * 120);
    OPTS.forEach((op, j) => { c.lineWidth = 2; c.strokeStyle = op.col; c.globalAlpha = .18; c.beginPath(); op.v.forEach((v, i) => { const y = sy(v / op.v0); i ? c.lineTo(sx(i), y) : c.moveTo(sx(i), y); }); c.stroke(); c.globalAlpha = 1; c.lineWidth = 3.5; c.beginPath(); for (let i = 0; i <= ci; i++) { const y = sy(op.v[i] / op.v0); i ? c.lineTo(sx(i), y) : c.moveTo(sx(i), y); } c.stroke();
      const y = sy(op.v[ci] / op.v0); c.fillStyle = op.col; c.beginPath(); c.arc(sx(ci), y, 5.5, 0, TAU); c.fill();
      if (!sm) { c.font = fnt(600, 12); c.textAlign = 'left'; c.fillStyle = op.col; c.fillText(op.n.split(' (')[0], X1 + 14, Y1 + 14 + j * 46); c.font = fnt(500, 12, F.mono); c.fillStyle = C.ink; c.fillText(`₹${op.v[ci].toFixed(1)} of ₹${op.v0.toFixed(0)}`, X1 + 14, Y1 + 31 + j * 46); } });
    if (sm) OPTS.forEach((op, j) => { c.font = fnt(600, 11); c.textAlign = 'right'; c.fillStyle = op.col; c.fillText(`${op.n.split(' (')[0]} ₹${op.v[ci].toFixed(0)}`, X1 - 2, Y1 + 12 + j * 16); });
    const dl = 30 - ci / 4, k5 = j => Math.round(OPTS[j].v[100] / OPTS[j].v0 * 100); rd.innerHTML = ci === 120 ? `<b>Expiry</b>: all three are worth nothing, because the Nifty never moved. Notice the shapes: five days before expiry the at-the-money call still had ${k5(0)}% of its price, but the far out-of-the-money call had only ${k5(2)}%.` : ci === 0 ? 'Thirty days out. Press play: the Nifty never moves.' : `<b>${dl === 0 ? 'Expiry' : (dl % 1 ? dl.toFixed(1) : dl) + ' days left'}</b>: the at-the-money call keeps ${Math.round(OPTS[0].v[ci] / OPTS[0].v0 * 100)}% of its price; the far out-of-the-money call keeps ${Math.round(OPTS[2].v[ci] / OPTS[2].v0 * 100)}%.`;
  };
  function play() { if (busy) return; busy = true; btn.disabled = true; tween(6500, t => { cur = t; o.draw(); }, () => { busy = false; btn.disabled = false; btn.textContent = '↺ Play again'; }); }
  btn.addEventListener('click', play); once(o.cv, play, .6); o.draw();
})();

/* ════ FIG 7: timeline ════ */
(() => {
  const EV = [
    ['2000', 'Nifty futures launch', 'On 12 June 2000 the NSE starts trading Nifty index futures, three days after the BSE launches Sensex futures. Volumes are tiny at first.', 'India finally has an exchange-traded, centrally cleared way to hedge and speculate.'],
    ['2001', 'Options arrive, badla ends', 'Index options start in June, stock options in July and stock futures in November. The old badla carry-forward system is scrapped.', 'The informal, scandal-prone market is replaced by a transparent, regulated one.'],
    ['2008', 'The crash test', 'The global financial crisis hits and the Nifty falls by more than half from its January peak to its October low.', 'The clearing system holds. Margins and daily mark-to-market do their job, and no default brings down the exchange.'],
    ['2010', 'Trading gets cheap', 'Zerodha launches flat ₹20 brokerage. Discount broking spreads, and account opening moves online.', 'The cost of a trade collapses, and with it the barrier to trading often.'],
    ['2016', 'Weekly options', 'NSE launches weekly options on Bank Nifty. A contract that used to last a month now lasts days.', 'Cheap, short-lived options become the most traded instruments in the country.'],
    ['2019', 'Nifty goes weekly', 'Weekly Nifty options arrive in February. More weekly contracts follow on both exchanges over the next four years.', 'By 2023 there is an index expiry on every weekday.'],
    ['2020', 'Pandemic boom', 'Millions of new traders open demat accounts during lockdown. SEBI also begins phasing in peak-margin rules, ending most intraday super-leverage.', 'Participation explodes just as the regulator starts to worry.'],
    ['2023', 'The first count', 'SEBI\'s first study finds 89% of individual F&O traders lost money in FY22, about ₹1.1 lakh each on average.', 'For the first time, the losses are measured, not guessed.', 1],
    ['2024', 'The crackdown begins', 'A September study shows 93% lost over three years. From November, contracts get bigger, each exchange keeps one weekly expiry, and expiry-day margins rise. STT goes up in October.', 'The regulator moves from warnings to rules.', 1],
    ['2025', 'Jane Street, and Tuesdays', 'Option buyers must pay premium up front. In July SEBI issues its Jane Street order. In September, Nifty expiry moves from Thursday to Tuesday.', 'The scale of the professionals\' profits becomes public.', 1],
    ['2026', 'Costlier, still losing', 'Nifty lot trimmed to 65 in January. STT on F&O raised again in April, when the retail algo rules also take full effect. In August, SEBI finds 87.7% of individuals lost money in FY26.', 'Fewer people trade, but those who do lose at almost the same rate.', 1]];
  const tl = $('#tl'), card = $('#tl-card'); EV.forEach((e, i) => { const b = document.createElement('button'); b.type = 'button'; b.style.left = (i / (EV.length - 1) * 100) + '%'; if (e[4]) b.classList.add('reg'); b.innerHTML = `<span>${e[0]}</span>`; b.setAttribute('aria-label', e[0] + ': ' + e[1]); b.addEventListener('click', () => show(i)); tl.appendChild(b); });
  function show(i) { $$('button', tl).forEach((b, j) => b.classList.toggle('on', j === i)); const e = EV[i]; card.innerHTML = `<h4><small>${e[0]}</small>${esc(e[1])}</h4><p>${esc(e[2])}<span class="why">Why it mattered: ${esc(e[3])}</span></p>`; }
  show(0);
})();

/* ════ FIG 8: a hundred traders ════ */
(() => {
  const box = $('#hundred'), rd = $('#hd-read'), D = [[89, 'In FY22, <b>89 of every 100</b> individual F&amp;O traders lost money, about ₹1.1 lakh each on average.'], [93, 'Over FY22 to FY24, <b>93 of every 100</b> lost money, about ₹2 lakh each. Only about <b>1 in 100</b> (outlined) made more than ₹1 lakh in total over the three years, after costs. Combined losses: ₹1.81 lakh crore.'], [91, 'In FY25, <b>91 of every 100</b> lost money. Combined net losses rose to over ₹1 lakh crore.'], [88, 'In FY26, after a year and a half of new rules, <b>88 of every 100</b> (87.7%) still lost money. Combined losses ₹91,685 crore; the average loss per losing trader rose to about ₹1.17 lakh.']];
  for (let i = 0; i < 100; i++) box.appendChild(document.createElement('i'));
  const sq = $$('i', box), order = sq.map((_, i) => i); const r = seeded(9); for (let i = 99; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  let timers = [];
  function show(k) { timers.forEach(clearTimeout); timers = []; const [nL, t] = D[k]; rd.innerHTML = t; order.forEach((idx, rank) => { const el = sq[idx]; const tm = setTimeout(() => { el.className = rank < nL ? 'l' : 'w'; if (k === 1 && rank === 99) el.classList.add('big'); }, RM ? 0 : rank * 12); timers.push(tm); }); }
  segs('hd-yr', v => show(+v));
  once(box, () => show(1), .3);
})();

/* ════ FIG 9: costs ════ */
(() => {
  const o = mk('costs', { mh: 250 }), rd = $('#cost-read'), I = ['tpd', 'lots', 'prem', 'days'].map(k => $('#r-' + k)), CAP = 200000, LOT = 65;
  o.draw = () => {
    const { c, W, H, sm } = o, [tpd, lots, P, days] = I.map(i => +i.value), u = lots * LOT, val = u * P;
    $('#o-tpd').textContent = tpd; $('#o-lots').textContent = lots + (lots > 1 ? ' lots' : ' lot') + ` (${u} units)`; $('#o-prem').textContent = '₹' + P; $('#o-days').textContent = days;
    const brk = 40, stt = .0015 * val, exch = .00035 * 2 * val, sebi = 2 * val * 1e-6, stamp = .00003 * val, gst = .18 * (brk + exch + sebi), spr = .4 * u;
    const per = [['Brokerage', brk, '#8a93a3'], ['STT', stt, C.put], ['Exchange + SEBI', exch + sebi, C.cyan], ['GST', gst, '#a78bfa'], ['Stamp', stamp, '#64748b'], ['Spread', spr, C.amber]], trip = per.reduce((a, b) => a + b[1], 0), N = tpd * days, yr = trip * N;
    c.clearRect(0, 0, W, H); const X0 = 16, X1 = W - 16, mx = Math.max(yr, CAP) * 1.08, sx = v => X0 + v / mx * (X1 - X0), by = sm ? 86 : 64, bh = sm ? 46 : 54;
    c.font = fnt(600, 12, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; if (sm) { c.fillText(`ONE ROUND TRIP: ₹${trip.toFixed(0)}`, X0, 20); c.fillText(`× ${num(N)} ROUND TRIPS A YEAR`, X0, 38); } else c.fillText(`COST OF ONE ROUND TRIP: ₹${trip.toFixed(0)}   ×   ${num(N)} ROUND TRIPS A YEAR`, X0, 26);
    let x = 0; per.forEach(([nm, v, col]) => { const w = sx(v * N) - X0; c.fillStyle = col; c.fillRect(X0 + x, by, Math.max(0, w - 1), bh); x += w; });
    const xc = sx(CAP); dashed(c, xc, by - 18, xc, by + bh + 12, '#fff', 2, [5, 4]); label(c, 'your capital: ₹2 lakh', xc + (xc > W * .7 ? -8 : 8), by - 22, '#fff', xc > W * .7 ? 'right' : 'left');
    label(c, rs(yr) + ' a year', Math.min(sx(yr), X1) - 4, by + bh + 26, yr > CAP ? C.put : C.amber, 'right');
    let lx = X0, ly = sm ? H - 52 : H - 34; c.font = fnt(500, 12); per.forEach(([nm, v, col]) => { const t = `${nm} ${kfmt(v * N)}`, w = c.measureText(t).width + 30; if (lx + w > X1) { lx = X0; ly += 20; } c.fillStyle = col; c.fillRect(lx, ly - 10, 12, 12); c.fillStyle = C.ink; c.textAlign = 'left'; c.fillText(t, lx + 17, ly); lx += w; });
    const pct = yr / CAP * 100, big = val > CAP;
    rd.innerHTML = `Each round trip costs about <b>₹${trip.toFixed(0)}</b>, ${(trip / val * 100).toFixed(1)}% of the money in the trade. At ${tpd} a day for ${days} days, that's <b>${rs(yr)} a year</b>, or <b>${pct.toFixed(0)}% of your capital</b>, before you've won or lost a rupee on direction. ${pct >= 100 ? '<span class="r">The toll is bigger than your entire account.</span>' : `You'd need to make ${pct.toFixed(0)}% a year just to break even.`}${big ? ` (Also: each trade needs ${rs(val)} of premium, more than your ₹2 lakh.)` : ''}`;
  };
  I.forEach(i => i.addEventListener('input', o.draw)); o.draw();
})();

/* ════ FIG 10: lottery tickets ════ */
(() => {
  const o = mk("lot", { mh: 360 }), rd = $('#lot-read'), STAKE = 5000, S = 25000, K = 25250, SR = .0075, SP = SR * 1.15, ATM_T = 1 / 365;
  const prem = bs(S, K, ATM_T, SP * Math.sqrt(365), false) + .2;
  function year(r) { const w = []; for (let i = 0; i < 52; i++) { const u = STAKE / prem, S1 = S * (1 + SR * tdist(r, 4)), pay = Math.max(0, S1 - K - .2) * u, cost = 40 + .0015 * pay; w.push(pay - STAKE - cost); } return w; }
  let mode = 'none', W1 = null, many = null, seed = 113, anim = 1;
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    if (mode === 'none') { c.fillStyle = C.ax; c.font = fnt(500, 15); c.textAlign = 'center'; c.fillText(`Each ticket: ₹5,000 of 25,250 calls at about ₹${prem.toFixed(1)} each, with one day left.`, W / 2, H / 2 - 8); c.fillText('Press "Run one year".', W / 2, H / 2 + 18); return; }
    if (mode === 'one') {
      const X0 = sm ? 50 : 70, X1 = W - 16, Y0 = H - 34, Y1 = 18, cum = []; let s = 0; W1.forEach(v => { s += v; cum.push(s); });
      const mid = Y1 + (Y0 - Y1) * .42, sx = i => X0 + (i + .5) / 52 * (X1 - X0), bw = (X1 - X0) / 52 * .7, shown = Math.ceil(anim * 52);
      const wmx = Math.max(20000, ...W1) * 1.08, swy = v => mid - 14 - (v + 5000) / (wmx + 5000) * (mid - 14 - Y1), wz = swy(0);
      c.font = fnt(600, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('EACH WEEK', X0, Y1 - 4);
      grid(c, X0, X1, [0, ...ticks(0, wmx, 2).filter(v => v > 0)], swy, kfmt);
      for (let i = 0; i < 52; i++) { const v = W1[i], on = i < shown; c.fillStyle = !on ? 'rgba(255,255,255,.05)' : v > 0 ? C.call : 'rgba(255,77,94,.8)'; const y0 = swy(Math.max(0, v)), y1 = swy(Math.min(0, v)); c.fillRect(sx(i) - bw / 2, on ? y0 : wz - 1, bw, on ? Math.max(2, y1 - y0) : 2); }
      const cmx = Math.max(60000, ...cum.map(Math.abs)) * 1.12, sy = v => (mid + 18 + Y0) / 2 - v / cmx * (Y0 - mid - 18) / 2;
      c.font = fnt(600, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('RUNNING TOTAL', X0, mid + 12);
      grid(c, X0, X1, ticks(-cmx, cmx, 3), sy, kfmt);
      c.strokeStyle = C.amber; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < shown; i++) i ? c.lineTo(sx(i), sy(cum[i])) : c.moveTo(sx(i), sy(cum[i])); c.stroke();
      c.fillStyle = C.ax; c.font = fnt(500, 11, F.mono); c.textAlign = 'center'; [1, 13, 26, 39, 52].forEach(wk => c.fillText('wk ' + wk, sx(wk - 1), Y0 + 18));
      if (shown) label(c, 'running total ' + (cum[shown - 1] >= 0 ? '+' : '') + kfmt(cum[shown - 1]), sx(shown - 1) + (shown > 30 ? -8 : 8), sy(cum[shown - 1]) - 12, C.amber, shown > 30 ? 'right' : 'left');
      if (anim === 1) { const hits = W1.filter(v => v > 0).length, best = Math.max(...W1); rd.innerHTML = `${hits} winning week${hits === 1 ? '' : 's'} out of 52${hits ? `, the best paying <b>${pm(best)}</b>` : ''}. Staked ${rs(52 * STAKE)} in total; year's result: <b class="${cum[51] >= 0 ? 'g' : 'r'}">${pm(cum[51])}</b>. ${cum[51] >= 0 ? 'A lucky year. Run it again, then try a thousand traders.' : 'Run it again, or run a thousand traders at once.'}`; }
    } else {
      const X0 = sm ? 34 : 50, X1 = W - 16, Y0 = H - 36, Y1 = 26, lo = -260000, hi = 400000, NB = sm ? 33 : 66, bs_ = (hi - lo) / NB, bins = new Array(NB).fill(0);
      many.forEach(v => bins[clamp(Math.floor((v - lo) / bs_), 0, NB - 1)]++); const mxb = Math.max(...bins), sx = v => X0 + (v - lo) / (hi - lo) * (X1 - X0), bw = (X1 - X0) / NB, shownB = anim;
      c.strokeStyle = C.grid; c.beginPath(); c.moveTo(X0, Y0); c.lineTo(X1, Y0); c.stroke();
      bins.forEach((b, i) => { const v0 = lo + i * bs_, h = b / mxb * (Y0 - Y1) * shownB; c.fillStyle = v0 + bs_ <= 0 ? 'rgba(255,77,94,.8)' : C.call; c.fillRect(X0 + i * bw + 1, Y0 - h, bw - 2, h); });
      const x0 = sx(0); dashed(c, x0, Y1 - 10, x0, Y0, '#fff', 1.5); c.fillStyle = C.ax; c.font = fnt(500, 11, F.mono); c.textAlign = 'center'; [-200000, 0, 200000, 400000].forEach(v => c.fillText(kfmt(v), sx(v), Y0 + 18));
      const mean = many.reduce((a, b) => a + b, 0) / many.length, sorted = [...many].sort((a, b) => a - b), med = sorted[500], losers = many.filter(v => v < 0).length;
      const xm = sx(clamp(mean, lo, hi)); c.fillStyle = C.amber; c.beginPath(); c.moveTo(xm, Y1 - 4); c.lineTo(xm - 6, Y1 - 14); c.lineTo(xm + 6, Y1 - 14); c.fill(); label(c, 'average ' + kfmt(mean), xm + 10, Y1 - 6, C.amber);
      c.font = fnt(500, 12); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('1,000 traders\' results for the year →', X0, 14);
      if (anim === 1) rd.innerHTML = `Of 1,000 traders, <b class="r">${losers / 10}% lost money</b> over the year. The median trader ended at <b>${pm(med)}</b>; the average at <b>${pm(mean)}</b>, on ${rs(52 * STAKE)} staked. The luckiest ${many.filter(v => v > 100000).length} made over ₹1 lakh. They're the ones you hear about.`;
    }
  };
  $('#lot-one').addEventListener('click', () => { mode = 'one'; W1 = year(seeded(seed += 17)); anim = 0; rd.innerHTML = '&nbsp;'; tween(1800, t => { anim = t; o.draw(); }); });
  $('#lot-k').addEventListener('click', () => { mode = 'many'; const r = seeded(seed += 31); many = []; for (let i = 0; i < 1000; i++) many.push(year(r).reduce((a, b) => a + b, 0)); anim = 0; rd.innerHTML = '&nbsp;'; tween(900, t => { anim = ease(t); o.draw(); }); });
  o.draw();
})();

/* ════ FIG 11: steamroller ════ */
(() => {
  const o = mk('steam', { mh: 320 }), rd = $('#st-read'), hedge = $('#st-hedge'), CAP = 1e6, LOT = 65, PERLOT = 125000, DEAD = 2e5, S = 25000, SR = .017, SP = SR * 1.15, T = 7 / 365, VOL = SP * Math.sqrt(365 / 7);
  const kc = S * 1.03, kp = S * .97, wc = S * 1.05, wp = S * .95;
  const credit = bs(S, kc, T, VOL, false) + bs(S, kp, T, VOL, true), wing = bs(S, wc, T, VOL, false) + bs(S, wp, T, VOL, true);
  function path(seed, crash) { const r = seeded(seed), m = []; for (let i = 0; i < 104; i++) m.push(SR * tdist(r, 4)); if (crash) { m[78] = -.09; m[79] = -.07; } return m; }
  function run(m, h) { const eq = [CAP], wk = [], lots = []; let e = CAP, dead = -1; for (let i = 0; i < m.length; i++) { const L = Math.max(1, Math.floor(e / PERLOT)), S1 = S * (1 + m[i]); let pnl = credit - Math.max(0, S1 - kc) - Math.max(0, kp - S1); if (h) pnl += -wing + Math.max(0, S1 - wc) + Math.max(0, wp - S1); const rup = pnl * LOT * L - 4 * 40 * (h ? 2 : 1); e += rup; wk.push(rup); lots.push(L); eq.push(e); if (e < DEAD) { dead = i + 1; break; } } return { eq, wk, lots, dead }; }
  let seed = 121, crash = true, M = path(seed, crash), R = run(M, false), anim = 1, busy = false;
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const X0 = sm ? 50 : 70, X1 = W - 16, Y0 = H - 36, Y1 = 18, sx = i => X0 + i / 104 * (X1 - X0);
    const mx = Math.max(2e6, ...R.eq) * 1.05, mn = Math.min(0, ...R.eq), sy = v => Y0 - (v - mn) / (mx - mn) * (Y0 - Y1);
    grid(c, X0, X1, ticks(mn, mx, 5), sy, kfmt);
    c.fillStyle = C.ax; c.font = fnt(500, 11, F.mono); c.textAlign = 'center'; (sm ? [0, 52, 104] : [0, 26, 52, 78, 104]).forEach(w => { c.textAlign = w === 104 ? 'right' : w === 0 ? 'left' : 'center'; c.fillText(w === 0 ? 'start' : 'wk ' + w, sx(w), Y0 + 18); });
    const ym = sy(DEAD); dashed(c, X0, ym, X1, ym, 'rgba(255,77,94,.6)', 1.2, [5, 4]); label(c, 'account almost gone', X0 + 6, ym - 8, C.put, 'left');
    dashed(c, X0, sy(CAP), X1, sy(CAP), 'rgba(255,255,255,.25)', 1, [2, 4]); label(c, 'start ₹10L', X0 + 6, sy(CAP) - 9, C.ax);
    const shown = Math.max(1, Math.round(anim * (R.eq.length - 1)));
    c.lineWidth = 2.5; for (let i = 1; i <= shown; i++) { c.strokeStyle = R.wk[i - 1] >= 0 ? C.call : C.put; c.beginPath(); c.moveTo(sx(i - 1), sy(R.eq[i - 1])); c.lineTo(sx(i), sy(R.eq[i])); c.stroke(); }
    const e = R.eq[shown]; c.fillStyle = '#fff'; c.beginPath(); c.arc(sx(shown), sy(e), 5, 0, TAU); c.fill();
    label(c, kfmt(e) + ' · ' + R.lots[Math.min(shown, R.lots.length) - 1] + ' lots', sx(shown) + (shown > 64 ? -10 : 10), sy(e) - 12, '#fff', shown > 64 ? 'right' : 'left');
    if (anim === 1) {
      const wins = R.wk.filter(v => v > 0).length, worst = Math.min(...R.wk), wi = R.wk.indexOf(worst), fin = R.eq[R.eq.length - 1], peak = Math.max(...R.eq);
      if (R.dead > 0) { const x = sx(R.dead), y = sy(R.eq[R.dead]); c.strokeStyle = C.put; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 8, y - 8); c.lineTo(x + 8, y + 8); c.moveTo(x + 8, y - 8); c.lineTo(x - 8, y + 8); c.stroke(); }
      const end = R.dead > 0 ? `<span class="r">Account wiped out in week ${R.dead}.</span>` : `Ended at <b class="${fin >= CAP ? 'g' : 'r'}">${rs(fin)}</b>${fin < peak * .6 ? `, <span class="r">${Math.round((1 - fin / peak) * 100)}% below the peak</span>` : ''}.`;
      const note = hedge.checked ? 'With protection, the worst week is capped and the account survives.' : crash ? 'The crash in weeks 79–80 is the kind of fortnight the Nifty went through in March 2020.' : 'This run has no forced crash, only the market\'s ordinary fat tails.';
      rd.innerHTML = `Premium: about <b>${rs(credit * LOT)}</b> per lot per week${hedge.checked ? `, minus <b>${rs(wing * LOT)}</b> for protection` : ''}. Winning weeks: <b>${wins} of ${R.wk.length}</b>. Peak: <b>${rs(peak)}</b>. Worst week: <b class="r">${pm(worst)}</b> (week ${wi + 1}, a ${(M[wi] * 100).toFixed(1).replace("-", "−")}% move). ${end} ${note}`;
    }
  };
  function play() { if (busy) return; busy = true; R = run(M, hedge.checked); anim = 0; rd.innerHTML = '&nbsp;'; tween(5200, t => { anim = t; o.draw(); }, () => { busy = false; o.draw(); }); }
  $('#st-play').addEventListener('click', play);
  $('#st-new').addEventListener('click', () => { seed += 7; crash = false; M = path(seed, false); play(); });
  hedge.addEventListener('change', () => { R = run(M, hedge.checked); anim = 1; o.draw(); });
  once(o.cv, play, .55); anim = 0; o.draw();
})();

/* ════ FIG 12: latency race ════ */
(() => {
  const o = mk('lat', { mh: 300 }), rd = $('#lat-read'), btn = $('#lat-go');
  const PH = [['Phone', 0], ['Mobile network', 30000], ['Broker servers', 55000], ['Risk checks', 70000], ['Exchange', 80000]], AL = [['Algo server', 0], ['10 m of fibre', 4], ['Exchange', 10]];
  let t = -1, busy = false;
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const X0 = sm ? 18 : 40, X1 = W - (sm ? 18 : 40), yA = H * .28, yB = H * .68;
    const lane = (y, stops, tot, col, nm, tt) => {
      c.strokeStyle = C.tline || '#2c3240'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(X0, y); c.lineTo(X1, y); c.stroke();
      c.font = fnt(700, 13); c.fillStyle = col; c.textAlign = 'left'; c.fillText(nm, X0, y - 30);
      stops.forEach(([s, at], i) => { const x = X0 + at / tot * (X1 - X0); c.fillStyle = '#2c3240'; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); if (!sm || i === 0 || i === stops.length - 1) { c.font = fnt(500, 11, F.mono); c.fillStyle = C.ax; c.textAlign = i === 0 ? 'left' : i === stops.length - 1 ? 'right' : 'center'; c.fillText(s, i === 0 ? x - 6 : i === stops.length - 1 ? x + 6 : x, y + 26); } });
      const f = clamp(tt / tot, 0, 1), x = X0 + f * (X1 - X0); c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.moveTo(X0, y); c.lineTo(x, y); c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(x, y, 8, 0, TAU); c.fill();
      c.lineCap = 'butt'; return f;
    };
    const tt = Math.max(0, t), fa = lane(yA, AL, 10, C.cyan, 'Co-located algorithm', tt), fp = lane(yB, PH, 80000, C.amber, 'You, on a phone app', tt);
    const fmt = v => v < 1000 ? v.toFixed(v < 10 ? 1 : 0) + ' µs' : (v / 1000).toFixed(v < 10000 ? 1 : 0) + ' ms';
    c.font = fnt(600, 14, F.mono); c.fillStyle = '#fff'; c.textAlign = 'right'; c.fillText('elapsed ' + fmt(tt), X1, 22);
    if (fa >= 1) label(c, 'FILLED at ₹120 · price now ₹128', X1, yA - 30, C.cyan, 'right');
    if (fp >= 1) label(c, 'FILLED at ₹128', X1, yB - 30, C.amber, 'right');
  };
  function go() { if (busy) return; busy = true; btn.disabled = true; rd.innerHTML = 'Both orders leave at the same instant…';
    tween(2600, k => { t = k * 12; o.draw(); }, () => { rd.innerHTML = 'The algorithm has already traded, after about <b>10 microseconds</b>. Your order has barely left your phone. Now fast-forwarding…';
      setTimeout(() => tween(3800, k => { t = 12 + k * (80000 - 12); o.draw(); }, () => { busy = false; btn.disabled = false; btn.textContent = '↺ Race again'; rd.innerHTML = 'Your order arrives after about <b>80 milliseconds</b>, roughly <b>8,000 times</b> later. By then the algorithm has bought the cheap offers at ₹120 and the best price left is ₹128. You never had a chance to trade at the price you saw on your screen.'; }), RM ? 0 : 900); }); }
  btn.addEventListener('click', go); o.draw();
})();

/* ════ FIG 13: strategy shelf ════ */
(() => {
  const o = mk('sb', { mh: 320 }), pan = $('#sb-panel'), sg = $('#sb-kind'), S0 = 25000, T = 30 / 365, IV = .14, LOT = 65;
  const ST = [
    ['Covered call', [['u', 0, 1], ['c', 25500, -1]], 'You own the Nifty (say, through an index fund) and sell a 25,500 call. You earn the premium, but give up gains above 25,500. Losses below are almost the same as just owning it.'],
    ['Protective put', [['u', 0, 1], ['p', 24500, 1]], 'You own the Nifty and buy a 24,500 put as insurance. Below 24,500 your losses stop. The cost is the premium, paid whether or not disaster comes.'],
    ['Bull call spread', [['c', 25000, 1], ['c', 25500, -1]], 'Buy the 25,000 call, sell the 25,500 call. Cheaper than a call alone, with both profit and loss capped. A defined-risk bet on a moderate rise.'],
    ['Bear put spread', [['p', 25000, 1], ['p', 24500, -1]], 'Buy the 25,000 put, sell the 24,500 put. A cheaper, capped bet on a moderate fall.'],
    ['Long straddle', [['c', 25000, 1], ['p', 25000, 1]], 'Buy both the 25,000 call and put. You profit from a big move in either direction, but if the market sits still, theta eats you from both sides.'],
    ['Short strangle', [['c', 25800, -1], ['p', 24200, -1]], 'Sell a call and a put well away from the market. You win if the market stays in the range. Outside it, losses are unlimited: Chapter 9\'s steamroller.'],
    ['Iron condor', [['c', 25500, -1], ['c', 26000, 1], ['p', 24500, -1], ['p', 24000, 1]], 'A short strangle with protection bought further out. Smaller income than the strangle, but the worst case is known before you trade.']];
  ST.forEach(s => s[1].forEach(l => l.push(l[0] === 'u' ? 0 : bs(S0, l[1], T, IV, l[0] === 'p'))));
  let k = 0, hov = null; sg.innerHTML = ST.map((s, i) => `<button type="button" data-v="${i}"${i ? '' : ' class="on"'}>${s[0]}</button>`).join(''); segs('sb-kind', v => { k = +v; o.draw(); });
  const val = (legs, S, t) => legs.reduce((a, [ty, K, q, p0]) => a + q * ((ty === 'u' ? S - S0 : t > 0 ? bs(S, K, t, IV, ty === 'p') : Math.max(0, ty === 'c' ? S - K : K - S)) - (ty === 'u' ? 0 : p0)), 0) * LOT;
  o.draw = () => {
    const { c, W, H, sm } = o, [nm, legs, desc] = ST[k]; c.clearRect(0, 0, W, H);
    const lo = 23000, hi = 27000, X0 = sm ? 56 : 74, X1 = W - 16, Y0 = H - 40, Y1 = 16, sx = s => X0 + (s - lo) / (hi - lo) * (X1 - X0);
    const N = 240, E = [], D = []; for (let i = 0; i <= N; i++) { const s = lo + (hi - lo) * i / N; E.push(val(legs, s, 0)); D.push(val(legs, s, T)); }
    const ext = Math.max(40000, ...E.map(Math.abs), ...D.map(Math.abs)) * 1.08, sy = v => Y0 - (v + ext) / (2 * ext) * (Y0 - Y1);
    grid(c, X0, X1, ticks(-ext, ext, 4), sy, kfmt);
    c.fillStyle = C.ax; c.font = fnt(500, 11, F.mono); c.textAlign = 'center'; for (let s = lo; s <= hi; s += sm ? 2000 : 1000) xt(c, num(s), sx(s), X0, X1, Y0 + 17); c.font = fnt(500, 12); c.fillText('Nifty on expiry day', (X0 + X1) / 2, Y0 + 34);
    const z = sy(0); ['g', 'r'].forEach(w => { c.save(); c.beginPath(); w === 'g' ? c.rect(X0, Y1, X1 - X0, z - Y1) : c.rect(X0, z, X1 - X0, Y0 - z); c.clip(); c.beginPath(); c.moveTo(sx(lo), z); E.forEach((v, i) => c.lineTo(sx(lo + (hi - lo) * i / N), sy(v))); c.lineTo(sx(hi), z); c.closePath(); c.fillStyle = w === 'g' ? 'rgba(43,213,118,.17)' : 'rgba(255,77,94,.17)'; c.fill(); c.restore(); });
    c.save(); c.setLineDash([5, 5]); c.strokeStyle = 'rgba(56,189,248,.8)'; c.lineWidth = 2; c.beginPath(); D.forEach((v, i) => { const x = sx(lo + (hi - lo) * i / N); i ? c.lineTo(x, sy(v)) : c.moveTo(x, sy(v)); }); c.stroke(); c.restore();
    c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); E.forEach((v, i) => { const x = sx(lo + (hi - lo) * i / N); i ? c.lineTo(x, sy(v)) : c.moveTo(x, sy(v)); }); c.stroke();
    legs.forEach(([ty, K]) => { if (ty === 'u') return; const x = sx(K); c.fillStyle = 'rgba(255,90,31,.7)'; c.fillRect(x - 1, Y0 - 6, 2, 6); });
    dashed(c, sx(S0), Y1, sx(S0), Y0, 'rgba(255,255,255,.18)', 1, [2, 4]);
    label(c, 'at expiry', X0 + 8, Y1 + 12, '#fff'); label(c, 'today (30 days left)', X0 + 8, Y1 + 34, C.cyan);
    if (hov !== null) { const s = lo + (hi - lo) * hov, v = val(legs, s, 0), x = sx(s); dashed(c, x, Y1, x, Y0, 'rgba(255,255,255,.4)', 1, [2, 3]); c.fillStyle = v >= 0 ? C.call : C.put; c.beginPath(); c.arc(x, sy(v), 6, 0, TAU); c.fill(); label(c, `${num(s)}: ${v >= 0 ? '+' : ''}${kfmt(v)}`, x + (x > W * .65 ? -10 : 10), sy(v) - 10, v >= 0 ? C.call : C.put, x > W * .65 ? 'right' : 'left'); }
    const mxP = Math.max(...E), mnP = Math.min(...E), slopeHi = val(legs, 60000, 0) - val(legs, 59000, 0), atZero = val(legs, 1, 0);
    const maxP = slopeHi > 1 ? 'Unlimited' : kfmt(Math.max(mxP, atZero)), maxL = slopeHi < -1 ? 'Unlimited' : kfmt(Math.min(mnP, atZero));
    const bes = []; for (let i = 1; i <= N; i++) if (E[i - 1] < 0 !== E[i] < 0) { const s0 = lo + (hi - lo) * (i - 1) / N, s1 = lo + (hi - lo) * i / N, f = E[i - 1] / (E[i - 1] - E[i]); bes.push(Math.round(lerp(s0, s1, f) / 5) * 5); }
    const net = legs.reduce((a, [ty, K, q, p0]) => a - q * p0, 0) * LOT;
    pan.innerHTML = `<div><span>Max profit</span><b class="g">${maxP}</b></div><div><span>Max loss</span><b class="r">${maxL}</b></div><div><span>Breakeven${bes.length > 1 ? 's' : ''}</span><b>${bes.length ? bes.map(num).join(' / ') : '—'}</b></div><div><span>${net >= 0 ? 'Premium received' : 'Premium paid'}</span><b>${rs(Math.abs(net))}</b></div><p><b>${nm}.</b> ${desc}</p>`;
  };
  const hv = e => { const r = o.cv.getBoundingClientRect(), X0 = o.sm ? 56 : 74, X1 = o.W - 16; hov = clamp((e.clientX - r.left - X0) / (X1 - X0), 0, 1); o.draw(); };
  o.cv.addEventListener('pointermove', hv); o.cv.addEventListener('pointerdown', hv); o.cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { hov = null; o.draw(); } });
  o.draw();
})();

/* ════ FIG 14: risk of ruin ════ */
(() => {
  const o = mk('ruin', { mh: 320 }), rd = $('#ruin-read'), rW = $('#r-wr'), rR = $('#r-rr'), rK = $('#r-risk'); let seed = 5;
  o.draw = () => {
    const { c, W, H, sm } = o, wr = +rW.value / 100, rr = +rR.value, f = +rK.value / 100; $('#o-wr').textContent = rW.value + '%'; $('#o-rr').textContent = rr.toFixed(1) + '×'; $('#o-risk').textContent = rK.value + '%';
    const r = seeded(seed), runs = []; for (let k = 0; k < 20; k++) { let e = 1, dead = -1; const p = [1]; for (let i = 0; i < 200; i++) { if (dead < 0) { e *= r() < wr ? 1 + f * rr : 1 - f; if (e < .5) dead = i + 1; } else r(); p.push(dead < 0 ? e : NaN); } runs.push({ p, dead, end: e }); }
    c.clearRect(0, 0, W, H); const X0 = sm ? 50 : 66, X1 = W - 16, Y0 = H - 34, Y1 = 16, lmin = Math.log(.3), lmax = Math.log(Math.min(60, Math.max(4, ...runs.map(x => x.dead < 0 ? x.end : 0)) * 1.2)), sy = v => Y0 - (Math.log(v) - lmin) / (lmax - lmin) * (Y0 - Y1), sx = i => X0 + i / 200 * (X1 - X0);
    const tv = [.5, 1, 2, 5, 10, 20, 50].filter(v => Math.log(v) <= lmax); grid(c, X0, X1, tv, sy, v => '₹' + (v >= 1 ? v + 'L' : (v * 100).toFixed(0) + 'k'));
    dashed(c, X0, sy(.5), X1, sy(.5), 'rgba(255,77,94,.7)', 1.2, [5, 4]); label(c, 'ruined: lost half', X1 - 4, sy(.5) + 18, C.put, 'right');
    c.fillStyle = C.ax; c.font = fnt(500, 11, F.mono); c.textAlign = 'center'; [0, 50, 100, 150, 200].forEach(i => { c.textAlign = i === 200 ? 'right' : i === 0 ? 'left' : 'center'; c.fillText(i === 0 ? 'start' : 'trade ' + i, sx(i), Y0 + 18); });
    runs.forEach(({ p, dead }) => { c.strokeStyle = dead > 0 ? 'rgba(255,77,94,.8)' : 'rgba(43,213,118,.75)'; c.lineWidth = 1.6; c.beginPath(); let st = false; p.forEach((v, i) => { if (isNaN(v)) return; const y = sy(Math.max(.3, v)); st ? c.lineTo(sx(i), y) : (c.moveTo(sx(i), y), st = true); }); if (dead > 0) c.lineTo(sx(dead), sy(.5)); c.stroke(); if (dead > 0) { c.fillStyle = C.put; c.beginPath(); c.arc(sx(dead), sy(.5), 3.5, 0, TAU); c.fill(); } });
    const ex = wr * rr - (1 - wr), ruined = runs.filter(x => x.dead > 0).length, alive = runs.filter(x => x.dead < 0).map(x => x.end).sort((a, b) => a - b), med = alive.length ? alive[Math.floor(alive.length / 2)] : 0;
    rd.innerHTML = `Expectancy: <b class="${ex > 0 ? 'g' : 'r'}">${ex >= 0 ? '+' : ''}${ex.toFixed(2)}R</b> per trade (R = the amount risked). ${ex > 0 ? 'A real edge.' : 'No edge: this strategy loses on average.'} <b class="${ruined ? 'r' : 'g'}">${ruined} of 20</b> traders were ruined.${alive.length ? ` The typical survivor ended with <b>${rs(med * 1e5)}</b>.` : ''} ${ex > 0 && ruined > 4 ? 'Same edge, too big a bet: luck alone destroyed them.' : ex <= 0 ? 'No bet size can fix a negative expectancy; smaller bets only slow the decline.' : ''}`;
  };
  [rW, rR, rK].forEach(i => i.addEventListener('input', o.draw)); $('#ruin-new').addEventListener('click', () => { seed += 13; o.draw(); }); o.draw();
})();

/* ════ FIG 15: overfitting ════ */
(() => {
  const o = mk('ovf', { mh: 340 }), rd = $('#ovf-read'), N = 1000, HALF = 500; let seed = 164, P, strat, best, anim = 0, busy = false;
  function market() { const r = seeded(seed); P = [100]; for (let i = 1; i < N; i++) P.push(P[i - 1] * (1 + .011 * gauss(r))); const cs = [0]; P.forEach((p, i) => cs.push(cs[i] + p)); const ma = (i, n) => i < n - 1 ? NaN : (cs[i + 1] - cs[i + 1 - n]) / n; const r2 = seeded(seed * 7 + 3); strat = [];
    for (let s = 0; s < 300; s++) { const fa = 2 + Math.floor(r2() * 38), sl = fa + 5 + Math.floor(r2() * 150), eq = [1]; let e = 1; for (let i = 1; i < N; i++) { const f = ma(i - 1, fa), l = ma(i - 1, sl), pos = isNaN(l) ? 0 : f > l ? 1 : -1, ret = P[i] / P[i - 1] - 1; e *= 1 + pos * ret; eq.push(e); } strat.push({ fa, sl, eq }); }
    best = strat.reduce((a, b) => b.eq[HALF] > a.eq[HALF] ? b : a, strat[0]); anim = 0; }
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const X0 = sm ? 44 : 60, X1 = W - 16, Ym = H * .3, sx = i => X0 + i / (N - 1) * (X1 - X0);
    const pmn = Math.min(...P), pmx = Math.max(...P), syp = v => Ym - 8 - (v - pmn) / (pmx - pmn) * (Ym - 30);
    c.font = fnt(600, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('RANDOM PRICE (a coin flip each day)', X0, 14);
    c.strokeStyle = 'rgba(231,234,240,.7)'; c.lineWidth = 1.3; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(sx(i), syp(p)) : c.moveTo(sx(i), syp(p))); c.stroke();
    const Y0 = H - 34, Y1 = Ym + 26; let mn = .5, mx = 2; strat.forEach(s => s.eq.forEach(v => { if (v > mx) mx = v; if (v < mn) mn = v; })); mx = Math.min(mx, 6); mn = Math.max(mn, .2);
    const sy = v => Y0 - (Math.log(clamp(v, mn, mx)) - Math.log(mn)) / (Math.log(mx) - Math.log(mn)) * (Y0 - Y1);
    grid(c, X0, X1, [.25, .5, 1, 2, 4].filter(v => v >= mn && v <= mx), sy, v => (v >= 1 ? '+' : '−') + Math.abs(Math.round((v - 1) * 100)) + '%');
    c.fillStyle = 'rgba(255,255,255,.03)'; c.fillRect(sx(HALF), Y1, X1 - sx(HALF), Y0 - Y1); dashed(c, sx(HALF), Ym, sx(HALF), Y0, 'rgba(255,255,255,.4)', 1.2, [5, 4]);
    c.font = fnt(600, 12); c.fillStyle = C.ax; c.textAlign = 'center'; c.fillText('TESTED HERE (years 1–2)', (X0 + sx(HALF)) / 2, Y0 + 20); c.fillText('NEVER SEEN (years 3–4)', (sx(HALF) + X1) / 2, Y0 + 20);
    const nS = Math.round(clamp(anim / .7, 0, 1) * 300); c.lineWidth = 1; for (let s = 0; s < nS; s++) { c.strokeStyle = 'rgba(138,147,163,.13)'; c.beginPath(); for (let i = 0; i <= HALF; i += 4) { const y = sy(strat[s].eq[i]); i ? c.lineTo(sx(i), y) : c.moveTo(sx(i), y); } c.stroke(); }
    if (anim >= .7) { c.strokeStyle = C.orange; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= HALF; i += 2) { const y = sy(best.eq[i]); i ? c.lineTo(sx(i), y) : c.moveTo(sx(i), y); } c.stroke(); label(c, `best of 300: ${pct(best.eq[HALF])}`, sx(HALF) - 8, sy(best.eq[HALF]) - 12, C.orange2, 'right'); }
    if (anim > .78) { const end = Math.round(HALF + (N - 1 - HALF) * clamp((anim - .78) / .22, 0, 1)); c.strokeStyle = C.cyan; c.lineWidth = 3; c.beginPath(); for (let i = HALF; i <= end; i += 2) { const y = sy(best.eq[i]); i > HALF ? c.lineTo(sx(i), y) : c.moveTo(sx(i), y); } c.stroke(); if (anim === 1) label(c, `then: ${pct(best.eq[N - 1] / best.eq[HALF])}`, sx(N - 1) - 4, sy(best.eq[N - 1]) + (best.eq[N - 1] > best.eq[HALF] ? -12 : 22), C.cyan, 'right'); }
    if (anim === 0) { c.fillStyle = C.ax; c.font = fnt(500, 14); c.textAlign = 'center'; c.fillText('Press "Search 300 strategies".', (X0 + X1) / 2, (Y0 + Y1) / 2); }
  };
  const pct = v => (v >= 1 ? '+' : '−') + Math.abs((v - 1) * 100).toFixed(0) + '%';
  function go() { if (busy) return; busy = true; rd.innerHTML = '&nbsp;'; tween(4200, t => { anim = t; o.draw(); }, () => { busy = false; anim = 1; o.draw(); const oos = best.eq[N - 1] / best.eq[HALF]; rd.innerHTML = `The winning strategy (a ${best.fa}-day average crossing a ${best.sl}-day average) made <b>${pct(best.eq[HALF])}</b> in the test period. On the two years it had never seen: <b class="${oos >= 1 ? 'g' : 'r'}">${pct(oos)}</b>. ${oos >= 1.15 ? 'Lucky this time, but on random data that\'s pure chance, as another market will show.' : 'Its "edge" was just a pattern in the noise.'} Every one of these strategies was trading a coin flip.`; }); }
  $('#ovf-go').addEventListener('click', go); $('#ovf-new').addEventListener('click', () => { seed += 11; market(); o.draw(); rd.innerHTML = 'A new random market. Search again.'; });
  market(); o.draw();
})();

/* ════ quiz ════ */
(() => {
  const Q = [
    ['What does a derivative do to the total amount of money in the world?', ['Creates it from leverage', 'Nothing: it moves money and risk from one side to the other', 'Destroys it through taxes', 'Doubles it at expiry'], 1, 'Every rupee one side gains, the other loses. That\'s why "who is on the other side?" is the key question.'],
    ['You buy a Nifty 25,000 call for ₹150. Where is your breakeven at expiry?', ['25,000', '24,850', '25,150', '25,300'], 2, 'Strike plus premium: the Nifty has to rise past 25,150 before you make a rupee.'],
    ['Who can lose far more than the premium?', ['The option buyer', 'The option seller', 'Both equally', 'Neither'], 1, 'Buyers can only lose what they paid. Sellers take on the obligation, and their losses can be very large.'],
    ['With the Nifty unchanged, which option loses the biggest share of its value as expiry nears?', ['A deep in-the-money call', 'An at-the-money call', 'A far out-of-the-money call', 'They all lose the same share'], 2, 'Far OTM options are pure time value, and time value melts to zero.'],
    ['What does "mark-to-market" mean for a futures position?', ['You can only sell at expiry', 'Profits and losses are settled in cash every day', 'The broker sets the price', 'Your margin never changes'], 1, 'Every evening, losers pay winners. A big move can trigger a margin call long before expiry.'],
    ['According to SEBI, what share of individual F&O traders lost money over FY22–FY24?', ['About half', 'About 70%', 'About 93%', 'About 99%'], 2, '93% lost, about ₹2 lakh each on average. In FY26, 87.7% lost money.'],
    ['A strategy wins 90% of the time. What else do you need to know?', ['Nothing, it\'s great', 'The size of the losses compared with the wins', 'Whether it uses options', 'The time of day'], 1, 'Expectancy depends on win size × win rate minus loss size × loss rate. Short strangles win often and can still blow up.'],
    ['Why do strategies that look brilliant in backtests often fail with real money?', ['Exchanges change prices', 'Overfitting: they found patterns in noise', 'Computers are slower live', 'Taxes'], 1, 'Test enough variations and one will look great by chance. Always test on data the strategy has never seen.']];
  const box = $('#quiz'); let i = 0, score = 0;
  function render() {
    if (i >= Q.length) { box.innerHTML = `<p class="qz-q">You scored ${score} of ${Q.length}.</p><p class="qz-why">${score >= 7 ? 'You know who\'s on the other side of the trade. Use it wisely.' : score >= 4 ? 'A solid start. The chapters on options and on who wins are worth a second read.' : 'Worth another pass through Parts One and Three before you go anywhere near an option chain.'}</p><button class="qz-next" type="button">Try again</button>`; $('.qz-next', box).onclick = () => { i = 0; score = 0; render(); }; return; }
    const [q, opts, a, why] = Q[i];
    box.innerHTML = `<div class="qz-top"><span>Question ${i + 1} of ${Q.length}</span><span>Score ${score}</span></div><p class="qz-q">${esc(q)}</p><div class="qz-opts">${opts.map((t, j) => `<button type="button" data-j="${j}">${esc(t)}</button>`).join('')}</div><div class="qz-res"></div>`;
    $$('.qz-opts button', box).forEach(b => b.onclick = () => { const j = +b.dataset.j; $$('.qz-opts button', box).forEach((x, k) => { x.disabled = true; if (k === a) x.classList.add('right'); else if (k === j) x.classList.add('wrong'); }); if (j === a) score++; $('.qz-res', box).innerHTML = `<p class="qz-why">${j === a ? 'Right. ' : 'Not quite. '}${esc(why)}</p><button class="qz-next" type="button">${i + 1 < Q.length ? 'Next question' : 'See your score'}</button>`; $('.qz-next', box).onclick = () => { i++; render(); }; });
  }
  render();
})();
})();
