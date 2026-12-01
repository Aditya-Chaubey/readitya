/* lrn · No.29 · Still Water */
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


const C = { bg: '#1d3340', grid: 'rgba(232,241,242,.08)', grid2: 'rgba(232,241,242,.22)', ax: '#9fb5bd', ink: '#e8f1f2', mute: '#5f7883', aqua: '#8fd3d1', sea: '#3f8f93', sand: '#e9c99a', blush: '#f0a6a0', lav: '#b9b4e8', leaf: '#9cc59a' };
const F = { ui: '"Nunito Sans", system-ui, sans-serif', mono: '"DM Mono", ui-monospace, monospace', disp: 'Fraunces, Georgia, serif', body: 'Lora, Georgia, serif' };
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
function label(c, txt, x, y, col, align = 'left', bg = 'rgba(22,38,47,.9)') { c.font = fnt(600, 12); const w = c.measureText(txt).width; let lx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; c.fillStyle = bg; c.fillRect(lx - 5, y - 13, w + 10, 19); c.fillStyle = col; c.textAlign = 'left'; c.fillText(txt, lx, y + 1); }
function xt(c, t, x, X0, X1, y) { const w = c.measureText(t).width; c.textAlign = x + w / 2 > X1 + 4 ? 'right' : x - w / 2 < X0 - 4 ? 'left' : 'center'; c.fillText(t, c.textAlign === 'right' ? Math.min(x, X1 + 4) : x, y); c.textAlign = 'center'; }
function dashed(c, x0, y0, x1, y1, col, w = 1.2, d = [4, 4]) { c.save(); c.setLineDash(d); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.restore(); }
function segs(id, fn) { const el = $('#' + id); const bs_ = $$('button', el); bs_.forEach(b => b.addEventListener('click', () => { bs_.forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); })); return () => $('button.on', el)?.dataset.v; }


/* ════ chrome ════ */
const mast = $('#mast'), hero = $('#hero'), prog = $('#progress'), orb = $('#orb');
const tocItems = $$('section[data-ch], .part'), toc = $('#toc'), tocBtn = $('#toc-btn'); let n = 0;
toc.innerHTML = tocItems.map(s => s.classList.contains('part') ? `<a href="#${s.id}" class="tpart">${esc($('span', s).textContent)} · ${esc($('h2', s).textContent)}</a>` : `<a href="#${s.id}"><small>${s.id === 'ch-open' ? '00' : s.id === 'ch-end' ? '—' : String(++n).padStart(2, '0')}</small>${esc(s.dataset.ch)}</a>`).join('');
const tocLinks = $$('a', toc); const closeToc = () => { toc.hidden = true; tocBtn.setAttribute('aria-expanded', 'false'); };
tocBtn.addEventListener('click', () => { const o = toc.hidden; toc.hidden = !o; tocBtn.setAttribute('aria-expanded', String(o)); });
tocLinks.forEach(a => a.addEventListener('click', closeToc));
document.addEventListener('click', e => { if (!toc.hidden && !toc.contains(e.target) && !tocBtn.contains(e.target)) closeToc(); });
let lastY = 0;
function onScroll() { const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight; prog.style.width = (h > 0 ? y / h * 100 : 0) + '%'; mast.classList.toggle('solid', y > hh - 80); if (y > hh && y > lastY + 4) mast.classList.add('hide'); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y; orb.classList.toggle('show', y > hh * .6); const mid = innerHeight * .45; let ci = -1; tocItems.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) ci = i; }); tocLinks.forEach((a, i) => a.classList.toggle('cur', i === ci)); }
addEventListener('scroll', onScroll, { passive: true }); onScroll();
$$('.prose > p, .prose > h3, .photo, .pcard, .fig, .terms > div, .order li, .callout').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .04 });
$$('.rv').forEach(el => io.observe(el));
const lb = $('#lightbox');
$$('.zoomable img').forEach(img => img.addEventListener('click', () => { $('img', lb).src = img.src; $('p', lb).textContent = (img.closest('figure').querySelector('figcaption')?.textContent || '').replace('Tap to enlarge', '').trim(); lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true);

/* ════ breathing overlay ════ */
const PAT = { sigh: [['In', 2.2, 1], ['In again', 1, 1.15], ['Out, slowly', 6, .4]], box: [['In', 4, 1], ['Hold', 4, 1], ['Out', 4, .4], ['Hold', 4, .4]], '478': [['In', 4, 1], ['Hold', 7, 1], ['Out', 8, .4]], res: [['In', 5.5, 1], ['Out', 5.5, .4]] };
const SUB = { sigh: 'Two inhales through the nose, one long exhale through the mouth.', box: 'In for four, hold for four, out for four, hold for four.', res: 'Five and a half seconds in, five and a half out. Six breaths a minute.' };
(() => {
  const ov = $('#breathe'), core = $('#br-core'), word = $('#br-word'), sub = $('#br-sub'); let mode = 'sigh', timer = null, i = 0;
  function step() { const p = PAT[mode][i % PAT[mode].length]; word.textContent = p[0]; core.style.transitionDuration = (RM ? 0 : p[1]) + 's'; core.style.transform = `scale(${1 + p[2] * 1.3})`; timer = setTimeout(() => { i++; step(); }, p[1] * 1000); }
  function open() { ov.hidden = false; i = 0; clearTimeout(timer); core.style.transitionDuration = '0s'; core.style.transform = 'scale(1.5)'; setTimeout(step, 80); }
  function close() { ov.hidden = true; clearTimeout(timer); }
  orb.addEventListener('click', open); $('#br-close').addEventListener('click', close);
  addEventListener('keydown', e => { if (e.key === 'Escape') { close(); lb.hidden = true; closeToc(); } });
  $$('#br-modes button').forEach(b => b.addEventListener('click', () => { $$('#br-modes button').forEach(x => x.classList.toggle('on', x === b)); mode = b.dataset.m; sub.textContent = SUB[mode]; clearTimeout(timer); i = 0; step(); }));
})();

/* ════ hero: water ════ */
(() => {
  const cv = $('#water'), c = cv.getContext('2d'); let W = 0, H = 0, rings = [], lastP = null, lastMove = -99, energy = 1;
  function size() { const dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); addEventListener('resize', size);
  const r = seeded(29), stars = Array.from({ length: 70 }, () => [r(), r() * .5, r() * 1.2 + .3, r() * TAU]);
  hero.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (!lastP || Math.hypot(x - lastP[0], y - lastP[1]) > 26) { rings.push({ x, y: Math.max(y, H * .56), r: 2, a: .55 }); lastP = [x, y]; } lastMove = performance.now() / 1000; });
  hero.addEventListener('pointerdown', e => { const b = cv.getBoundingClientRect(); rings.push({ x: e.clientX - b.left, y: Math.max(e.clientY - b.top, H * .56), r: 2, a: .8 }); lastMove = performance.now() / 1000; });
  let nextDrop = 2;
  function draw(t, dt) {
    const hz = H * .55, mx = W * (W > 760 ? .72 : .5), my = H * (W > 760 ? .2 : .16), mr = Math.min(W, H) * .05;
    const sky = c.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, '#0d1a22'); sky.addColorStop(1, '#24404e'); c.fillStyle = sky; c.fillRect(0, 0, W, hz);
    stars.forEach(([x, y, s, ph]) => { c.fillStyle = `rgba(232,241,242,${.35 + .3 * Math.sin(t * .8 + ph)})`; c.fillRect(x * W, y * hz, s, s); });
    const glow = c.createRadialGradient(mx, my, mr * .5, mx, my, mr * 5); glow.addColorStop(0, 'rgba(232,241,242,.35)'); glow.addColorStop(1, 'rgba(232,241,242,0)'); c.fillStyle = glow; c.fillRect(0, 0, W, hz);
    c.fillStyle = '#eef5f4'; c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fill();
    c.fillStyle = 'rgba(16,30,38,.95)'; c.beginPath(); c.moveTo(0, hz); for (let x = 0; x <= W; x += 20) c.lineTo(x, hz - 18 - 22 * Math.sin(x * .004 + 1) - 12 * Math.sin(x * .013)); c.lineTo(W, hz); c.fill();
    const wa = c.createLinearGradient(0, hz, 0, H); wa.addColorStop(0, '#1c3542'); wa.addColorStop(1, '#0e1b22'); c.fillStyle = wa; c.fillRect(0, hz, W, H - hz);
    energy = lerp(energy, Math.min(1.5, rings.reduce((a, g) => a + g.a, 0)), .08);
    for (let y = hz + 4; y < H; y += 5) { const d = (y - hz) / (H - hz), wob = Math.sin(y * .07 + t * 2.2) * (2 + energy * 26) * (.3 + d), wid = mr * (1.1 + d * 1.8) * (.6 + .4 * Math.sin(y * .31)), al = (.55 - d * .45) * (1 - Math.min(.6, energy * .4)); c.fillStyle = `rgba(232,241,242,${Math.max(0, al)})`; c.fillRect(mx - wid / 2 + wob, y, wid, 2); }
    c.lineWidth = 1.4; rings.forEach(g => { g.r += dt * 60; g.a *= Math.pow(.35, dt); c.strokeStyle = `rgba(200,230,232,${g.a})`; c.beginPath(); c.ellipse(g.x, g.y, g.r, g.r * .32, 0, 0, TAU); c.stroke(); }); rings = rings.filter(g => g.a > .02);
    const idle = t - lastMove; if (idle > 8 && t > nextDrop && !RM) { rings.push({ x: W * (.3 + Math.random() * .6), y: hz + (H - hz) * (.2 + Math.random() * .6), r: 1, a: .3 }); nextDrop = t + 5 + Math.random() * 5; }
    const fade = c.createLinearGradient(0, 0, W * .7, 0); fade.addColorStop(0, 'rgba(10,20,26,.55)'); fade.addColorStop(1, 'rgba(10,20,26,0)'); c.fillStyle = fade; c.fillRect(0, 0, W, H);
  }
  loop(hero, (t, dt) => { if (W !== cv.clientWidth || H !== cv.clientHeight) size(); draw(t, dt); }); draw(0, 0);
})();

