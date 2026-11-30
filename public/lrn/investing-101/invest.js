/* lrn · No.25 · The Patient Rupee */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const rs = v => { const a = Math.abs(v), s = v < 0 ? '−' : ''; if (a >= 1e7) return s + '₹' + (a / 1e7).toFixed(a >= 1e9 ? 0 : 2) + ' crore'; if (a >= 1e5) return s + '₹' + (a / 1e5).toFixed(a >= 1e6 ? 1 : 2).replace(/\.0+$/, '') + ' lakh'; return s + '₹' + Math.round(a).toLocaleString('en-IN'); };
const rsShort = v => { const a = Math.abs(v); if (a >= 1e7) return '₹' + (a / 1e7).toFixed(a >= 1e8 ? 0 : 1) + 'cr'; if (a >= 1e5) return '₹' + (a / 1e5).toFixed(a >= 1e6 ? 0 : 1) + 'L'; if (a >= 1e3) return '₹' + (a / 1e3).toFixed(0) + 'k'; return '₹' + Math.round(a); };
function seeded(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function gauss(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); }
function mk(id) {
  const cv = document.getElementById(id); const W = +cv.getAttribute('width'), H = +cv.getAttribute('height');
  const dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); return { cv, c, W, H };
}
const F = { ui: '"Plus Jakarta Sans", sans-serif', mono: '"Roboto Mono", monospace', disp: '"DM Serif Display", serif' };
const C = { ink: '#1d2433', ink2: '#475066', mute: '#858b98', rule: '#ddd3c0', green: '#2f8f5b', gold: '#e8a33d', gold2: '#f4c26b', red: '#c8453a', blue: '#2e6bb0', tick: '#3ddc97', paper: '#efe8da' };
const loops = []; const vio = new IntersectionObserver(es => es.forEach(e => { const o = e.target._loop; if (o) o.vis = e.isIntersecting; }), { rootMargin: '100px 0px' });
function loop(el, fn) { const o = { fn, vis: false }; el._loop = o; loops.push(o); vio.observe(el); }
let lastT = performance.now(); (function fr(now) { const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; loops.forEach(o => o.vis && o.fn(now / 1000, dt)); requestAnimationFrame(fr); })(lastT);
function once(el, fn, th = .4) { new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th }).observe(el); }
function axes(c, X0, X1, Y0, Y1, yTicks, sy, fmt, dark) { c.font = `500 11px ${F.mono}`; c.textAlign = 'right'; yTicks.forEach(v => { const y = sy(v); c.strokeStyle = dark ? 'rgba(255,255,255,.07)' : '#efe8da'; c.lineWidth = 1; c.beginPath(); c.moveTo(X0, y); c.lineTo(X1, y); c.stroke(); c.fillStyle = dark ? '#7f95a7' : C.mute; c.fillText(fmt(v), X0 - 8, y + 4); }); }

/* ════ chrome ════ */
const mast = $('#mast'), hero = $('#hero'), prog = $('#progress');
const tocItems = $$('section[data-ch], .part'), toc = $('#toc'), tocBtn = $('#toc-btn'); let n = 0;
toc.innerHTML = tocItems.map(s => s.classList.contains('part') ? `<a href="#${s.id}" class="tpart">${esc($('span', s).textContent)} · ${esc($('h2', s).textContent)}</a>` : `<a href="#${s.id}"><small>${s.id === 'ch-open' ? '00' : s.id === 'ch-end' ? '—' : String(++n).padStart(2, '0')}</small>${esc(s.dataset.ch)}</a>`).join('');
const tocLinks = $$('a', toc); const closeToc = () => { toc.hidden = true; tocBtn.setAttribute('aria-expanded', 'false'); };
tocBtn.addEventListener('click', () => { const o = toc.hidden; toc.hidden = !o; tocBtn.setAttribute('aria-expanded', String(o)); });
tocLinks.forEach(a => a.addEventListener('click', closeToc));
document.addEventListener('click', e => { if (!toc.hidden && !toc.contains(e.target) && !tocBtn.contains(e.target)) closeToc(); });
$('#ticker').innerHTML = '<span>' + [['SENSEX 1979', '100'], ['SENSEX JAN 2026', '85,762 <i>▲ ~15%/yr</i>'], ['GOLD 1979', '₹937/10g'], ['GOLD END-2025', '≈₹1.3 lakh <i>▲</i>'], ['SIP INFLOWS SEP 2026', '₹32,490 cr'], ['LARGE-CAP FUNDS LOSING TO INDEX (10 YRS)', '≈3 in 4'], ['RULE OF 72', '72 ÷ rate = years to double'], ['BUFFETT BET', 'index 7.1% vs hedge funds 2.2%']].map(([a, b]) => `${a} <b>${b}</b>`).join('<em>·</em>') + '</span>';
let lastY = 0;
function onScroll() { const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight; prog.style.width = (h > 0 ? y / h * 100 : 0) + '%'; mast.classList.toggle('solid', y > hh - 80); if (y > hh && y > lastY + 4) mast.classList.add('hide'); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y; const mid = innerHeight * .45; let ci = -1; tocItems.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) ci = i; }); tocLinks.forEach((a, i) => a.classList.toggle('cur', i === ci)); }
addEventListener('scroll', onScroll, { passive: true });
$$('.prose > p, .prose > h3, .photo, .pcard, .fig, .menu > div, .order li, .gallery-2').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .04 });
$$('.rv').forEach(el => io.observe(el));
const lb = $('#lightbox');
$$('.zoomable img').forEach(img => img.addEventListener('click', () => { $('img', lb).src = img.src; $('p', lb).textContent = (img.closest('figure').querySelector('figcaption')?.textContent || '').replace('Tap to enlarge', '').trim(); lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true);
addEventListener('keydown', e => { if (e.key === 'Escape') { lb.hidden = true; closeToc(); } });

const fv = (lump, sip, years, R) => { const m = Math.pow(1 + R, 1 / 12) - 1; let v = lump; for (let i = 0; i < years * 12; i++) v = v * (1 + m) + sip; return v; };

/* ════ hero: coin stacks ════ */
(() => {
  const cv = $('#coins'), c = cv.getContext('2d'), cap = $('#hero-cap'); let W, H, dpr;
  function size() { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); addEventListener('resize', size);
  const Y = 40, vals = Array.from({ length: Y }, (_, i) => fv(0, 5000, i + 1, .10)), max = vals[Y - 1];
  let t = 0;
  function draw(_, dt) {
    t += dt; const cyc = 9, p = (t % cyc) / (cyc - 2.5); const yr = clamp(Math.floor(p * Y), 0, Y - 1);
    c.clearRect(0, 0, W, H); const wide = W > 1100; const x0 = wide ? W * .6 : W * .06, x1 = W * .96, base = H * (wide ? .88 : .9), maxH = H * (wide ? .66 : .42);
    const cw = (x1 - x0) / Y; c.globalAlpha = wide ? 1 : .35;
    for (let i = 0; i <= yr; i++) {
      const g = Math.min(1, (p * Y - i)); const h = Math.max(3, vals[i] / max * maxH * clamp(g, 0, 1)); const x = x0 + i * cw + cw * .14, w = cw * .72;
      const gr = c.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#b5771c'); gr.addColorStop(.45, '#f4c26b'); gr.addColorStop(1, '#c98a2a');
      c.fillStyle = gr; c.fillRect(x, base - h, w, h);
      c.strokeStyle = 'rgba(122,76,14,.35)'; c.lineWidth = 1; for (let yy = base - 5; yy > base - h; yy -= 5) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); }
      c.fillStyle = '#ffe3a1'; c.beginPath(); c.ellipse(x + w / 2, base - h, w / 2, Math.max(2, w * .18), 0, 0, TAU); c.fill();
    }
    c.globalAlpha = 1; c.fillStyle = 'rgba(255,255,255,.35)'; c.font = `500 11px ${F.mono}`; c.textAlign = 'center';
    if (wide) [1, 10, 20, 30, 40].forEach(y => c.fillText('yr ' + y, x0 + (y - 1) * cw + cw / 2, base + 18));
    cap.innerHTML = `₹5,000 a month · year ${yr + 1}<b>${rs(vals[yr])}</b>you put in ${rs(5000 * 12 * (yr + 1))}`;
  }
  if (RM) { t = 6.4; draw(0, 0); } else loop(hero, draw);
})();