/* ════ FIG 1: alarm ════ */
(() => {
  const o = mk('alarm', { mh: 320 }), btn = $('#al-play'), br = $('#al-breathe'), rd = $('#al-read'); let t = 0, busy = false;
  const rise = s => 70 + 45 * (1 - Math.exp(-(s - .4) / 1.2)), nat = s => s < .4 ? 70 : s < 6 ? rise(s) : 78 + (rise(6) - 78) * Math.exp(-(s - 6) / 45), hr = (s, b) => b && s > 20 ? 72 + (nat(20) - 72) * Math.exp(-(s - 20) / 12) : nat(s);
  const adr = s => s < .6 ? 0 : (1 - Math.exp(-(s - .6) / 1.5)) * Math.exp(-Math.max(0, s - 5) / 60);
  const cort = s => s < 10 ? 0 : Math.min(1, (s - 10) / 240) * .9;
  const br_ = (s, b) => s < .6 ? 14 : (b && s > 20 ? Math.max(6, 22 - (s - 20) * .8) : 22 - Math.max(0, s - 10) * .06);
  const EV = [[0, 'A shout. Your amygdala flags a threat before you\'ve consciously understood the words.'], [1, 'Under a second: the alarm reaches the hypothalamus, and nerves signal the adrenal glands.'], [3, 'Adrenaline floods in. Heart rate jumps, breathing quickens, muscles tense. You haven\'t decided anything yet.'], [10, 'The slow hormonal chain starts. Cortisol will keep rising for 20 to 30 minutes, long after the shout is over.'], [20, 'The threat has passed, but your body hasn\'t noticed. This is where calm is won or lost.'], [60, 'A minute later...'], [90, '']];
  o.draw = () => {
    const { c, W, H, sm } = o, b = br.checked; c.clearRect(0, 0, W, H); const X0 = sm ? 40 : 56, X1 = W - 16, Y0 = H - 40, Y1 = 18, sx = s => X0 + s / 90 * (X1 - X0);
    grid(c, X0, X1, [0, .25, .5, .75, 1], v => Y0 - v * (Y0 - Y1), v => ''); c.fillStyle = C.ax; c.font = fnt(500, 11, F.mono); [0, 15, 30, 45, 60, 75, 90].forEach(s => xt(c, s + 's', sx(s), X0, X1, Y0 + 18));
    const L = [['Heart rate', s => (hr(s, b) - 60) / 70, C.blush], ['Adrenaline', s => adr(s), C.sand], ['Breathing rate', s => (br_(s, b) - 4) / 24, C.aqua], ['Cortisol', s => cort(s), C.lav]];
    L.forEach(([nm, f, col], k) => { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); for (let s = 0; s <= t; s += .25) { const y = Y0 - clamp(f(s), 0, 1) * (Y0 - Y1); s ? c.lineTo(sx(s), y) : c.moveTo(sx(s), y); } c.stroke(); c.globalAlpha = .18; c.beginPath(); for (let s = t; s <= 90; s += .5) { const y = Y0 - clamp(f(s), 0, 1) * (Y0 - Y1); s === t ? c.moveTo(sx(s), y) : c.lineTo(sx(s), y); } c.stroke(); c.globalAlpha = 1; c.fillStyle = col; c.font = fnt(700, 12, F.ui); c.textAlign = 'left'; c.fillText(nm, X0 + 8 + (sm ? 0 : k * 120), sm ? Y1 + 12 + k * 15 : Y1 + 10); });
    const x = sx(t); dashed(c, x, Y1, x, Y0, 'rgba(232,241,242,.4)', 1, [3, 3]);
    if (b) { dashed(c, sx(20), Y1 + 20, sx(20), Y0, 'rgba(156,197,154,.6)', 1.5, [5, 4]); label(c, 'slow breathing starts', sx(20) + 6, Y1 + 34, C.leaf); }
    const ev = EV.filter(e => e[0] <= t).pop(); rd.innerHTML = t === 0 && !busy ? 'Press play.' : t >= 90 ? `After 90 seconds, heart rate is still about <b>${Math.round(hr(90, b))}</b> beats a minute${b ? ', much closer to resting thanks to the slow breathing.' : '. Without help, the body takes a long time to stand down.'} Cortisol is still rising.` : `<b>${Math.round(t)} s:</b> ${ev[1]} Heart rate ≈ ${Math.round(hr(t, b))}.`;
  };
  btn.addEventListener('click', () => { if (busy) return; busy = true; btn.disabled = true; tween(9000, k => { t = k * 90; o.draw(); }, () => { busy = false; btn.disabled = false; btn.textContent = '↺ Play again'; }); });
  br.addEventListener('change', () => { o.draw(); }); o.draw();
})();