/* ════ FIG 1: Asha vs Ravi ════ */
(() => {
  const { c, W, H } = mk('race'); const ra = $('#r-amt'), rr = $('#r-ret'), rd = $('#race-read');
  function draw() {
    const A = +ra.value, R = +rr.value / 100, m = Math.pow(1 + R, 1 / 12) - 1; $('#o-amt').textContent = rs(A); $('#o-ret').textContent = rr.value + '%';
    const as = [], rv = []; let a = 0, b = 0;
    for (let mo = 0; mo <= 420; mo++) { if (mo % 12 === 0) { as.push(a); rv.push(b); } a = a * (1 + m) + (mo < 120 ? A : 0); b = b * (1 + m) + (mo >= 120 ? A : 0); }
    const mx = Math.max(as[35], rv[35]) * 1.1, X0 = 80, X1 = W - 30, Y0 = H - 40, Y1 = 20, sx = i => X0 + i / 35 * (X1 - X0), sy = v => Y0 - v / mx * (Y0 - Y1);
    c.clearRect(0, 0, W, H); axes(c, X0, X1, Y0, Y1, [0, .25, .5, .75, 1].map(f => f * mx), sy, rsShort);
    c.fillStyle = C.mute; c.textAlign = 'center'; c.font = `500 11px ${F.mono}`; for (let age = 25; age <= 60; age += 5) c.fillText('age ' + age, sx(age - 25), Y0 + 20);
    c.fillStyle = 'rgba(232,163,61,.12)'; c.fillRect(sx(0), Y1, sx(10) - sx(0), Y0 - Y1); c.fillStyle = 'rgba(46,107,176,.07)'; c.fillRect(sx(10), Y1, sx(35) - sx(10), Y0 - Y1);
    c.font = `600 12px ${F.ui}`; c.fillStyle = '#b5771c'; c.fillText('Asha invests', sx(5), Y1 + 16); c.fillStyle = C.blue; c.fillText('Ravi invests', sx(22.5), Y1 + 16);
    const line = (arr, col) => { c.strokeStyle = col; c.lineWidth = 3.5; c.beginPath(); arr.forEach((v, i) => i ? c.lineTo(sx(i), sy(v)) : c.moveTo(sx(i), sy(v))); c.stroke(); };
    line(rv, C.blue); line(as, C.gold);
    c.textAlign = 'right'; c.font = `700 14px ${F.ui}`; c.fillStyle = '#b5771c'; c.fillText('Asha ' + rs(as[35]), X1 - 4, sy(as[35]) - 10); c.fillStyle = C.blue; c.fillText('Ravi ' + rs(rv[35]), X1 - 4, sy(rv[35]) + (rv[35] > as[35] ? -10 : 22));
    const win = as[35] > rv[35];
    rd.innerHTML = `Asha puts in <b>${rs(A * 120)}</b>; Ravi puts in <b>${rs(A * 300)}</b>. At 60, Asha has <b>${rs(as[35])}</b> and Ravi <b>${rs(rv[35])}</b>. ${win ? 'Asha wins with less than half the money, just by starting ten years earlier.' : 'At this low return, Ravi\'s extra savings win, but only just: the higher the return, the more an early start matters.'}`;
  }
  [ra, rr].forEach(i => i.addEventListener('input', draw)); draw();
})();

/* ════ FIG 2: melt ════ */
(() => {
  const ry = $('#r-my'), ri = $('#r-inf'), note = $('#note'), num = $('#melt-num'), rd = $('#melt-read');
  function draw() { const y = +ry.value, i = +ri.value / 100, v = 1e5 / Math.pow(1 + i, y);
    $('#o-my').textContent = y + (y === 1 ? ' year' : ' years'); $('#o-inf').textContent = ri.value + '%';
    const s = Math.sqrt(v / 1e5); note.style.transform = `scale(${s.toFixed(3)}) rotate(${(1 - s) * -8}deg)`; note.style.opacity = (.35 + .65 * s).toFixed(2);
    num.innerHTML = `${rs(v)}<small>what your ₹1 lakh will buy, in today's prices</small>`;
    rd.innerHTML = y === 0 ? 'Today, ₹1 lakh buys ₹1 lakh of stuff. Slide the years forward.' : `After ${y} years at ${ri.value}% inflation, prices are <b>${(Math.pow(1 + i, y)).toFixed(2)}×</b> higher. To buy what ₹1 lakh buys today, you'd need <b>${rs(1e5 * Math.pow(1 + i, y))}</b>. Rule of 72: prices double about every <b>${(72 / ri.value).toFixed(0)} years</b>.`; }
  [ry, ri].forEach(x => x.addEventListener('input', draw)); draw();
})();

/* ════ FIG 3: compounding lab ════ */
(() => {
  const { c, W, H } = mk('grow'); const L = $('#r-lump'), S = $('#r-sip'), Y = $('#r-yrs'), G = $('#r-gr'), rd = $('#grow-read');
  function draw() {
    const l = +L.value, s = +S.value, y = +Y.value, R = +G.value / 100; $('#o-lump').textContent = rs(l); $('#o-sip').textContent = rs(s); $('#o-yrs').textContent = y + ' yrs'; $('#o-gr').textContent = G.value + '%';
    const vv = [], cc = []; for (let k = 0; k <= y; k++) { vv.push(fv(l, s, k, R)); cc.push(l + s * 12 * k); }
    const mx = Math.max(vv[y], 1) * 1.08, X0 = 80, X1 = W - 30, Y0 = H - 40, Y1 = 20, sx = k => X0 + k / Math.max(1, y) * (X1 - X0), sy = v => Y0 - v / mx * (Y0 - Y1);
    c.clearRect(0, 0, W, H); axes(c, X0, X1, Y0, Y1, [0, .25, .5, .75, 1].map(f => f * mx), sy, rsShort);
    c.fillStyle = C.mute; c.textAlign = 'center'; const step = y > 20 ? 5 : y > 8 ? 2 : 1; for (let k = 0; k <= y; k += step) c.fillText('yr ' + k, sx(k), Y0 + 20);
    const area = (top, bot, col) => { c.fillStyle = col; c.beginPath(); top.forEach((v, k) => k ? c.lineTo(sx(k), sy(v)) : c.moveTo(sx(k), sy(v))); for (let k = y; k >= 0; k--) c.lineTo(sx(k), sy(bot[k])); c.closePath(); c.fill(); };
    area(vv, cc, 'rgba(232,163,61,.75)'); area(cc, cc.map(() => 0), 'rgba(46,107,176,.6)');
    c.textAlign = 'left'; c.font = `600 13px ${F.ui}`; c.fillStyle = '#fff'; if (y > 3) { c.fillText('you put in', sx(y * .08) + 4, sy(cc[Math.round(y * .1)] / 2) + 4); }
    if (vv[y] - cc[y] > mx * .08) { c.fillStyle = '#7a4c0e'; c.fillText('growth', sx(y * .82), sy((vv[Math.round(y * .85)] + cc[Math.round(y * .85)]) / 2) + 4); }
    const gshare = vv[y] > 0 ? (vv[y] - cc[y]) / vv[y] * 100 : 0;
    rd.innerHTML = `After ${y} years: <b>${rs(vv[y])}</b>. You put in ${rs(cc[y])}; growth added <b>${rs(vv[y] - cc[y])}</b>, which is ${gshare.toFixed(0)}% of the total. ${l > 0 ? `By the rule of 72, your lump sum doubles roughly every ${(72 / +G.value).toFixed(1)} years.` : ''}`;
  }
  [L, S, Y, G].forEach(i => i.addEventListener('input', draw)); draw();
})();

/* ════ FIG 4: return sources ════ */
(() => {
  const eg = $('#r-eg'), dy = $('#r-dy'), pe = $('#r-pe'), out = $('#src-out'), rd = $('#src-read');
  function draw() {
    const g = +eg.value / 100, d = +dy.value / 100, p = +pe.value; $('#o-eg').textContent = eg.value + '% a year'; $('#o-dy').textContent = dy.value + '% a year'; $('#o-pe').textContent = p + ' (' + (p > 22 ? 'more optimistic' : p < 22 ? 'more pessimistic' : 'unchanged') + ')';
    const v = Math.pow(p / 22, .1) - 1, price = (1 + g) * (1 + v) - 1, tot = price + d;
    const row = (lab, x, col) => { const w = Math.min(50, Math.abs(x) * 100 / 20 * 50); return `<div class="src-row"><span>${lab}</span><div class="bar"><i style="left:${x >= 0 ? 50 : 50 - w}%;width:${w}%;background:${x >= 0 ? col : C.red}"></i><i style="left:50%;width:1px;background:#bbb"></i></div><b style="color:${x >= 0 ? col : C.red}">${x >= 0 ? '+' : ''}${(x * 100).toFixed(1)}%</b></div>`; };
    out.innerHTML = row('Profit growth', g, C.green) + row('Dividends', d, C.blue) + row('Valuation change', v, '#b5771c') + `<div class="src-tot"><span>≈ Total return per year</span><b style="color:${tot >= 0 ? C.green : C.red}">${(tot * 100).toFixed(1)}%</b></div>`;
    rd.innerHTML = `₹1 lakh in this company's shares would become about <b>${rs(1e5 * Math.pow(1 + tot, 10))}</b> after ten years. ${Math.abs(v) > .03 ? 'Notice how much the change in mood (valuation) moves the result over a decade.' : 'With the P/E unchanged, the return is simply profit growth plus dividends. Over very long periods, that\'s what dominates.'}`;
  }
  [eg, dy, pe].forEach(i => i.addEventListener('input', draw)); draw();
})();

/* ════ FIG 5: bond seesaw ════ */
(() => {
  const { c, W, H } = mk('bond'); const r = $('#r-rate'), rd = $('#bond-read');
  const price = y => { let p = 0; for (let t = 1; t <= 10; t++) p += 70 / Math.pow(1 + y, t); return p + 1000 / Math.pow(1 + y, 10); };
  function draw() {
    const y = +r.value / 100, p = price(y); $('#o-rate').textContent = r.value + '%';
    c.clearRect(0, 0, W, H);
    const cx = 250, cy = 190, L = 190, ang = clamp((y - .07) * 6, -.45, .45);
    c.fillStyle = '#c9bfa9'; c.beginPath(); c.moveTo(cx - 34, cy + 70); c.lineTo(cx + 34, cy + 70); c.lineTo(cx, cy + 4); c.closePath(); c.fill();
    c.save(); c.translate(cx, cy); c.rotate(ang); c.fillStyle = C.ink; c.fillRect(-L, -6, L * 2, 12);
    c.fillStyle = C.red; c.beginPath(); c.roundRect(-L - 10, -62, 120, 52, 10); c.fill(); c.fillStyle = '#fff'; c.font = `600 13px ${F.ui}`; c.textAlign = 'center'; c.fillText('interest rate', -L + 50, -42); c.font = `700 20px ${F.mono}`; c.fillText(r.value + '%', -L + 50, -18);
    c.fillStyle = C.green; c.beginPath(); c.roundRect(L - 110, -62, 120, 52, 10); c.fill(); c.fillStyle = '#fff'; c.font = `600 13px ${F.ui}`; c.fillText('your bond', L - 50, -42); c.font = `700 20px ${F.mono}`; c.fillText('₹' + Math.round(p), L - 50, -18); c.restore();
    const X0 = 560, X1 = W - 30, Y0 = H - 40, Y1 = 30, sx = v => X0 + (v - .03) / .09 * (X1 - X0), sy = v => Y0 - (v - 600) / 800 * (Y0 - Y1);
    c.strokeStyle = C.rule; c.beginPath(); c.moveTo(X0, Y1); c.lineTo(X0, Y0); c.lineTo(X1, Y0); c.stroke();
    c.fillStyle = C.mute; c.font = `500 11px ${F.mono}`; c.textAlign = 'center'; [3, 6, 9, 12].forEach(v => c.fillText(v + '%', sx(v / 100), Y0 + 18)); c.textAlign = 'right'; [600, 1000, 1400].forEach(v => c.fillText('₹' + v, X0 - 6, sy(v) + 4));
    c.strokeStyle = C.green; c.lineWidth = 3; c.beginPath(); for (let k = 0; k <= 90; k++) { const yy = .03 + k / 1000; const xx = sx(yy), py = sy(price(yy)); k ? c.lineTo(xx, py) : c.moveTo(xx, py); } c.stroke();
    c.fillStyle = C.red; c.beginPath(); c.arc(sx(y), sy(p), 7, 0, TAU); c.fill();
    c.fillStyle = C.ink2; c.font = `600 12px ${F.ui}`; c.textAlign = 'center'; c.fillText('rates up → price down', (X0 + X1) / 2, Y1 - 10);
    rd.innerHTML = Math.abs(y - .07) < .001 ? 'New bonds pay 7% too, so your bond is worth its face value: <b>₹1,000</b>.' : y > .07 ? `New bonds pay ${r.value}%, more than your 7%. To compete, your bond's price falls to <b>₹${Math.round(p)}</b>, a loss of ${((1 - p / 1000) * 100).toFixed(0)}% if you sold today. (Hold it to maturity and you still get ₹1,000 back.)` : `New bonds only pay ${r.value}%, so your 7% bond is more attractive. Its price rises to <b>₹${Math.round(p)}</b>, a gain of ${((p / 1000 - 1) * 100).toFixed(0)}%.`;
  }
  r.addEventListener('input', draw); draw();
})();