/* ════ FIG 2: Yerkes–Dodson ════ */
(() => {
  const o = mk('yd', { mh: 300 }), rg = $('#r-ar'), rd = $('#yd-read'); let task = 0;
  segs('yd-task', v => { task = +v; o.draw(); });
  const perf = (a, k) => k ? Math.exp(-Math.pow((a - 65) / 30, 2)) : Math.exp(-Math.pow((a - 42) / 22, 2));
  o.draw = () => {
    const { c, W, H, sm } = o, a = +rg.value; $('#o-ar').textContent = a < 25 ? 'low' : a < 55 ? 'moderate' : a < 80 ? 'high' : 'extreme'; c.clearRect(0, 0, W, H);
    const X0 = sm ? 20 : 40, X1 = W - 20, Y0 = H - 40, Y1 = 20, sx = v => X0 + v / 100 * (X1 - X0), sy = v => Y0 - v * (Y0 - Y1);
    [[0, 'bored, flat'], [1, 'focused'], [2, 'anxious'], [3, 'panic']].forEach(([i, t]) => { c.fillStyle = ['rgba(185,180,232,.07)', 'rgba(156,197,154,.1)', 'rgba(233,201,154,.08)', 'rgba(240,166,160,.1)'][i]; c.fillRect(sx(i * 25), Y1, sx(25) - sx(0), Y0 - Y1); c.font = fnt(600, sm ? 11 : 13, F.ui); c.fillStyle = C.ax; c.textAlign = 'center'; c.fillText(t, sx(i * 25 + 12.5), Y0 + 20); });
    [0, 1].forEach(k => { c.strokeStyle = k === task ? C.aqua : 'rgba(232,241,242,.18)'; c.lineWidth = k === task ? 3.5 : 2; c.beginPath(); for (let v = 0; v <= 100; v++) { const y = sy(perf(v, k)); v ? c.lineTo(sx(v), y) : c.moveTo(sx(v), y); } c.stroke(); });
    c.font = fnt(600, 12, F.ui); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('performance ↑', X0 + 4, Y1 + 12); c.textAlign = 'right'; c.fillText('arousal →', X1, Y0 - 6);
    const p = perf(a, task), x = sx(a), y = sy(p); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill();
    label(c, Math.round(p * 100) + '% of your best', x + (x > W * .7 ? -12 : 12), y - 12, C.aqua, x > W * .7 ? 'right' : 'left');
    const best = task ? 65 : 42; rd.innerHTML = a > best + 15 ? `Too much arousal: you're past the peak, and performance is falling. <b>Bring it down</b> with a long exhale or two before you start.` : a < best - 15 ? 'Too little: flat and unfocused. A bit of energy would help: stand up, move, remind yourself why it matters.' : '<span class="g">The sweet spot.</span> Alert, engaged, still thinking clearly.';
  };
  rg.addEventListener('input', o.draw);
  const fromX = e => { const b = o.cv.getBoundingClientRect(), X0 = o.sm ? 20 : 40, X1 = o.W - 20; rg.value = Math.round(clamp((e.clientX - b.left - X0) / (X1 - X0) * 100, 0, 100)); o.draw(); };
  let down = false; o.cv.addEventListener('pointerdown', e => { down = true; fromX(e); }); addEventListener('pointermove', e => { if (down) fromX(e); }); addEventListener('pointerup', () => down = false);
  o.draw();
})();

/* ════ FIG 3: window of tolerance ════ */
(() => {
  const o = mk('win', { mh: 300 }), rS = $('#r-sleep'), rT = $('#r-tool'), rd = $('#win-read');
  const STR = [[90, .3, 'traffic'], [180, .34, 'harsh email'], [360, .3, 'tense meeting'], [570, .4, 'argument at home']];
  o.draw = () => {
    const { c, W, H, sm } = o, sl = +rS.value, tool = +rT.value; $('#o-sleep').textContent = sl + ' hours';
    const half = .14 + (sl - 4) * .035, mid = .5, top = mid + half, bot = mid - half, decay = [.006, .02, .035][tool], A = []; let a = .5, ru = 0;
    for (let m = 0; m <= 720; m++) { STR.forEach(([at, s]) => { if (m === at) { a += s * (1.25 - (sl - 4) * .06); ru = tool === 0 ? 1 : 0; } }); a += (.5 - a) * decay; if (tool === 0 && ru > 0 && m % 40 === 20) a += .08; A.push(a); }
    c.clearRect(0, 0, W, H); const X0 = sm ? 14 : 30, X1 = W - 16, Y0 = H - 40, Y1 = 16, sx = m => X0 + m / 720 * (X1 - X0), sy = v => Y0 - clamp(v, 0, 1.05) * (Y0 - Y1);
    c.fillStyle = 'rgba(240,166,160,.08)'; c.fillRect(X0, Y1, X1 - X0, sy(top) - Y1); c.fillStyle = 'rgba(156,197,154,.12)'; c.fillRect(X0, sy(top), X1 - X0, sy(bot) - sy(top)); c.fillStyle = 'rgba(185,180,232,.07)'; c.fillRect(X0, sy(bot), X1 - X0, Y0 - sy(bot));
    c.font = fnt(600, sm ? 11 : 13, F.ui); c.textAlign = 'left'; c.fillStyle = C.blush; c.fillText('hyperarousal: panic, anger', X0 + 6, Y1 + 14); c.textAlign = 'right'; c.fillStyle = C.leaf; c.fillText('window of tolerance', X1 - 6, sy(top) + 16); c.fillStyle = C.lav; c.fillText('hypoarousal: numb, shut down', X1 - 6, Y0 - 6);
    let out = 0; c.lineWidth = 3; for (let m = 1; m <= 720; m++) { const o_ = A[m] > top; if (o_) out++; c.strokeStyle = o_ ? C.blush : C.aqua; c.beginPath(); c.moveTo(sx(m - 1), sy(A[m - 1])); c.lineTo(sx(m), sy(A[m])); c.stroke(); }
    STR.forEach(([at, , nm]) => { c.fillStyle = C.ink; c.beginPath(); c.arc(sx(at), sy(A[at + 1]), 4, 0, TAU); c.fill(); if (!sm) { c.font = fnt(600, 12, F.ui); c.textAlign = 'center'; c.fillStyle = C.ax; c.fillText(nm, sx(at), sy(A[at + 2]) - 10); } });
    c.fillStyle = C.ax; c.font = fnt(500, 11, F.mono); ['8am', '11am', '2pm', '5pm', '8pm'].forEach((t, i) => xt(c, t, sx(i * 180), X0, X1, Y0 + 18));
    rd.innerHTML = `Time spent above the window: <b>${Math.round(out / 60 * 10) / 10} hours</b>. ${sl < 7 ? 'Short sleep narrows the window <i>and</i> makes each stressor hit harder.' : 'A decent night widens the window.'} ${tool === 0 ? '<span class="r">Ruminating keeps re-triggering the alarm long after each event.</span>' : tool === 2 ? '<span class="g">Breathing plus movement brings you back fastest.</span>' : 'Two minutes of slow breathing shortens each spike.'}`;
  };
  [rS, rT].forEach(i => i.addEventListener('input', o.draw)); o.draw();
})();

/* ════ FIG 4: heart and breath ════ */
(() => {
  const o = mk('rsa', { mh: 300 }), rg = $('#r-bpm'), rd = $('#rsa-read'); let ph = 0, tt = 0;
  o.draw = () => {
    const { c, W, H, sm } = o, b = +rg.value, A = 3 + 13 * Math.exp(-Math.pow((b - 6) / 3.2, 2)), base = 66 + Math.max(0, b - 10) * .9; $('#o-bpm').textContent = b + (Math.abs(b - 6) < .6 ? ' (resonance)' : '');
    c.clearRect(0, 0, W, H); const X0 = sm ? 40 : 56, X1 = W - 16, mid1 = H * .3, mid2 = H * .7, span = 30, sx = s => X0 + s / span * (X1 - X0);
    c.font = fnt(700, 12, F.ui); c.textAlign = 'left'; c.fillStyle = C.aqua; c.fillText('Breathing (in ↑ / out ↓)', X0, 18); c.fillStyle = C.blush; c.fillText('Heart rate', X0, H * .5 + 6);
    c.strokeStyle = C.aqua; c.lineWidth = 3; c.beginPath(); for (let s = 0; s <= span; s += .05) { const y = mid1 - Math.sin(TAU * b / 60 * (s + tt)) * H * .14; s ? c.lineTo(sx(s), y) : c.moveTo(sx(s), y); } c.stroke();
    const r = seeded(3); c.strokeStyle = C.blush; c.beginPath(); for (let s = 0; s <= span; s += .05) { const hrv = base + A * Math.sin(TAU * b / 60 * (s + tt) - .6) + (r() - .5) * 1.2, y = mid2 - (hrv - 70) * 4.2 * (H / 320); s ? c.lineTo(sx(s), y) : c.moveTo(sx(s), y); } c.stroke();
    c.fillStyle = C.ax; c.font = fnt(500, 11, F.mono); c.textAlign = 'right'; c.fillText(Math.round(base + A) + ' bpm', X0 - 6, mid2 - A * 4.2 * (H / 320) + 4); c.fillText(Math.round(base - A) + ' bpm', X0 - 6, mid2 + A * 4.2 * (H / 320) + 4);
    rd.innerHTML = `At ${b} breaths a minute, your heart rate swings by about <b>${Math.round(A * 2)} beats</b> with each breath. ${Math.abs(b - 6) < 1.2 ? '<span class="g">This is resonance: the heart and breath rhythms reinforce each other, and the calming brake is working hardest.</span>' : b > 12 ? 'Fast breathing keeps the swing small and the heart rate a little higher: the brake barely gets a turn.' : 'Getting closer. Try about six a minute.'}`;
  };
  rg.addEventListener('input', o.draw);
  loop(o.cv, (t, dt) => { tt += dt; o.draw(); }); o.draw();
})();