/* ════ FIG 6: ₹1 lakh since 1979 ════ */
(() => {
  const { c, W, H } = mk('race2'); const rd = $('#race2-read'), go = $('#race2-go');
  const SX = [[1979, 100], [1984, 250], [1986, 550], [1988, 450], [1990, 1000], [1991, 1300], [1992.3, 4400], [1993.3, 2000], [1994.5, 4000], [1996, 3200], [1998, 3000], [2000.1, 5900], [2001.7, 2700], [2003.3, 3000], [2004, 5800], [2006, 10000], [2007, 15000], [2008, 21000], [2009.2, 8200], [2010.8, 20500], [2011.9, 15500], [2013, 20000], [2014.3, 22500], [2015.1, 29500], [2016.1, 23500], [2017.5, 31500], [2018.7, 36500], [2020.05, 42000], [2020.23, 26000], [2020.9, 44000], [2021.8, 61000], [2022.5, 52000], [2023.9, 72000], [2024.7, 85000], [2025.2, 73000], [2025.9, 85700]];
  const GD = [[1979, 937], [1980, 1330], [1985, 2130], [1990, 3200], [1995, 4680], [1996, 5160], [2000, 4400], [2002, 4990], [2005, 7000], [2007, 10800], [2008, 12500], [2010, 18500], [2011, 26400], [2012, 31050], [2013, 29600], [2015, 26340], [2018, 31440], [2019, 35220], [2020, 48650], [2021, 48720], [2022, 52670], [2023, 63000], [2024, 76000], [2025, 98000], [2025.9, 130000]];
  const at = (arr, x) => { if (x <= arr[0][0]) return arr[0][1]; for (let i = 1; i < arr.length; i++) if (x <= arr[i][0]) { const [x0, y0] = arr[i - 1], [x1, y1] = arr[i]; return Math.exp(lerp(Math.log(y0), Math.log(y1), (x - x0) / (x1 - x0))); } return arr[arr.length - 1][1]; };
  const S = [['Sensex', x => 1e5 * at(SX, x) / 100, C.tick], ['Gold', x => 1e5 * at(GD, x) / 937, C.gold2], ['Fixed deposit (~8%)', x => 1e5 * Math.pow(1.08, x - 1979), '#6fa8e8'], ['Inflation (to keep up)', x => 1e5 * Math.pow(1.072, x - 1979), '#8a9aa8']];
  let scale = 'log', prog = 1, anim = false;
  $$('#fig-race2 .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-race2 .seg').forEach(x => x.classList.toggle('on', x === b)); scale = b.dataset.sc; draw(); }));
  function draw() {
    const xEnd = lerp(1979, 2025.9, prog), X0 = 86, X1 = W - 150, Y0 = H - 40, Y1 = 24, sx = x => X0 + (x - 1979) / 46.9 * (X1 - X0);
    const mx = 1.2e8, sy = scale === 'log' ? v => Y0 - (Math.log10(v) - 5) / (Math.log10(mx) - 5) * (Y0 - Y1) : v => Y0 - v / 9e7 * (Y0 - Y1);
    c.clearRect(0, 0, W, H);
    axes(c, X0, X1 + 130, Y0, Y1, scale === 'log' ? [1e5, 1e6, 1e7, 1e8] : [0, 2e7, 4e7, 6e7, 8e7], sy, rsShort, true);
    c.fillStyle = '#7f95a7'; c.textAlign = 'center'; c.font = `500 11px ${F.mono}`; for (let y = 1980; y <= 2025; y += 5) c.fillText(y, sx(y), Y0 + 20);
    [[1992.3, '1992 scam'], [2008.5, '2008 crisis'], [2020.2, 'Covid']].forEach(([y, t]) => { if (y < xEnd) { c.fillStyle = 'rgba(200,69,58,.8)'; c.font = `600 10.5px ${F.ui}`; c.fillText(t, sx(y), Y1 + 12); c.strokeStyle = 'rgba(200,69,58,.35)'; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(sx(y), Y1 + 18); c.lineTo(sx(y), Y0); c.stroke(); c.setLineDash([]); } });
    const ends = [];
    S.forEach(([n, f, col], k) => { c.strokeStyle = col; c.lineWidth = k === 0 ? 3 : 2.5; if (k === 3) c.setLineDash([6, 5]); c.beginPath(); for (let x = 1979; x <= xEnd; x += .1) { const v = f(x), py = sy(Math.max(v, 1)); x === 1979 ? c.moveTo(sx(x), py) : c.lineTo(sx(x), py); } c.stroke(); c.setLineDash([]); const v = f(xEnd); ends.push([sy(v), n, v, col]); });
    ends.sort((a, b) => a[0] - b[0]); for (let i = 1; i < ends.length; i++) if (ends[i][0] - ends[i - 1][0] < 30) ends[i][0] = ends[i - 1][0] + 30;
    c.textAlign = 'left'; ends.forEach(([y, n, v, col]) => { c.fillStyle = col; c.font = `700 13px ${F.ui}`; c.fillText(n.split(' (')[0], sx(xEnd) + 10, y - 2); c.font = `600 13px ${F.mono}`; c.fillText(rs(v), sx(xEnd) + 10, y + 14); });
    const v = S.map(s => s[1](xEnd));
    rd.innerHTML = prog < 1 ? `It's <b>${Math.floor(xEnd)}</b>…` : `By the end of 2025, ₹1 lakh in the Sensex had become roughly <b>${rs(v[0])}</b> (more with dividends). In gold, about <b>${rs(v[1])}</b>. In fixed deposits, about <b>${rs(v[2])}</b> before tax. And just to keep up with prices, you'd have needed <b>${rs(v[3])}</b>. After tax, many fixed deposits barely did.`;
  }
  go.addEventListener('click', () => { if (anim) return; anim = true; prog = 0; const t0 = performance.now(), dur = RM ? 1 : 6000; (function a(now) { prog = clamp((now - t0) / dur, 0, 1); draw(); if (prog < 1) requestAnimationFrame(a); else anim = false; })(t0); });
  draw();
})();