/* ════ FIG 5: breathing pacer ════ */
(() => {
  const o = mk('bp', { mh: 300 }), ph = $('#bp-phase'), cn = $('#bp-count'), cy = $('#bp-cycles'), go = $('#bp-go'), rd = $('#bp-read'); let mode = 'sigh', run = false, t0 = 0, cyc = 0, lastIdx = -1;
  const READ = { sigh: 'The fastest real-time calming tool known. Even one or two sighs help; five minutes a day (cyclic sighing) improved mood in the Stanford study.', box: 'Steady and easy to remember under pressure. The holds slow everything down; the counting occupies the mind.', '478': 'Popularised by the physician Andrew Weil as a wind-down before sleep. The long hold and longer exhale make it deeply relaxing, if a little hard at first.', res: 'Six breaths a minute: the resonance rate. The best choice for a longer session of five to twenty minutes.' };
  segs('bp-mode', v => { mode = v; run = false; go.textContent = 'Start'; cyc = 0; rd.innerHTML = READ[mode]; draw(0); });
  function state(el) { const P = PAT[mode], tot = P.reduce((a, p) => a + p[1], 0), k = el % tot; let acc = 0, s = .4; for (let i = 0; i < P.length; i++) { const [nm, d, tgt] = P[i]; if (k < acc + d) { const f = (k - acc) / d, prev = i ? P[i - 1][2] : P[P.length - 1][2]; return { nm, left: Math.ceil(acc + d - k), sc: lerp(prev, tgt, ease(f)), i, cyc: Math.floor(el / tot) }; } acc += d; } return { nm: '', left: 0, sc: .4, i: 0, cyc: 0 }; }
  function draw(el) {
    const { c, W, H } = o, s = run ? state(el) : { nm: 'Ready', left: '—', sc: .4, cyc: 0 }; c.clearRect(0, 0, W, H);
    const cx = W / 2, cyy = H / 2, R = Math.min(W, H) * .42;
    c.strokeStyle = 'rgba(143,211,209,.2)'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cyy, R, 0, TAU); c.stroke(); c.beginPath(); c.arc(cx, cyy, R * .4, 0, TAU); c.stroke();
    const rr = R * (.35 + s.sc * .6); const g = c.createRadialGradient(cx - rr * .3, cyy - rr * .3, rr * .1, cx, cyy, rr); g.addColorStop(0, '#e3f6f5'); g.addColorStop(.55, '#8fd3d1'); g.addColorStop(1, '#3f8f93'); c.fillStyle = g; c.shadowColor = 'rgba(143,211,209,.5)'; c.shadowBlur = 40; c.beginPath(); c.arc(cx, cyy, rr, 0, TAU); c.fill(); c.shadowBlur = 0;
    ph.textContent = s.nm; cn.textContent = s.left; cy.textContent = s.cyc + (s.cyc === 1 ? ' cycle' : ' cycles');
  }
  go.addEventListener('click', () => { run = !run; go.textContent = run ? 'Stop' : 'Start'; t0 = performance.now() / 1000; if (!run) draw(0); });
  loop(o.cv, t => { if (run) draw(t - t0); });
  o.draw = () => draw(run ? performance.now() / 1000 - t0 : 0); rd.innerHTML = READ[mode]; draw(0);
})();

/* ════ FIG 6: emotion wheel ════ */
(() => {
  const o = mk('wheel', { mh: 340 }), rd = $('#wheel-read');
  const D = [['Anger', '#f0a6a0', [['Frustrated', 'A goal is blocked.', 'Break the problem into the next small step, or step away for five minutes.'], ['Resentful', 'You feel treated unfairly, often over a long time.', 'Name the unfairness specifically; consider a calm, direct conversation.'], ['Irritated', 'Small, repeated annoyances, often worse when tired or hungry.', 'Check the basics: food, sleep, noise.'], ['Betrayed', 'Trust has been broken.', 'Slow down before responding; talk it through with someone you trust.']]],
    ['Fear', '#b9b4e8', [['Anxious', 'An uncertain threat in the future.', 'Plan the next concrete step; uncertainty shrinks with action.'], ['Panicky', 'The body\'s alarm is running hot.', 'Long exhales and grounding first; thinking comes after.'], ['Insecure', 'Doubting your worth or your place.', 'List evidence of your competence; ask what a friend would say.'], ['Dreading', 'Expecting something specific and unpleasant.', 'Schedule it, prepare for it, rehearse it.']]],
    ['Sadness', '#8db7e8', [['Disappointed', 'An expectation wasn\'t met.', 'Acknowledge it; then adjust the expectation or the plan.'], ['Lonely', 'A need for connection.', 'Reach out to one person today, even briefly.'], ['Grieving', 'A loss.', 'Allow it. Grief comes in waves; it isn\'t a problem to fix.'], ['Discouraged', 'Effort without visible results.', 'Shrink the goal so you can win again.']]],
    ['Shame', '#e9c99a', [['Embarrassed', 'Exposed in a small way.', 'It fades fast. Others notice far less than you think.'], ['Guilty', 'You acted against your values.', 'Repair it: apologise, make amends.'], ['Humiliated', 'Lowered in front of others.', 'Wait before responding; anger will push you to retaliate.'], ['Inadequate', 'Falling short of a standard.', 'Ask whose standard it is, and whether it\'s reasonable.']]],
    ['Overwhelm', '#9cc59a', [['Swamped', 'Too many demands at once.', 'Write them down, then pick just one.'], ['Overstimulated', 'Too much input.', 'Reduce noise and light; step outside.'], ['Pressured', 'Other people\'s expectations.', 'Clarify what is actually required, and by when.'], ['Stuck', 'No clear way forward.', 'Ask for help, or find the smallest possible next action.']]],
    ['Hurt', '#e8a0c8', [['Rejected', 'Excluded or turned down.', 'Separate the event from your worth; seek out people who value you.'], ['Dismissed', 'Your view was ignored.', 'Restate it calmly, once, or choose a better moment.'], ['Misunderstood', 'Your intent was misread.', 'Explain the intent, not just the action.'], ['Left out', 'Not included.', 'Ask; it\'s often an oversight, not a message.']]]];
  let ci = 0, wi = -1, seg = [];
  o.draw = () => {
    const { c, W, H } = o, cx = W / 2, cy = H / 2, R1 = Math.min(W, H) * .2, R2 = Math.min(W, H) * .47; c.clearRect(0, 0, W, H); seg = [];
    const a0 = -Math.PI / 2, step = TAU / 6;
    D.forEach(([nm, col, words], i) => { const s = a0 + i * step, e = s + step; c.fillStyle = col; c.globalAlpha = i === ci ? 1 : .55; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R1, s, e); c.closePath(); c.fill();
      words.forEach((w, j) => { const ws = s + j * step / 4, we = ws + step / 4, on = i === ci; c.globalAlpha = on ? (j === wi ? 1 : .75) : .18; c.beginPath(); c.arc(cx, cy, R2, ws, we); c.arc(cx, cy, R1 + 4, we, ws, true); c.closePath(); c.fill(); c.strokeStyle = '#16262f'; c.lineWidth = 2; c.stroke(); seg.push([i, j, ws, we]);
        c.globalAlpha = on ? 1 : .35; c.save(); const am = (ws + we) / 2; c.translate(cx + Math.cos(am) * (R1 + R2) / 2, cy + Math.sin(am) * (R1 + R2) / 2); let rot = am; if (Math.cos(am) < 0) rot += Math.PI; c.rotate(rot); c.fillStyle = '#16262f'; c.font = fnt(700, Math.max(10, R2 * .055), F.ui); c.textAlign = 'center'; c.fillText(w[0], 0, 4); c.restore(); });
      c.globalAlpha = 1; c.save(); const am = s + step / 2; c.translate(cx + Math.cos(am) * R1 * .6, cy + Math.sin(am) * R1 * .6); c.fillStyle = '#16262f'; c.font = fnt(800, Math.max(10, R1 * .15), F.ui); c.textAlign = 'center'; c.fillText(nm, 0, 4); c.restore(); });
    c.globalAlpha = 1; c.strokeStyle = '#16262f'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { const a = a0 + i * step; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * R2, cy + Math.sin(a) * R2); c.stroke(); }
    const [nm, , words] = D[ci]; rd.innerHTML = wi < 0 ? `<b>${nm}.</b> Now tap the word on the outer ring that fits most precisely.` : `<b>${words[wi][0]}</b> (a kind of ${nm.toLowerCase()}). What it usually signals: ${words[wi][1]} What tends to help: ${words[wi][2]}`;
  };
  o.cv.addEventListener('click', e => { const b = o.cv.getBoundingClientRect(), x = e.clientX - b.left - o.W / 2, y = e.clientY - b.top - o.H / 2, d = Math.hypot(x, y), R1 = Math.min(o.W, o.H) * .2, R2 = Math.min(o.W, o.H) * .47; let a = Math.atan2(y, x); if (a < -Math.PI / 2) a += TAU; if (d < R1) { ci = Math.floor((a + Math.PI / 2) / (TAU / 6)) % 6; wi = -1; } else if (d < R2) { const i = Math.floor((a + Math.PI / 2) / (TAU / 6)) % 6, j = Math.floor(((a + Math.PI / 2) % (TAU / 6)) / (TAU / 24)); ci = i; wi = j; } o.draw(); });
  o.cv.style.cursor = 'pointer'; o.draw();
})();

/* ════ FIG 7: grounding ════ */
(() => {
  const box = $('#ground'), rd = $('#ground-read'), R = [[5, 'see', 'Look around slowly. Shapes, colours, light.'], [4, 'feel', 'Your feet on the floor, fabric, the air on your skin.'], [3, 'hear', 'Near sounds, far sounds, your own breath.'], [2, 'smell', 'Or two smells you like, if nothing is in the air.'], [1, 'taste', 'Or one taste you can imagine clearly.']]; let row = 0;
  box.innerHTML = R.map(([n_, v, h], i) => `<div class="gr-row" data-r="${i}"><h5>${n_} things you can ${v}<small>${h}</small></h5><div class="gr-dots">${Array.from({ length: n_ }, () => '<button type="button" aria-label="noticed"></button>').join('')}</div></div>`).join('');
  function upd() { $$('.gr-row', box).forEach((r, i) => r.classList.toggle('dim', i !== row && row < 5)); rd.innerHTML = row >= 5 ? '<span class="g">Done.</span> Notice your breathing now, compared with a minute ago. Your attention is back in the room, which is where you actually are.' : `Notice ${R[row][0]} thing${R[row][0] > 1 ? 's' : ''} you can ${R[row][1]}. Tap a circle for each one.`; }
  $$('.gr-row', box).forEach((r, i) => $$('button', r).forEach(b => b.addEventListener('click', () => { if (i !== row) return; b.classList.add('on'); if ($$('button.on', r).length === R[i][0]) { row++; upd(); } })));
  upd();
})();