/* ════ FIG 7: crashes ════ */
(() => {
  const { c, W, H } = mk('crashes'); const rd = $('#crash-read');
  const D = [['1992', [[0, 4467], [.6, 2600], [1, 1980], [2, 4000], [3, 3200], [4.5, 3400], [6.5, 3000], [7.5, 4500]], 'The Harshad Mehta bubble burst. The Sensex fell from about 4,470 (April 1992) to about 1,980 a year later: <b>−56%</b>. It took roughly <b>seven years</b> to climb back for good.'], ['2000', [[0, 5933], [.6, 4500], [1.6, 2600], [2.5, 3000], [3.2, 3000], [3.9, 5950]], 'The dot-com bust, then 9/11. From about 5,930 (February 2000) to about 2,600 (September 2001): <b>−56%</b>. Back above the old high by early 2004, about <b>four years</b> after the peak.'], ['2008', [[0, 21206], [.5, 14000], [.8, 10000], [1.15, 8160], [1.6, 15500], [2, 17500], [2.8, 21200]], 'The global financial crisis. From about 21,200 (January 2008) to about 8,160 (March 2009): <b>−61%</b>, the deepest fall. Back to the old high by late 2010, under <b>three years</b> later.'], ['2020', [[0, 42273], [.17, 25981], [.4, 33000], [.6, 38000], [.82, 42600]], 'Covid. From about 42,270 (January 2020) to 25,981 on 23 March: <b>−39%</b> in two months. Back above the old high by November 2020, about <b>ten months</b> after the peak.']];
  let sel = 0;
  function draw() {
    const X0 = 70, X1 = W - 30, Y0 = H - 40, Y1 = 20, sx = t => X0 + t / 8 * (X1 - X0), sy = p => Y0 - (p - 30) / 80 * (Y0 - Y1);
    c.clearRect(0, 0, W, H); axes(c, X0, X1, Y0, Y1, [40, 60, 80, 100], sy, v => (v - 100) + '%');
    c.fillStyle = C.mute; c.textAlign = 'center'; for (let t = 0; t <= 8; t++) c.fillText(t ? t + ' yr' : 'peak', sx(t), Y0 + 20);
    c.strokeStyle = C.rule; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(X0, sy(100)); c.lineTo(X1, sy(100)); c.stroke(); c.setLineDash([]);
    D.forEach(([n, pts], k) => { const p0 = pts[0][1]; c.strokeStyle = k === sel ? C.red : 'rgba(133,139,152,.35)'; c.lineWidth = k === sel ? 3.5 : 2; c.beginPath(); pts.forEach(([t, v], i) => { const x = sx(t), y = sy(v / p0 * 100); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); if (k === sel) { const lo = pts.reduce((a, b) => b[1] < a[1] ? b : a); c.fillStyle = C.red; c.beginPath(); c.arc(sx(lo[0]), sy(lo[1] / p0 * 100), 6, 0, TAU); c.fill(); c.font = `700 13px ${F.ui}`; c.textAlign = 'left'; c.fillText(Math.round((lo[1] / p0 - 1) * 100) + '%', sx(lo[0]) + 10, sy(lo[1] / p0 * 100) + 4); const end = pts[pts.length - 1]; c.fillStyle = C.green; c.beginPath(); c.arc(sx(end[0]), sy(end[1] / p0 * 100), 6, 0, TAU); c.fill(); c.fillText('recovered', sx(end[0]) - 30, sy(end[1] / p0 * 100) - 12); } });
    rd.innerHTML = D[sel][2];
  }
  $$('#fig-crashes .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-crashes .seg').forEach(x => x.classList.toggle('on', x === b)); sel = +b.dataset.c; draw(); }));
  draw();
})();

/* ════ FIG 8: panic test ════ */
(() => {
  const { c, W, H } = mk('panic'); const ctl = $('#panic-ctrl'), rd = $('#panic-read');
  const r = seeded(77), N = 120, noise = Array.from({ length: N }, () => gauss(r) * .034), ret = [];
  const seg = (a, b, drift) => { const m = noise.slice(a, b).reduce((x, y) => x + y, 0) / (b - a); for (let i = a; i < b; i++) ret[i] = drift + noise[i] - m; };
  seg(0, 34, .011); [-.08, -.13, -.07, -.11, -.05].forEach((x, k) => ret[34 + k] = x); seg(39, 57, .026); seg(57, N, .0105);
  const path = [10e5]; for (let i = 0; i < N; i++) path.push(path[i] * (1 + ret[i]));
  const BOT = 39; const fd = .06 / 12;
  const out = { hold: path.slice(), sell: path.map((v, i) => i <= BOT ? v : path[BOT] * Math.pow(1 + fd, i - BOT)), more: path.map((v, i) => i <= BOT ? v : v + 2e5 * path[i] / path[BOT]) };
  let m = 0, choice = null, running = false;
  function draw() {
    const mx = Math.max(...out.more) * 1.05, X0 = 80, X1 = W - 140, Y0 = H - 36, Y1 = 20, sx = i => X0 + i / N * (X1 - X0), sy = v => Y0 - v / mx * (Y0 - Y1);
    c.clearRect(0, 0, W, H); axes(c, X0, X1 + 110, Y0, Y1, [0, 10e5, 20e5, 30e5].filter(v => v < mx), sy, rsShort, true);
    c.fillStyle = '#7f95a7'; c.textAlign = 'center'; for (let y = 0; y <= 10; y += 2) c.fillText('yr ' + y, sx(y * 12), Y0 + 20);
    const ln = (arr, upto, col, w, from = 0) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = from; i <= upto; i++) i === from ? c.moveTo(sx(i), sy(arr[i])) : c.lineTo(sx(i), sy(arr[i])); c.stroke(); };
    if (choice && m >= N) { [['sell', '#c8453a', 'Sold in panic'], ['hold', '#3ddc97', 'Held on'], ['more', '#f4c26b', 'Bought more']].forEach(([k, col, lab]) => { ln(out[k], N, k === choice ? col : col + '55', k === choice ? 3.5 : 2, BOT); c.fillStyle = col; c.font = `600 12.5px ${F.ui}`; c.textAlign = 'left'; c.fillText(lab + ' ' + rsShort(out[k][N]), sx(N) + 8, sy(out[k][N]) + 4); }); ln(path, BOT, '#cfe0ec', 3); }
    else { const arr = choice ? out[choice] : path; ln(path, Math.min(m, BOT), '#cfe0ec', 3); if (m > BOT) ln(arr, m, choice === 'sell' ? C.red : choice === 'more' ? C.gold2 : C.tick, 3, BOT); const cur = m > BOT ? arr[m] : path[m]; c.fillStyle = '#fff'; c.beginPath(); c.arc(sx(m), sy(cur), 6, 0, TAU); c.fill(); c.font = `600 13px ${F.mono}`; c.textAlign = 'left'; c.fillText(rs(cur), sx(m) + 10, sy(cur) - 8); }
  }
  function run(to, done) { running = true; (function step() { if (m < to) { m++; draw(); setTimeout(step, RM ? 0 : 55); } else { running = false; done && done(); } })(); }
  function start() { m = 0; choice = null; rd.innerHTML = ''; ctl.innerHTML = ''; draw(); run(BOT, ask); }
  function ask() { const drop = (1 - path[BOT] / Math.max(...path.slice(0, BOT + 1))) * 100; rd.innerHTML = `The market has crashed <b>${drop.toFixed(0)}%</b> from its high. Your ₹10 lakh is now worth ${rs(path[BOT])}. The news is full of panic. Friends are selling. What do you do?`;
    ctl.innerHTML = `<p class="q">Decide now:</p><button type="button" class="btn warn" data-k="sell">Sell everything, move to an FD</button><button type="button" class="btn" data-k="hold">Hold and do nothing</button><button type="button" class="btn gold" data-k="more">Hold, and invest ₹2 lakh more</button>`;
    $$('button', ctl).forEach(b => b.onclick = () => { choice = b.dataset.k; ctl.innerHTML = ''; rd.innerHTML = '…'; run(N, finish); }); }
  function finish() { draw(); const v = out[choice][N], h = out.hold[N], s = out.sell[N];
    rd.innerHTML = choice === 'sell' ? `You ended with <b>${rs(v)}</b>. If you'd simply held, you'd have <b>${rs(h)}</b>. Selling turned a temporary fall into a permanent loss, and you missed the recovery, which came fast, as it usually does.` : choice === 'hold' ? `You ended with <b>${rs(v)}</b>. Doing nothing was the hardest and the best decision. The panic-seller ended with ${rs(s)}.` : `You ended with <b>${rs(v)}</b>, having put in ₹12 lakh. Buying when prices were low paid off handsomely. The panic-seller ended with ${rs(s)}.`;
    ctl.innerHTML = '<button type="button" class="btn ghost" id="panic-again">↻ Try again</button>'; $('#panic-again').onclick = start; }
  $('#panic-go').addEventListener('click', start); draw();
})();