/* ════ FIG 8: progressive muscle relaxation ════ */
(() => {
  const o = mk('pmr', { mh: 380 }), part = $('#pmr-part'), cue = $('#pmr-cue'), go = $('#pmr-go');
  const P = [['Feet', 'Curl your toes hard', 0], ['Calves', 'Point your toes up toward your shins', 1], ['Thighs', 'Squeeze your thigh muscles', 2], ['Stomach', 'Tighten your stomach as if bracing', 3], ['Hands', 'Make tight fists', 4], ['Arms', 'Bend your elbows and tense your biceps', 5], ['Shoulders', 'Lift your shoulders up to your ears', 6], ['Face', 'Scrunch your eyes, clench your jaw', 7]];
  let run = false, t0 = 0, cur = -1, tense = false;
  const REG = (W, H) => { const cx = W / 2, s = H / 440; return [[cx, 410 * s, 46 * s, 14 * s], [cx, 350 * s, 36 * s, 34 * s], [cx, 275 * s, 44 * s, 40 * s], [cx, 200 * s, 46 * s, 30 * s], [cx, 235 * s, 110 * s, 16 * s], [cx, 170 * s, 100 * s, 26 * s], [cx, 120 * s, 70 * s, 14 * s], [cx, 62 * s, 30 * s, 34 * s]]; };
  o.draw = () => {
    const { c, W, H } = o, s = H / 440, cx = W / 2; c.clearRect(0, 0, W, H);
    c.fillStyle = 'rgba(232,241,242,.12)'; c.beginPath(); c.arc(cx, 62 * s, 32 * s, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(cx - 60 * s, 110 * s); c.quadraticCurveTo(cx, 96 * s, cx + 60 * s, 110 * s); c.lineTo(cx + 46 * s, 240 * s); c.lineTo(cx + 40 * s, 420 * s); c.lineTo(cx + 12 * s, 420 * s); c.lineTo(cx, 270 * s); c.lineTo(cx - 12 * s, 420 * s); c.lineTo(cx - 40 * s, 420 * s); c.lineTo(cx - 46 * s, 240 * s); c.closePath(); c.fill();
    c.lineWidth = 16 * s; c.lineCap = 'round'; c.strokeStyle = 'rgba(232,241,242,.12)'; c.beginPath(); c.moveTo(cx - 58 * s, 118 * s); c.lineTo(cx - 92 * s, 180 * s); c.lineTo(cx - 100 * s, 236 * s); c.moveTo(cx + 58 * s, 118 * s); c.lineTo(cx + 92 * s, 180 * s); c.lineTo(cx + 100 * s, 236 * s); c.stroke(); c.lineCap = 'butt';
    if (cur >= 0) { const [x, y, rx, ry] = REG(W, H)[cur]; const g = c.createRadialGradient(x, y, 2, x, y, Math.max(rx, ry) * 1.3); g.addColorStop(0, tense ? 'rgba(240,166,160,.85)' : 'rgba(143,211,209,.8)'); g.addColorStop(1, 'rgba(143,211,209,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx * 1.3, ry * 1.6, 0, 0, TAU); c.fill(); }
  };
  go.addEventListener('click', () => { run = !run; go.textContent = run ? 'Stop' : 'Start'; t0 = performance.now() / 1000; if (!run) { cur = -1; part.textContent = 'Ready'; cue.textContent = 'Press start, then get comfortable.'; o.draw(); } });
  loop(o.cv, t => { if (!run) return; const el = t - t0, k = Math.floor(el / 15); if (k >= P.length) { run = false; go.textContent = 'Again'; cur = -1; part.textContent = 'Done'; cue.textContent = 'Notice how your body feels now. Heavier, warmer, looser.'; o.draw(); return; } cur = k; const into = el - k * 15; tense = into < 5; part.textContent = P[k][0]; cue.textContent = tense ? `${P[k][1]}... hold (${Math.ceil(5 - into)})` : `Release. Let it go completely. Notice the difference (${Math.ceil(15 - into)})`; o.draw(); });
  o.draw();
})();

/* ════ FIG 9: heated conversation ════ */
(() => {
  const o = mk('thermo', { mh: 320 }), log = $('#talk-log'), opts = $('#talk-opts'); let temp = 70, round = 0;
  const R = [{ them: () => '"Is this YOUR car? I\'ve been stuck for twenty minutes! Do you people have no respect at all?"', o: [['"Calm down, it\'s been five minutes."', 18, '"Don\'t tell me to calm down!"'], ['"I\'m really sorry, that\'s mine. I\'ll move it right now."', -25, '"...Fine. But this keeps happening."'], ['"You\'re not the only one who lives here, you know."', 25, '"Unbelievable. I\'m calling the society office."'], ['(Move the car without saying anything.)', -8, '"Not even an apology?"']] },
    { them: t => t > 60 ? '"Every single week! I was late for work twice because of you!"' : '"I was late for work last Tuesday because of this, you know."', o: [['"That sounds really frustrating, being made late for work. I didn\'t realise."', -22, '"...Yes. It is frustrating."'], ['"It\'s not that big a deal."', 18, '"Not a big deal? For you, maybe!"'], ['"Let me give you my number, so you can call me if it ever happens again."', -15, '"Okay. That would help."'], ['"Whatever."', 22, '"Wow."']] },
    { them: t => t > 55 ? '"So what are you going to do about it?"' : '"Right. Well, thanks for moving it."', o: [['"I\'ll park on the other side from now on. Thanks for telling me."', -15, '"Thank you. Sorry I shouted."'], ['"Are we done here?"', 12, '(They walk off, still muttering.)'], ['"Have a good evening."', -5, '"You too."']] }];
  o.draw = () => { const { c, W, H } = o, cx = W / 2, top = 20, bot = H - 50, f = temp / 100; c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(232,241,242,.12)'; c.beginPath(); c.roundRect ? c.roundRect(cx - 14, top, 28, bot - top, 14) : c.rect(cx - 14, top, 28, bot - top); c.fill(); c.beginPath(); c.arc(cx, bot + 14, 24, 0, TAU); c.fill(); const col = temp > 65 ? C.blush : temp > 40 ? C.sand : C.aqua; c.fillStyle = col; const lv = bot - (bot - top) * f; c.fillRect(cx - 8, lv, 16, bot - lv + 10); c.beginPath(); c.arc(cx, bot + 14, 17, 0, TAU); c.fill(); c.fillStyle = C.ink; c.font = fnt(800, 14, F.ui); c.textAlign = 'center'; c.fillText(Math.round(temp) + '°', cx, top - 4); };
  const add = (cls, t) => { const d = document.createElement('div'); d.className = 'msg ' + cls; d.textContent = t; log.appendChild(d); log.scrollTop = log.scrollHeight; };
  function show() {
    if (round >= R.length) { add('note', temp < 35 ? 'You cooled it right down. Same parked car, same angry neighbour, completely different evening: apology, labelling their frustration and a concrete fix.' : temp < 60 ? 'Not bad: it ended without a fight. Notice which replies cooled things and which heated them.' : 'That one boiled over. Every reply that defended you or dismissed them added heat. Try again.'); opts.innerHTML = '<button type="button" id="talk-again">↺ Try again</button>'; $('#talk-again').onclick = () => { temp = 70; round = 0; log.innerHTML = ''; o.draw(); show(); }; return; }
    add('them', R[round].them(temp)); opts.innerHTML = R[round].o.map((op, i) => `<button type="button" data-i="${i}">${esc(op[0])}</button>`).join('');
    $$('button', opts).forEach(b => b.addEventListener('click', () => { const op = R[round].o[+b.dataset.i]; add('me', op[0]); const from = temp; temp = clamp(temp + op[1], 5, 98); tween(600, k => { o.draw(); }, () => o.draw()); setTimeout(() => { add('them', op[2]); round++; setTimeout(show, 500); }, 450); opts.innerHTML = ''; }));
  }
  o.draw(); show();
})();

/* ════ FIG 10: dichotomy of control ════ */
(() => {
  const box = $('#ctrl-sort'), rd = $('#ctrl-read');
  const I = [['The traffic jam', 0], ['Whether you message ahead to say you\'ll be late', 1], ['What time the meeting started', 0], ['Your breathing right now', 1], ['What your boss thinks of you', 0], ['How you use the time in the car', 1], ['Whether that driver lets you in', 0], ['Your tone when you arrive', 1], ['The weather', 0], ['Leaving earlier next time', 1]];
  const pl = I.map(() => -1);
  function draw() {
    const pool = I.map((it, i) => [it, i]).filter(([, i]) => pl[i] < 0), done = pool.length === 0;
    const chip = (i, inCol) => { const [t, ans] = I[i]; return `<span class="cs-item${inCol && done && pl[i] !== ans ? ' wrong' : ''}">${esc(t)}${inCol ? '' : `<span class="bt"><button type="button" data-i="${i}" data-v="1">Up to me</button><button type="button" data-i="${i}" data-v="0">Not up to me</button></span>`}</span>`; };
    box.innerHTML = `<div class="cs-pool">${pool.map(([, i]) => chip(i, false)).join('')}</div><div class="cs-cols"><div class="cs-col in"><h5>Up to me</h5>${I.map((_, i) => pl[i] === 1 ? chip(i, true) : '').join('')}</div><div class="cs-col out"><h5>Not up to me</h5>${I.map((_, i) => pl[i] === 0 ? chip(i, true) : '').join('')}</div></div>`;
    $$('button[data-i]', box).forEach(b => b.addEventListener('click', () => { pl[+b.dataset.i] = +b.dataset.v; draw(); }));
    const wrong = I.filter((it, i) => pl[i] >= 0 && pl[i] !== it[1]).length;
    rd.innerHTML = !done ? `Sorted ${I.length - pool.length} of ${I.length}.` : wrong ? `${wrong} item${wrong > 1 ? 's' : ''} outlined in pink belong in the other column. (What your boss thinks is something you can <i>influence</i>, through your actions, but not control.)` : '<span class="g">All sorted.</span> Look at the left column: messaging ahead, your breathing, your tone, how you use the time. That\'s the whole list of useful things to do. Everything on the right, you can stop rehearsing.';
  }
  draw();
})();

/* ════ FIG 11: catastrophe ladder ════ */
(() => {
  const o = mk('catbar', { mh: 150 }), box = $('#cat'), rd = $('#cat-read');
  const S = [['"Can we talk tomorrow?" means something bad', 40], ['…and it\'s about my performance', 50], ['…and I get fired', 15], ['…and I can\'t find another job for a year', 15], ['…and I lose my flat', 25]];
  box.innerHTML = S.map(([t, v], i) => `<div class="cat-row"><i>${i + 1}</i><span>${esc(t)}</span><input type="range" min="1" max="100" step="1" value="${v}" data-i="${i}" aria-label="likelihood"><output>${v}%</output></div>`).join('');
  const ins = $$('input', box);
  o.draw = () => {
    const { c, W, H, sm } = o, p = ins.map(i => +i.value / 100); ins.forEach((el, i) => el.nextElementSibling.textContent = el.value + '%');
    const cum = []; p.reduce((a, b) => { const v = a * b; cum.push(v); return v; }, 1);
    c.clearRect(0, 0, W, H); const X0 = 14, X1 = W - 14, bw = (X1 - X0) / 5, Y0 = H - 26, Y1 = 14;
    cum.forEach((v, i) => { const h = Math.max(2, Math.sqrt(v) * (Y0 - Y1)), x = X0 + i * bw + bw * .15; c.fillStyle = i === 4 ? C.aqua : 'rgba(143,211,209,.35)'; c.fillRect(x, Y0 - h, bw * .7, h); c.font = fnt(600, sm ? 11 : 13, F.mono); c.fillStyle = C.ink; c.textAlign = 'center'; c.fillText(v >= .01 ? (v * 100).toFixed(v < .1 ? 1 : 0) + '%' : (v * 100).toFixed(2) + '%', x + bw * .35, Y0 - h - 6); c.fillStyle = C.ax; c.fillText('step ' + (i + 1), x + bw * .35, Y0 + 16); });
    const f = cum[4], oneIn = Math.round(1 / f);
    rd.innerHTML = `Each step feels likely on its own. Together, the full disaster has roughly a <b>${(f * 100).toFixed(f < .01 ? 2 : 1)}%</b> chance: about <b>1 in ${oneIn.toLocaleString('en-IN')}</b>. Meanwhile the most likely outcome of "can we talk?" is a normal conversation. Your mind didn't lie exactly; it just multiplied badly.`;
  };
  ins.forEach(i => i.addEventListener('input', o.draw)); o.draw();
})();

/* ════ FIG 12: Hudson ════ */
(() => {
  const o = mk('hud', { mh: 260 }), card = $('#hud-card');
  const M = [[0, '15:24:56', 'Cleared for takeoff', 'Flight 1549 departs LaGuardia for Charlotte with 150 passengers and five crew.', '', ''],
    [135, '≈15:27:10', 'Birds, then silence', 'At about 2,800 feet the plane flies into a flock of Canada geese. Both engines lose thrust. Sullenberger takes the controls; Skiles starts the engine-restart checklist.', 'My aircraft.', 'Divide the work instantly: one flies, one troubleshoots.'],
    [157, '≈15:27:33', 'Mayday', 'Sullenberger radios departure control.', 'Hit birds. We\'ve lost thrust in both engines. We\'re turning back towards LaGuardia.', 'Short, factual, no drama. Clear words help everyone else stay calm too.'],
    [189, '≈15:28:05', 'An honest assessment', 'The controller offers a runway at LaGuardia. Sullenberger judges the plane is too low and slow to reach it.', 'We\'re unable. We may end up in the Hudson.', 'He doesn\'t commit to the hopeful option just because it\'s hopeful.'],
    [230, '≈15:28:50', 'Teterboro?', 'The controller suggests Teterboro airport in New Jersey. Sullenberger considers it, and rejects it.', '', 'Consider alternatives, quickly, then decide.'],
    [272, '≈15:29:30', 'The decision', 'He commits to the river.', 'We\'re gonna be in the Hudson.', 'Once decided, no more second-guessing: all attention on executing.'],
    [306, '≈15:30:00', '"Brace for impact"', 'The cabin crew start their commands: brace, heads down. Skiles calls out airspeed and altitude.', 'Brace for impact.', 'Trained procedures run while the body is flooded with adrenaline.'],
    [347, '≈15:30:45', 'Splashdown', 'The A320 touches down on the river, nose slightly up, wings level. Passengers evacuate onto the wings and rafts; ferries arrive within minutes. All 155 survive.', '', 'About three and a half minutes from bird strike to water.']];
  let k = 1;
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const X0 = sm ? 14 : 30, X1 = W - 16, Y0 = H - 34, Y1 = 26, T = 360, sx = s => X0 + s / T * (X1 - X0), alt = s => s < 60 ? s / 60 * 400 : s < 135 ? 400 + (s - 60) / 75 * 2400 : s < 160 ? 2800 + (s - 135) * 4 : Math.max(0, 2900 - (s - 160) / (347 - 160) * 2900), sy = a => Y0 - a / 3200 * (Y0 - Y1);
    c.fillStyle = 'rgba(143,211,209,.08)'; c.fillRect(X0, Y0 - 6, X1 - X0, 6); c.font = fnt(600, 12, F.ui); c.fillStyle = C.ax; c.textAlign = 'right'; c.fillText('the Hudson', X1, Y0 + 18); c.textAlign = 'left'; c.fillText('altitude (approx.)', X0, Y1 - 8);
    c.strokeStyle = 'rgba(232,241,242,.2)'; c.lineWidth = 2; c.beginPath(); for (let s = 0; s <= 347; s += 2) { const y = sy(alt(s)); s ? c.lineTo(sx(s), y) : c.moveTo(sx(s), y); } c.stroke();
    const tk = M[k][0]; c.strokeStyle = C.aqua; c.lineWidth = 3; c.beginPath(); for (let s = 0; s <= tk; s += 2) { const y = sy(alt(s)); s ? c.lineTo(sx(s), y) : c.moveTo(sx(s), y); } c.stroke();
    if (tk >= 135) { c.fillStyle = 'rgba(240,166,160,.1)'; c.fillRect(sx(135), Y1, sx(Math.min(tk, 347)) - sx(135), Y0 - Y1); }
    M.forEach((m, i) => { const x = sx(m[0]), y = sy(alt(m[0])); c.fillStyle = i <= k ? (i === k ? '#fff' : C.aqua) : 'rgba(232,241,242,.25)'; c.beginPath(); c.arc(x, y, i === k ? 7 : 4.5, 0, TAU); c.fill(); });
    const [, tm, h, d, q, l] = M[k]; card.innerHTML = `<span class="t">${tm}</span><h5>${esc(h)}</h5>${esc(d)}${q ? `<q>${esc(q)}</q>` : ''}${l ? `<span class="lesson">${esc(l)}</span>` : ''}`;
    $('#hud-prev').disabled = k === 0; $('#hud-next').disabled = k === M.length - 1;
  };
  $('#hud-prev').addEventListener('click', () => { k = Math.max(0, k - 1); o.draw(); }); $('#hud-next').addEventListener('click', () => { k = Math.min(M.length - 1, k + 1); o.draw(); });
  o.draw();
})();

/* ════ FIG 13: caffeine ════ */
(() => {
  const o = mk('caf', { mh: 300 }), r1 = $('#r-c1'), r2 = $('#r-c2'), rh = $('#r-hl'), c2 = $('#caf-2'), rd = $('#caf-read'), DOSE = 95;
  const tm = x => { const h = Math.floor(x) % 24, m = Math.round((x % 1) * 60); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 || h === 24 ? 'am' : 'pm'}`; };
  o.draw = () => {
    const { c, W, H, sm } = o, t1 = +r1.value, t2 = +r2.value, hl = +rh.value, two = c2.checked; $('#o-c1').textContent = tm(t1); $('#o-c2').textContent = tm(t2); $('#o-hl').textContent = hl + ' hours';
    const amt = t => { let a = 0; [[t1, 1], [t2, two]].forEach(([s, on]) => { if (on && t >= s) { const ab = Math.min(1, (t - s) / .75); a += DOSE * ab * Math.pow(.5, Math.max(0, t - s - .75) / hl); } }); return a; };
    c.clearRect(0, 0, W, H); const X0 = sm ? 46 : 60, X1 = W - 16, Y0 = H - 38, Y1 = 18, T0 = 6, T1 = 26, sx = t => X0 + (t - T0) / (T1 - T0) * (X1 - X0), mx = 200, sy = v => Y0 - v / mx * (Y0 - Y1);
    grid(c, X0, X1, [0, 50, 100, 150, 200], sy, v => v + 'mg');
    c.fillStyle = C.ax; c.font = fnt(500, 11, F.mono); for (let t = 6; t <= 26; t += sm ? 4 : 2) xt(c, tm(t % 24).replace(':00', ''), sx(t), X0, X1, Y0 + 18);
    const bed = 23; c.fillStyle = 'rgba(185,180,232,.1)'; c.fillRect(sx(bed), Y1, X1 - sx(bed), Y0 - Y1); c.font = fnt(600, 12, F.ui); c.fillStyle = C.lav; c.textAlign = 'left'; c.fillText('bedtime 11 pm', sx(bed) + 6, Y1 + 14);
    c.fillStyle = 'rgba(233,201,154,.18)'; c.beginPath(); c.moveTo(sx(T0), Y0); for (let t = T0; t <= T1; t += .1) c.lineTo(sx(t), sy(amt(t))); c.lineTo(sx(T1), Y0); c.fill(); c.strokeStyle = C.sand; c.lineWidth = 3; c.beginPath(); for (let t = T0; t <= T1; t += .1) { const y = sy(amt(t)); t === T0 ? c.moveTo(sx(t), y) : c.lineTo(sx(t), y); } c.stroke();
    const b = amt(bed); c.fillStyle = '#fff'; c.beginPath(); c.arc(sx(bed), sy(b), 6, 0, TAU); c.fill(); label(c, Math.round(b) + ' mg at bedtime', sx(bed) - 10, sy(b) - 12, C.sand, 'right');
    rd.innerHTML = `At 11 pm about <b>${Math.round(b)} mg</b> of caffeine is still circulating, roughly <b>${(b / DOSE).toFixed(1)} cups' worth</b>. ${b > 45 ? 'Enough to make falling asleep harder and sleep lighter, even if you don\'t feel wired.' : 'Low enough that it\'s unlikely to disturb most people\'s sleep.'} A common rule of thumb is no caffeine within about eight hours of bed.`;
  };
  [r1, r2, rh].forEach(i => i.addEventListener('input', o.draw)); c2.addEventListener('change', o.draw); o.draw();
})();

/* ════ FIG 14: thoughts passing ════ */
(() => {
  const o = mk('note', { mh: 360 }), go = $('#note-go'), rd = $('#note-read');
  const TH = ['Did I reply to that email?', 'What\'s for dinner?', 'I\'m bad at this', 'That thing I said in 2014', 'Is this working?', 'My back itches', 'I should call Mum', 'Am I breathing right?', 'Tomorrow\'s meeting…', 'I forgot to buy milk', 'This is boring', 'What did they mean by that?', 'Is my phone buzzing?', 'I need to sleep earlier', 'What if it goes wrong?', 'That song again'];
  let run = false, t0 = 0, bub = [], noted = 0, missed = 0, next = 0, idx = 0;
  o.draw = (t = 0) => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const cx = W / 2, cy = H / 2, el = run ? t - t0 : 0, br = (Math.sin(el * TAU / 11) + 1) / 2, R = Math.min(W, H) * (.12 + .06 * br);
    const g = c.createRadialGradient(cx, cy, 4, cx, cy, R); g.addColorStop(0, 'rgba(227,246,245,.95)'); g.addColorStop(1, 'rgba(63,143,147,.6)'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
    c.font = fnt(700, 14, F.ui); c.fillStyle = '#16262f'; c.textAlign = 'center'; c.fillText(run ? (br > .5 ? 'breathe in' : 'breathe out') : 'rest here', cx, cy + 5);
    bub.forEach(b => { c.globalAlpha = b.pop ? Math.max(0, 1 - b.pop) : Math.min(1, b.age * 2) * (b.age > 7 ? Math.max(0, 1 - (b.age - 7)) : 1); c.font = fnt(600, sm ? 12 : 14, F.ui); const w = c.measureText(b.t).width + 26; b.w = w; c.fillStyle = b.pop ? 'rgba(156,197,154,.9)' : 'rgba(232,241,242,.92)'; c.beginPath(); c.roundRect ? c.roundRect(b.x - w / 2, b.y - 17, w, 34, 17) : c.rect(b.x - w / 2, b.y - 17, w, 34); c.fill(); c.fillStyle = '#16262f'; c.fillText(b.pop ? 'noted' : b.t, b.x, b.y + 5); c.globalAlpha = 1; });
    if (run) { const left = Math.max(0, 60 - el); c.font = fnt(500, 13, F.mono); c.fillStyle = C.ax; c.textAlign = 'right'; c.fillText(Math.ceil(left) + 's', W - 14, 22); }
  };
  o.cv.addEventListener('click', e => { if (!run) return; const b = o.cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; const hit = bub.find(q => !q.pop && Math.abs(q.x - x) < (q.w || 120) / 2 && Math.abs(q.y - y) < 20); if (hit) { hit.pop = .001; noted++; } });
  go.addEventListener('click', () => { run = true; t0 = performance.now() / 1000; bub = []; noted = 0; missed = 0; next = t0 + 2; go.disabled = true; rd.innerHTML = 'Rest your attention on the circle. Tap thoughts when you notice them.'; });
  loop(o.cv, (t, dt) => {
    if (run) { const el = t - t0; if (t > next && el < 54) { const side = Math.random() < .5 ? -1 : 1; bub.push({ t: TH[idx++ % TH.length], x: o.W / 2 + side * o.W * (.18 + Math.random() * .2), y: o.H * (.15 + Math.random() * .7), vx: side * (6 + Math.random() * 8), vy: -4 + Math.random() * 8, age: 0 }); next = t + 2.8 + Math.random() * 2.8; }
      bub.forEach(b => { b.age += dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.pop) b.pop += dt * 1.5; }); missed += bub.filter(b => !b.pop && b.age > 8).length; bub = bub.filter(b => (b.pop ? b.pop < 1 : b.age < 8));
      if (el >= 60) { run = false; go.disabled = false; go.textContent = 'Again'; bub = []; rd.innerHTML = `You noted <b>${noted}</b> thought${noted === 1 ? '' : 's'}${missed ? `, and ${missed} drifted past unnoticed` : ''}. In real meditation the bubbles are invisible, so you only notice them after you've been pulled away. That moment of noticing, and returning, is the whole exercise. Each one is a repetition.`; } }
    o.draw(t);
  });
  o.draw();
})();

/* ════ FIG 15: calm card ════ */
(() => {
  const box = $('#kit'), out = $('#card-out');
  const TOOLS = ['Three physiological sighs', 'Say "I am excited"', 'Pause, slow my voice, ask a question', 'Name the feeling precisely', '5-4-3-2-1 grounding', 'Cold water on my face', 'Sort: up to me / not up to me', 'Check the real odds of the worst case', 'Resonance breathing, 5 minutes', 'Tense and release, head to toe', 'Walk for ten minutes'];
  const SIT = [['Before a presentation or interview', 1, true], ['In an argument', 2, true], ['Stuck in traffic, running late', 6, true], ['Lying awake, mind racing', 8, false], ['After bad news, imagining the worst', 7, false], ['Panic rising', 4, false]];
  const st = SIT.map(s => [s[2], s[1]]);
  box.innerHTML = SIT.map(([s], i) => `<div class="kit-row"><label><input type="checkbox" data-i="${i}"${st[i][0] ? ' checked' : ''}> ${esc(s)}</label><select data-i="${i}" aria-label="Tool for ${esc(s)}">${TOOLS.map((t, j) => `<option value="${j}"${j === st[i][1] ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></div>`).join('');
  function draw() { $$('.kit-row', box).forEach((r, i) => r.classList.toggle('off', !st[i][0])); const rows = SIT.map((s, i) => st[i][0] ? `<li><span>${esc(s[0])}</span><b>${esc(TOOLS[st[i][1]])}</b></li>` : '').join(''); out.innerHTML = `<p class="sub3">My calm card</p><h5>When this happens, I'll do this.</h5><ul>${rows || '<li><span>Tick a situation above.</span><b></b></li>'}</ul><p class="always">Always, first: breathe out slowly.</p>`; }
  $$('input[type=checkbox]', box).forEach(el => el.addEventListener('change', () => { st[+el.dataset.i][0] = el.checked; draw(); }));
  $$('select', box).forEach(el => el.addEventListener('change', () => { st[+el.dataset.i][1] = +el.value; draw(); }));
  $('#kit-print').addEventListener('click', () => window.print());
  draw();
})();
})();