/* ════ FIG 9: diversification ════ */
(() => {
  const { c, W, H } = mk('div'); const rn = $('#r-n'), rd = $('#div-read'); const r = seeded(9), s = .35, base = Math.pow(1.12, 10);
  const Z = Array.from({ length: 200 }, () => Array.from({ length: 50 }, () => gauss(r))); const jit = Array.from({ length: 200 }, () => r());
  function draw() {
    const n = +rn.value; $('#o-n').textContent = n + (n === 1 ? ' company' : ' companies');
    const vals = Z.map(z => { let t = 0; for (let k = 0; k < n; k++) t += base * Math.exp(-s * s * 10 / 2 + s * Math.sqrt(10) * z[k]); return 1e5 * t / n; });
    const X0 = 60, X1 = W - 30, Y0 = H - 50, Y1 = 30, lx = v => Math.log10(Math.max(v, 3e3)), sx = v => X0 + (lx(v) - Math.log10(3e3)) / (Math.log10(1e7) - Math.log10(3e3)) * (X1 - X0);
    c.clearRect(0, 0, W, H);
    c.fillStyle = C.mute; c.font = `500 11px ${F.mono}`; c.textAlign = 'center'; [1e4, 3e4, 1e5, 3e5, 1e6, 3e6, 1e7].forEach(v => { c.fillText(rsShort(v), sx(v), Y0 + 22); c.strokeStyle = '#f2ece0'; c.beginPath(); c.moveTo(sx(v), Y1); c.lineTo(sx(v), Y0); c.stroke(); });
    c.strokeStyle = C.ink; c.lineWidth = 2; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(sx(1e5 * base), Y1 - 6); c.lineTo(sx(1e5 * base), Y0); c.stroke(); c.setLineDash([]); c.fillStyle = C.ink; c.font = `600 12px ${F.ui}`; c.fillText('the whole market: ' + rsShort(1e5 * base), sx(1e5 * base), Y1 - 12);
    c.strokeStyle = C.red; c.beginPath(); c.moveTo(sx(1e5), Y1 + 10); c.lineTo(sx(1e5), Y0); c.stroke(); c.fillStyle = C.red; c.fillText('lost money ←', sx(1e5) - 50, Y0 - 8);
    vals.forEach((v, i) => { c.fillStyle = v < 1e5 ? 'rgba(200,69,58,.7)' : 'rgba(47,143,91,.65)'; c.beginPath(); c.arc(sx(v), Y1 + 22 + jit[i] * (Y0 - Y1 - 40), 4, 0, TAU); c.fill(); });
    const sorted = vals.slice().sort((a, b) => a - b), lost = vals.filter(v => v < 1e5).length, beat = vals.filter(v => v >= 1e5 * base).length;
    rd.innerHTML = `With ${n} ${n === 1 ? 'company' : 'companies'} each: <b>${lost} of 200</b> investors lost money, and <b>${beat}</b> beat the market. The middle investor ended with <b>${rs(sorted[100])}</b>; the unluckiest 10% with less than ${rs(sorted[20])}. ${n === 1 ? 'A single share is a lottery ticket: a few huge winners, many disappointments.' : n >= 30 ? 'With wide diversification, almost everyone ends up close to the market\'s return.' : 'The cloud is tightening around the market\'s result.'}`;
  }
  rn.addEventListener('input', draw); draw();
})();

/* ════ FIG 10: Buffett bet ════ */
(() => {
  const { c, W, H } = mk('bet'); let p = 0;
  function draw() {
    const X0 = 70, X1 = W - 200, Y0 = H - 36, Y1 = 20, sx = t => X0 + t / 10 * (X1 - X0), sy = v => Y0 - (v - 80) / 130 * (Y0 - Y1);
    c.clearRect(0, 0, W, H); axes(c, X0, X1 + 170, Y0, Y1, [100, 150, 200], sy, v => '$' + v);
    c.fillStyle = C.mute; c.textAlign = 'center'; for (let t = 0; t <= 10; t += 2) c.fillText(2008 + t, sx(t), Y0 + 20);
    const T = p * 10; [[1.071, C.green, 'Index fund'], [1.022, C.red, 'Hedge funds']].forEach(([g, col, lab]) => { c.strokeStyle = col; c.lineWidth = 3.5; c.beginPath(); for (let t = 0; t <= T + 1e-9; t += .1) { const x = sx(t), y = sy(100 * Math.pow(g, t)); t ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); const v = 100 * Math.pow(g, T); c.fillStyle = col; c.font = `700 14px ${F.ui}`; c.textAlign = 'left'; c.fillText(`${lab} $${v.toFixed(0)}`, sx(T) + 10, sy(v) + 5); });
  }
  draw(); once($('#fig-bet'), () => { const t0 = performance.now(); (function a(now) { p = clamp((now - t0) / (RM ? 1 : 2500), 0, 1); draw(); if (p < 1) requestAnimationFrame(a); })(t0); });
})();

/* ════ FIG 11: fees ════ */
(() => {
  const { c, W, H } = mk('fee'); const fa = $('#r-fa'), fb = $('#r-fb'), fy = $('#r-fy'), rd = $('#fee-read'); const G = .11;
  function draw() {
    const a = +fa.value / 100, b = +fb.value / 100, y = +fy.value; $('#o-fa').textContent = (+fa.value).toFixed(2) + '%'; $('#o-fb').textContent = (+fb.value).toFixed(2) + '%'; $('#o-fy').textContent = y + ' yrs';
    const A = [], B = []; for (let k = 0; k <= y; k++) { A.push(fv(0, 1e4, k, G - a)); B.push(fv(0, 1e4, k, G - b)); }
    const mx = A[y] * 1.1, X0 = 80, X1 = W - 180, Y0 = H - 36, Y1 = 20, sx = k => X0 + k / y * (X1 - X0), sy = v => Y0 - v / mx * (Y0 - Y1);
    c.clearRect(0, 0, W, H); axes(c, X0, X1 + 150, Y0, Y1, [0, .5, 1].map(f => f * mx), sy, rsShort);
    c.fillStyle = 'rgba(200,69,58,.15)'; c.beginPath(); A.forEach((v, k) => k ? c.lineTo(sx(k), sy(v)) : c.moveTo(sx(k), sy(v))); for (let k = y; k >= 0; k--) c.lineTo(sx(k), sy(B[k])); c.closePath(); c.fill();
    [[A, C.green, 'Cheap fund'], [B, C.red, 'Expensive fund']].forEach(([arr, col, lab]) => { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); arr.forEach((v, k) => k ? c.lineTo(sx(k), sy(v)) : c.moveTo(sx(k), sy(v))); c.stroke(); c.fillStyle = col; c.font = `700 13px ${F.ui}`; c.textAlign = 'left'; c.fillText(lab + ' ' + rs(arr[y]), sx(y) + 10, sy(arr[y]) + (col === C.red ? 16 : -4)); });
    rd.innerHTML = `Same ₹10,000 a month, same 11% return before fees. After ${y} years, the extra <b>${((b - a) * 100).toFixed(2)}%</b> a year costs you <b>${rs(A[y] - B[y])}</b>, ${((1 - B[y] / A[y]) * 100).toFixed(0)}% of your final wealth, quietly taken whether the fund did well or not.`;
  }
  [fa, fb, fy].forEach(i => i.addEventListener('input', draw)); draw();
})();

/* ════ FIG 12: coin flip ════ */
(() => {
  const r = $('#r-win'), rd = $('#flip-read'), coin = $('#coin');
  r.addEventListener('input', () => $('#o-win').textContent = '₹' + (+r.value).toLocaleString('en-IN')); $('#o-win').textContent = '₹1,000';
  $('#flip-go').addEventListener('click', () => { coin.classList.remove('spin'); void coin.offsetWidth; coin.classList.add('spin'); const v = +r.value;
    rd.innerHTML = `${v <= 1100 ? 'You\'re unusually calm about losses. ' : v >= 1800 && v <= 2500 ? 'You\'re in good company. ' : v > 2500 ? 'You\'re more loss-averse than most. ' : ''}Mathematically, any win above <b>₹1,000</b> makes this a good bet on average. But when Kahneman and Tversky asked people questions like this, most wanted a win of around <b>₹2,000</b>, about twice the possible loss, before they'd accept. That's loss aversion: losses feel roughly twice as painful as equal gains feel good. In markets, it makes falling prices feel unbearable, even when holding on is the better bet.`; });
})();

/* ════ FIG 13: mix ════ */
(() => {
  const { c, W, H } = mk('donut'); const rh = $('#r-h'), rd = $('#mix-read'); let t = 0;
  $$('#fig-mix .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-mix .seg').forEach(x => x.classList.toggle('on', x === b)); t = +b.dataset.t; draw(); }));
  function draw() {
    const h = +rh.value; $('#o-h').textContent = 'in ' + h + (h === 1 ? ' year' : ' years');
    let eq = h <= 2 ? 0 : h <= 4 ? 20 : h <= 6 ? 40 : h <= 9 ? 55 : h <= 14 ? 65 : 75; eq = clamp(eq + t * 15, 0, h <= 2 ? 10 : 90); if (h <= 2 && t < 0) eq = 0;
    const gold = h >= 5 ? 10 : 0, debt = 100 - eq - gold;
    const parts = [[eq, C.green, 'Shares (index funds)'], [debt, C.blue, 'Debt (FDs, PPF, debt funds)'], [gold, C.gold, 'Gold']];
    c.clearRect(0, 0, W, H); let a = -Math.PI / 2; const cx = W / 2, cy = H / 2, R = 150, r0 = 92;
    parts.forEach(([p, col]) => { if (!p) return; const a1 = a + p / 100 * TAU; c.fillStyle = col; c.beginPath(); c.arc(cx, cy, R, a, a1); c.arc(cx, cy, r0, a1, a, true); c.closePath(); c.fill(); a = a1; });
    c.fillStyle = C.ink; c.font = `400 44px ${F.disp}`; c.textAlign = 'center'; c.fillText(eq + '%', cx, cy + 6); c.font = `600 13px ${F.ui}`; c.fillStyle = C.mute; c.fillText('in shares', cx, cy + 28);
    rd.innerHTML = parts.filter(p => p[0]).map(([p, col, l]) => `<span style="color:${col};font-weight:700">■</span> ${l}: <b style="color:${col}">${p}%</b>`).join(' &nbsp; ') + `<br>${h <= 2 ? 'Money needed this soon should not be in shares at all: a crash could hit right before you need it.' : h <= 5 ? 'A medium horizon: mostly safe, with some growth.' : 'A long horizon: time to ride out several crashes, so shares can do the heavy lifting.'} ${t < 0 ? 'Since you\'d sell in a crash, a calmer mix you can stick with beats a "better" one you\'d abandon.' : t > 0 ? 'Your temperament can handle more volatility.' : ''} As the goal gets closer, shift gradually toward debt.`;
  }
  rh.addEventListener('input', draw); draw();
})();

/* ════ FIG 14: SIP ════ */
(() => {
  const { c, W, H } = mk('sip'); const rd = $('#sip-read');
  const NAV = [100, 94, 86, 78, 70, 66, 72, 80, 88, 95, 102, 108], M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const units = NAV.map(n => 5000 / n), tu = units.reduce((a, b) => a + b, 0), avgCost = 60000 / tu, avgPrice = NAV.reduce((a, b) => a + b, 0) / 12, end = tu * NAV[11];
  let p = 0;
  function draw() {
    const X0 = 60, X1 = W - 60, Y0 = H - 40, Y1 = 24, bw = (X1 - X0) / 12, su = u => Y0 - u / 80 * (Y0 - Y1), sn = v => Y0 - (v - 40) / 80 * (Y0 - Y1);
    c.clearRect(0, 0, W, H);
    units.forEach((u, i) => { const g = clamp(p * 12 - i, 0, 1); const x = X0 + i * bw + bw * .18, w = bw * .64; c.fillStyle = NAV[i] < 85 ? 'rgba(47,143,91,.85)' : 'rgba(47,143,91,.45)'; c.fillRect(x, su(u * g), w, (Y0 - su(u * g))); if (g >= 1) { c.fillStyle = C.ink; c.font = `600 11.5px ${F.mono}`; c.textAlign = 'center'; c.fillText(u.toFixed(1), x + w / 2, su(u) - 6); } c.fillStyle = C.mute; c.font = `500 11px ${F.mono}`; c.textAlign = 'center'; c.fillText(M[i], x + w / 2, Y0 + 18); });
    c.strokeStyle = C.red; c.lineWidth = 3; c.beginPath(); NAV.forEach((v, i) => { const x = X0 + i * bw + bw / 2; i ? c.lineTo(x, sn(v)) : c.moveTo(x, sn(v)); }); c.stroke(); NAV.forEach((v, i) => { c.fillStyle = C.red; c.beginPath(); c.arc(X0 + i * bw + bw / 2, sn(v), 4, 0, TAU); c.fill(); });
    c.fillStyle = C.red; c.font = `600 12px ${F.ui}`; c.textAlign = 'left'; c.fillText('fund price (₹ per unit)', X0, Y1 - 6); c.fillStyle = C.green; c.textAlign = 'right'; c.fillText('units your ₹5,000 bought', X1, Y1 - 6);
  }
  draw(); once($('#fig-sip'), () => { const t0 = performance.now(); (function a(now) { p = clamp((now - t0) / (RM ? 1 : 2200), 0, 1); draw(); if (p < 1) requestAnimationFrame(a); })(t0); });
  rd.innerHTML = `When the price fell to ₹66 in June, your ₹5,000 bought <b>${units[5].toFixed(1)} units</b>, versus ${units[0].toFixed(0)} in January. Over the year you invested ₹60,000 and bought ${tu.toFixed(0)} units at an average cost of <b>₹${avgCost.toFixed(1)}</b>, below the average price of ₹${avgPrice.toFixed(1)}. By December your units were worth <b>${rs(end)}</b>, a gain of ${((end / 60000 - 1) * 100).toFixed(0)}%, even though the price only rose 8% over the year. The dip did you a favour.`;
})();

/* ════ FIG 15: red flags ════ */
(() => {
  const L = [['"Guaranteed 4% returns every month, no risk."', 1, 'That\'s over 60% a year, "guaranteed." Nothing legitimate offers that. Classic Ponzi bait.'], ['"Index fund tracking the Nifty 50. Expense ratio 0.2%. Returns are not guaranteed."', 0, 'Honest about risk, low cost, transparent. This is what good looks like.'], ['"Join our Telegram group for sure-shot multibagger tips. Only 5 seats left!"', 1, 'Anonymous tips plus false urgency. Often a "pump and dump," where the group sells to you.'], ['"Mutual fund investments are subject to market risks. Read all scheme-related documents carefully."', 0, 'The standard SEBI-mandated warning. Boring, and a sign you\'re dealing with a regulated product.'], ['"Bring in three friends and get a 20% bonus on your returns."', 1, 'Returns that depend on recruiting new investors are the signature of a Ponzi or pyramid scheme.'], ['"I\'m a SEBI-registered investment adviser. My fee is ₹10,000 a year, and I don\'t earn commission on products."', 0, 'Registered, transparent fee, no conflict of interest. You can verify the registration on SEBI\'s website.'], ['"Our trading app shows you\'ve made ₹3 lakh profit! Pay a ₹50,000 tax to withdraw it."', 1, 'Fake apps show fake profits, then demand "fees" to release money that never existed.'], ['"Put your emergency fund into this small-cap fund. It\'s done 40% this year."', 1, 'Chasing last year\'s winner with money you might need soon: two mistakes at once.']];
  const box = $('#flags'), rd = $('#flags-read'); let right = 0, done = 0;
  box.innerHTML = L.map(([t], i) => `<div class="flag" data-i="${i}"><p>${t}</p><div class="bt"><button type="button" data-v="1">🚩 Red flag</button><button type="button" data-v="0">✓ Fine</button></div><p class="why"></p></div>`).join('');
  $$('.flag', box).forEach(f => $$('button', f).forEach(b => b.addEventListener('click', () => { if (f.classList.contains('done')) return; const [, bad, why] = L[+f.dataset.i]; const ok = +b.dataset.v === bad; f.classList.add('done', bad ? 'bad' : 'ok'); $('.why', f).innerHTML = `<b>${ok ? 'Right' : 'Not quite'}.</b> ${why}`; done++; if (ok) right++; rd.innerHTML = `${right} of ${done} right${done === L.length ? (right >= 7 ? '. Scammers will find you a hard target.' : '. Worth reading the cards again.') : ''}`; })));
})();

/* ════ quiz ════ */
(() => {
  const Q = [
    ['At 6% inflation, roughly how long until prices double?', ['6 years', '12 years', '24 years', '72 years'], 1, 'Rule of 72: 72 ÷ 6 = 12 years.'],
    ['Asha invests for 10 years, Ravi for 25 years starting 10 years later. Why can Asha end up with more?', ['She picked better shares', 'Her money compounds for longer', 'She paid lower tax', 'Ravi withdrew early'], 1, 'Time is the biggest ingredient in compounding.'],
    ['When interest rates rise, existing bond prices…', ['Rise', 'Fall', 'Stay the same', 'Double'], 1, 'Older bonds paying less become less attractive, so their prices fall.'],
    ['Roughly what share of Indian large-cap funds trailed their index over ten years (SPIVA, 2025)?', ['About 10%', 'About 30%', 'About 50%', 'About 75%'], 3, 'Around three in four, after fees.'],
    ['What did Markowitz show about diversification?', ['It raises returns', 'It reduces risk without giving up expected return', 'It eliminates all risk', 'It only works for bonds'], 1, 'Combining assets that don\'t move together lowers overall risk: "the only free lunch."'],
    ['The Sensex fell 39% in early 2020. How long until it passed its old high?', ['About 10 months', 'About 3 years', 'About 7 years', 'It never did'], 0, 'Back above the January high by November 2020.'],
    ['What should usually come before investing in shares?', ['Buying gold', 'An emergency fund and clearing credit card debt', 'Opening a trading account for F&O', 'Waiting for a crash'], 1, 'Protect the base first: emergency fund, no expensive debt, insurance.'],
    ['"Guaranteed 3% a month, bring friends for a bonus." This is most likely…', ['A good index fund', 'A government bond', 'A Ponzi scheme', 'A fixed deposit'], 2, 'Guaranteed high returns plus recruitment rewards: Ponzi\'s recipe since 1920.']
  ];
  const box = $('#quiz'); let i = 0, score = 0;
  function show() {
    if (i >= Q.length) { box.innerHTML = `<p class="qz-q">${score} of ${Q.length}. ${score >= 7 ? 'Bogle would approve.' : score >= 5 ? 'Solid foundations. Now set up that SIP.' : 'Worth a second read: it\'s money well spent.'}</p><button type="button" class="qz-next" id="qz-again">Try again</button>`; $('#qz-again').onclick = () => { i = 0; score = 0; show(); }; return; }
    const [q, opts, ans, why] = Q[i];
    box.innerHTML = `<div class="qz-top"><span>Question ${i + 1} of ${Q.length}</span><span>${score} right</span></div><p class="qz-q">${esc(q)}</p><div class="qz-opts">${opts.map((o, k) => `<button type="button" data-k="${k}">${esc(o)}</button>`).join('')}</div><div id="qz-why"></div>`;
    $$('.qz-opts button', box).forEach(b => b.addEventListener('click', () => { const k = +b.dataset.k; $$('.qz-opts button', box).forEach((x, j) => { x.disabled = true; if (j === ans) x.classList.add('right'); }); if (k === ans) score++; else b.classList.add('wrong'); $('.qz-top span:last-child', box).textContent = score + ' right'; $('#qz-why').innerHTML = `<p class="qz-why">${k === ans ? '✓ ' : '✗ '}${esc(why)}</p><button type="button" class="qz-next">${i < Q.length - 1 ? 'Next →' : 'See score'}</button>`; $('.qz-next', box).onclick = () => { i++; show(); }; }));
  }
  show();
})();

onScroll();
})();
