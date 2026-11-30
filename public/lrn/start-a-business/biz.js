/* lrn · No.27 · Open for Business */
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


const C = { bg: '#24362f', grid: 'rgba(243,239,230,.08)', grid2: 'rgba(243,239,230,.22)', ax: '#a8b8ae', ink: '#f3efe6', mute: '#6d8277', y: '#ffd166', p: '#ff8fa3', m: '#7ae0b4', s: '#8ecae6', o: '#ffa45c', v: '#c7a6ff', tom: '#e2513a' };
const F = { ui: '"Instrument Sans", system-ui, sans-serif', mono: '"DM Mono", ui-monospace, monospace', hand: 'Kalam, cursive', disp: 'Unbounded, sans-serif' };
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
function label(c, txt, x, y, col, align = 'left', bg = 'rgba(29,43,38,.92)') { c.font = fnt(600, 12); const w = c.measureText(txt).width; let lx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; c.fillStyle = bg; c.fillRect(lx - 5, y - 13, w + 10, 19); c.fillStyle = col; c.textAlign = 'left'; c.fillText(txt, lx, y + 1); }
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
const ledger = $('#ledger'), lgCash = $('#lg-cash'), lgNote = $('#lg-note'), cashSecs = $$('section[data-cash]'); let lgVal = 300000, lgTarget = 300000, lgSec = null;
let lgT; function setLedger(sec) { if (sec === lgSec) return; lgSec = sec; ledger.classList.add('flash'); clearTimeout(lgT); lgT = setTimeout(() => ledger.classList.remove('flash'), 3200); const v = +sec.dataset.cash; lgNote.textContent = sec.dataset.note; if (v !== lgTarget) { lgCash.classList.remove('up', 'dn'); void lgCash.offsetWidth; lgCash.classList.add(v > lgTarget ? 'up' : 'dn'); const from = lgVal; lgTarget = v; tween(700, t => { lgVal = Math.round(lerp(from, v, ease(t))); lgCash.textContent = inr(lgVal); }); } }
const dimEls = $$('.fig, .photo, .pcard, .tbl-wrap, .story-card, .gallery-2');
let lastY = 0;
function onScroll() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight; prog.style.width = (h > 0 ? y / h * 100 : 0) + '%'; mast.classList.toggle('solid', y > hh - 80); if (y > hh && y > lastY + 4) mast.classList.add('hide'); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y;
  const mid = innerHeight * .45; let ci = -1; tocItems.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) ci = i; }); tocLinks.forEach((a, i) => a.classList.toggle('cur', i === ci));
  const inStory = y > hh * .7 && y < h - 200; ledger.hidden = !inStory; let cs = null; cashSecs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .55) cs = s; }); if (cs) setLedger(cs);
  if (inStory) { const lr = ledger.getBoundingClientRect(); ledger.classList.toggle('dim', dimEls.some(el => { const r = el.getBoundingClientRect(); return r.left < lr.right && r.right > lr.left && r.top < lr.bottom && r.bottom > lr.top; })); }
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();
$$('.prose > p, .prose > h3, .photo, .pcard, .fig, .terms > div, .two-up > div, .order li, .callout, .story-card, .formula, .tbl-wrap').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .04 });
$$('.rv').forEach(el => io.observe(el));
const lb = $('#lightbox');
$$('.zoomable img').forEach(img => img.addEventListener('click', () => { $('img', lb).src = img.src; $('p', lb).textContent = (img.closest('figure').querySelector('figcaption')?.textContent || '').replace('Tap to enlarge', '').trim(); lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true);
addEventListener('keydown', e => { if (e.key === 'Escape') { lb.hidden = true; closeToc(); } });

/* ════ hero: neon + street glow ════ */
(() => {
  const cv = $('#glow'), c = cv.getContext('2d'), sign = $('#sign'); let W = 0, H = 0;
  function size() { const dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); addEventListener('resize', size);
  const r = seeded(27), bok = Array.from({ length: 34 }, () => ({ x: r(), y: .25 + r() * .7, rad: 8 + r() * 46, a: .05 + r() * .12, hue: [40, 20, 350, 180][Math.floor(r() * 4)], sp: (r() - .5) * .006, ph: r() * TAU }));
  let on = 0;
  setTimeout(() => { sign.classList.add('flick'); setTimeout(() => { sign.classList.add('on'); sign.classList.remove('flick'); }, RM ? 0 : 1600); }, RM ? 0 : 500);
  if (!RM) setInterval(() => { if (!sign.classList.contains('on')) return; sign.classList.add('flick'); setTimeout(() => sign.classList.remove('flick'), 1600); }, 11000);
  function draw(t) {
    c.clearRect(0, 0, W, H); on = lerp(on, sign.classList.contains('on') ? 1 : 0, .06);
    bok.forEach(b => { b.x = (b.x + b.sp * .016 + 1) % 1; const al = b.a * (.75 + .25 * Math.sin(t + b.ph)); const g = c.createRadialGradient(b.x * W, b.y * H, 0, b.x * W, b.y * H, b.rad); g.addColorStop(0, `hsla(${b.hue},90%,65%,${al})`); g.addColorStop(1, `hsla(${b.hue},90%,65%,0)`); c.fillStyle = g; c.beginPath(); c.arc(b.x * W, b.y * H, b.rad, 0, TAU); c.fill(); });
    const sr = sign.getBoundingClientRect(), hr = hero.getBoundingClientRect(), sx = sr.left + sr.width / 2 - hr.left, sy = sr.top + sr.height / 2 - hr.top;
    if (sr.width && on > .02) { const g = c.createRadialGradient(sx, sy, 10, sx, sy, sr.width * 1.4); g.addColorStop(0, `rgba(255,59,92,${.28 * on})`); g.addColorStop(1, 'rgba(255,59,92,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      const fy = H * .96, g2 = c.createRadialGradient(sx, fy, 4, sx, fy, sr.width * .9); g2.addColorStop(0, `rgba(255,59,92,${.22 * on})`); g2.addColorStop(1, 'rgba(255,59,92,0)'); c.save(); c.translate(0, fy); c.scale(1, .22); c.translate(0, -fy); c.fillStyle = g2; c.fillRect(0, 0, W, H * 2); c.restore(); }
  }
  loop(hero, t => { if (W !== cv.clientWidth || H !== cv.clientHeight) size(); draw(t); });
  draw(0);
})();

/* ════ FIG 1: idea scorecard ════ */
(() => {
  const o = mk('idea', { mh: 300 }), sl = $('#idea-sl'), rd = $('#idea-read');
  const K = [['Pain', 'How much does the problem hurt?'], ['Frequency', 'How often does it come up?'], ['Will pay', 'Do people already spend money on it?'], ['Your edge', 'Why are you well placed?'], ['Reachable', 'Can you reach customers cheaply?'], ['Cheap to start', 'Can you test it for little money?']];
  const P = [[3, 3, 4, 4, 5, 5], [3, 4, 3, 3, 3, 1], [2, 2, 2, 3, 2, 3], [3, 3, 3, 3, 3, 3]], NM = ['Celebration cheesecakes', 'A dessert café', 'A baking-class app', 'Your idea'];
  let cur = 0; const vals = P.map(a => a.slice());
  sl.innerHTML = K.map(([k, h], i) => `<div class="isl"><label for="is${i}">${k}</label><input type="range" id="is${i}" min="1" max="5" step="1"><output id="io${i}"></output><small>${h}</small></div>`).join('');
  const ins = K.map((_, i) => $('#is' + i));
  function sync() { ins.forEach((el, i) => { el.value = vals[cur][i]; $('#io' + i).textContent = vals[cur][i]; }); o.draw(); }
  ins.forEach((el, i) => el.addEventListener('input', () => { vals[cur][i] = +el.value; $('#io' + i).textContent = el.value; o.draw(); }));
  segs('idea-pick', v => { cur = +v; sync(); });
  o.draw = () => {
    const { c, W, H } = o, cx = W / 2, cy = H / 2 + 6, R = Math.min(W, H) / 2 - 58, v = vals[cur], ang = i => -Math.PI / 2 + i * TAU / 6;
    c.clearRect(0, 0, W, H);
    for (let k = 1; k <= 5; k++) { c.beginPath(); for (let i = 0; i < 6; i++) { const a = ang(i), rr = R * k / 5; i ? c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : c.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } c.closePath(); c.strokeStyle = k === 5 ? C.grid2 : C.grid; c.lineWidth = 1; c.stroke(); }
    for (let i = 0; i < 6; i++) { const a = ang(i); c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.strokeStyle = C.grid; c.stroke(); c.font = fnt(400, 17, F.hand); c.fillStyle = C.ink; const al = Math.abs(Math.cos(a)) < .2 ? 'center' : Math.cos(a) > 0 ? 'left' : 'right', tw = c.measureText(K[i][0]).width; let lx = cx + Math.cos(a) * (R + 10); if (al === 'right') lx = Math.max(lx, tw + 4); if (al === 'left') lx = Math.min(lx, W - tw - 4); c.textAlign = al; c.fillText(K[i][0], lx, cy + Math.sin(a) * (R + 14) + 5); }
    const mn = Math.min(...v); c.beginPath(); v.forEach((x, i) => { const a = ang(i), rr = R * x / 5; i ? c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : c.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }); c.closePath(); c.fillStyle = 'rgba(255,209,102,.22)'; c.fill(); c.strokeStyle = C.y; c.lineWidth = 2.5; c.stroke();
    v.forEach((x, i) => { const a = ang(i), rr = R * x / 5; c.fillStyle = x === mn ? C.p : C.y; c.beginPath(); c.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, x === mn ? 6 : 4.5, 0, TAU); c.fill(); });
    const sc = Math.round(v.reduce((a, b) => a + b, 0) / 30 * 100), weak = K.filter((_, i) => v[i] === mn).map(k => k[0].toLowerCase());
    c.font = fnt(800, 26, F.disp); c.fillStyle = C.ink; c.textAlign = 'center'; c.fillText(sc, cx, cy + 9);
    const verdict = sc >= 75 ? 'Strong enough to test this week.' : sc >= 55 ? 'Promising, but fix the weak spots before spending much.' : 'Weak as it stands. Rethink it, or find a smaller version to test.';
    rd.innerHTML = `<b>${NM[cur]}: ${sc}/100.</b> ${verdict} Weakest link: <span class="r">${weak.join(', ')}</span>${mn <= 2 ? ', and a business is only as strong as its weakest link.' : '.'}`;
  };
  sync();
})();

/* ════ FIG 2: the mom test ════ */
(() => {
  const Q = [['"Would you buy a cheesecake from me?"', 0, 'An opinion about the future, asked by a friend. Almost everyone says yes to be kind.'], ['"When did you last buy a cake, and where from?"', 1, 'A specific fact about the past. It tells her who the real competition is.'], ['"How much did you spend on the last birthday cake you bought?"', 1, 'Real spending is the best guide to what people will pay.'], ['"Do you think people would pay ₹1,000 for a homemade cheesecake?"', 0, 'Asks them to guess about other people. Their guess is no better than hers.'], ['"What was annoying about ordering your last cake?"', 1, 'Finds real pain: late delivery, dry sponge, no custom message. That\'s where a new business fits.'], ['"Isn\'t it hard to find good cheesecake in Pune?"', 0, 'A leading question. It tells them the answer she wants.'], ['"If I made a sugar-free version, would you order every month?"', 0, 'A hypothetical promise. "Would you" questions produce optimistic fiction.'], ['"Who in your family decides where the cake comes from?"', 1, 'Finds the real buyer. The person who eats the cake isn\'t always the one who orders it.']];
  const box = $('#mom'), rd = $('#mom-read'); let right = 0, done = 0;
  box.innerHTML = Q.map((q, i) => `<div class="mq" data-i="${i}"><p>${esc(q[0])}</p><div class="bt"><button type="button" data-a="1">Useful</button><button type="button" data-a="0">Polite lie</button></div><div class="why"></div></div>`).join('');
  $$('.mq', box).forEach(el => $$('button', el).forEach(b => b.addEventListener('click', () => { if (el.classList.contains('done')) return; const q = Q[+el.dataset.i], ok = +b.dataset.a === q[1]; el.classList.add('done', q[1] ? 'ok' : 'bad'); $('.why', el).textContent = (ok ? 'Right. ' : 'Not quite. ') + (q[1] ? 'Useful: ' : 'Polite lie: ') + q[2]; right += ok; done++; upd(); })));
  function upd() { rd.innerHTML = done === 0 ? 'Tap <b>Useful</b> or <b>Polite lie</b> for each question.' : done < Q.length ? `${right} of ${done} right so far.` : `<b>${right} of ${Q.length}.</b> The useful questions all ask about specific things that already happened. The bad ones ask for opinions, predictions or agreement.`; }
  upd();
})();

/* ════ FIG 3: market ════ */
(() => {
  const o = mk('mkt', { mh: 330 }), I = ['hh', 'buy', 'freq', 'share'].map(k => $('#r-' + k)), rd = $('#mkt-read');
  o.draw = () => {
    const { c, W, H, sm } = o, [hh, buy, fr, sh] = I.map(i => +i.value), buyers = hh * buy / 100, cakes = buyers * fr, mine = cakes * sh / 100, perMo = mine / 12;
    $('#o-hh').textContent = num(hh); $('#o-buy').textContent = buy + '%'; $('#o-freq').textContent = fr; $('#o-share').textContent = sh + '%';
    c.clearRect(0, 0, W, H);
    const rows = [['Households in range', num(hh), 1], ['Buy celebration cakes', num(buyers), buyers / hh], ['Cakes they buy a year', num(cakes), .62], ['Cakes Meera could win a year', num(mine), .3], ['…per month', num(perMo), .16]];
    const top = 14, rh = (H - 28) / rows.length, maxW = W - (sm ? 24 : 40);
    rows.forEach(([lab, v, f], i) => { const w = Math.max(sm ? 120 : 160, maxW * (i === 0 ? 1 : i === 1 ? .55 + .45 * f : f + .1)), x = (W - w) / 2, y = top + i * rh;
      c.fillStyle = [C.s, C.m, C.y, C.o, C.p][i]; c.globalAlpha = .22 + i * .1; c.beginPath(); c.roundRect ? c.roundRect(x, y + 3, w, rh - 8, 10) : c.rect(x, y + 3, w, rh - 8); c.fill(); c.globalAlpha = 1;
      c.textAlign = 'center'; c.fillStyle = C.ink; c.font = fnt(800, sm ? 16 : 20, F.disp); c.fillText(v, W / 2, y + rh / 2 - (sm ? 0 : 2)); c.font = fnt(400, sm ? 14 : 16, F.hand); c.fillStyle = C.ax; c.fillText(lab, W / 2, y + rh / 2 + (sm ? 16 : 18)); });
    rd.innerHTML = `About <b>${num(perMo)} cakes a month</b>, roughly ${(perMo / 30).toFixed(1)} a day. At ₹999 each that's <b>${rs(perMo * 999)} a month</b> in sales, ${perMo * 999 > 150000 ? 'enough for a serious small business.' : perMo * 999 > 50000 ? 'enough to replace a modest salary once costs are covered.' : 'a nice side income, but probably not a full-time living.'} Each assumption here is something she can check: by asking, counting and selling.`;
  };
  I.forEach(i => i.addEventListener('input', o.draw)); o.draw();
})();

/* ════ FIG 4: unit economics ════ */
const GAS = 30, DELIV = 60;
(() => {
  const o = mk('unit', { mh: 320 }), I = ['price', 'ingr', 'pack', 'comm'].map(k => $('#r-' + k)), rd = $('#unit-read'); let app = false;
  segs('unit-ch', v => { app = v === '1'; o.draw(); });
  o.draw = () => {
    const { c, W, H, sm } = o, [P, ing, pk, cm] = I.map(i => +i.value); $('#o-price').textContent = inr(P); $('#o-ingr').textContent = inr(ing); $('#o-pack').textContent = inr(pk); $('#o-comm').textContent = cm + '%' + (app ? '' : ' (not used)');
    const parts = [['Ingredients', ing, C.o], ['Box', pk, C.s], ['Gas & power', GAS, C.v]]; if (app) parts.push(['App commission', P * cm / 100, C.p]); else parts.push(['Delivery', DELIV, C.s]);
    const contrib = P - parts.reduce((a, b) => a + b[1], 0);
    c.clearRect(0, 0, W, H); const n = parts.length + 2, X0 = sm ? 10 : 30, X1 = W - (sm ? 10 : 30), bw = (X1 - X0) / n, Y0 = H - 54, Y1 = 30, mx = Math.max(P, 600) * 1.06, sy = v => Y0 - v / mx * (Y0 - Y1);
    c.strokeStyle = C.grid2; c.beginPath(); c.moveTo(X0, Y0); c.lineTo(X1, Y0); c.stroke();
    const bar = (i, a, b, col, lab, val) => { const x = X0 + i * bw + bw * .14, w = bw * .72, y0 = sy(Math.max(a, b)), y1 = sy(Math.min(a, b)); c.fillStyle = col; c.fillRect(x, y0, w, Math.max(2, y1 - y0)); c.font = fnt(600, sm ? 11 : 13, F.mono); c.fillStyle = C.ink; c.textAlign = 'center'; c.fillText(val, x + w / 2, y0 - 7); c.font = fnt(400, sm ? 13 : 16, F.hand); c.fillStyle = C.ax; const SH = { Ingredients: 'Ingred.', 'Gas & power': 'Gas', 'App commission': 'App fee', Delivery: 'Deliv.', Contribution: 'Left' }; c.fillText(sm && SH[lab] ? SH[lab] : lab, x + w / 2, Y0 + 22); };
    bar(0, 0, P, C.y, 'Price', inr(P)); let lvl = P;
    parts.forEach(([lab, v, col], i) => { bar(i + 1, lvl, lvl - v, col, lab, '−' + inr(v)); if (i < parts.length) dashed(c, X0 + (i + 1) * bw + bw * .86, sy(lvl - v), X0 + (i + 2) * bw + bw * .14, sy(lvl - v), 'rgba(243,239,230,.3)', 1, [3, 3]); lvl -= v; });
    bar(n - 1, 0, contrib, contrib >= 0 ? C.m : C.p, 'Contribution', inr(contrib));
    const pct = contrib / P * 100;
    rd.innerHTML = contrib >= 0 ? `Each cake leaves <b>${inr(contrib)}</b> (${pct.toFixed(0)}% of the price) to pay fixed costs and, eventually, Meera. ${app ? `Selling through the app costs her <b>${inr(P * cm / 100 - DELIV)}</b> more per cake than delivering herself, in exchange for customers she couldn't reach alone.` : 'Switch to the delivery app to see how a commission changes the picture.'}` : `<span class="r">Each cake loses ${inr(-contrib)}.</span> Selling more would only lose money faster. Raise the price or cut costs before anything else.`;
  };
  I.forEach(i => i.addEventListener('input', o.draw)); o.draw();
})();

/* ════ FIG 5: break-even ════ */
(() => {
  const o = mk('be', { mh: 320 }), rF = $('#r-fixed'), rP = $('#r-bep'), rS = $('#r-bes'), rd = $('#be-read'), VC = 400 + 55 + GAS + DELIV;
  segs('be-mode', v => { rF.value = v === 'home' ? 6000 : 58000; rS.value = v === 'home' ? 60 : 90; o.draw(); });
  o.draw = () => {
    const { c, W, H, sm } = o, F0 = +rF.value, P = +rP.value, S = +rS.value, cm = P - VC, be = cm > 0 ? F0 / cm : Infinity;
    $('#o-fixed').textContent = inr(F0); $('#o-bep').textContent = inr(P); $('#o-bes').textContent = S + ' (' + (S / 30).toFixed(1) + ' a day)';
    c.clearRect(0, 0, W, H); const X0 = sm ? 56 : 76, X1 = W - 16, Y0 = H - 40, Y1 = 16, QM = Math.min(300, Math.max(60, Math.ceil(Math.max(S, isFinite(be) ? be : 0) * 1.5 / 50) * 50)), mx = Math.max(P * QM, F0 + VC * QM) * 1.04, sx = q => X0 + q / QM * (X1 - X0), sy = v => Y0 - v / mx * (Y0 - Y1);
    grid(c, X0, X1, ticks(0, mx, 4), sy, kfmt);
    c.fillStyle = C.ax; c.font = fnt(500, 11, F.mono); c.textAlign = 'center'; for (let q = 0; q <= QM; q += QM > 150 ? (sm ? 100 : 50) : (sm ? 50 : 25)) xt(c, String(q), sx(q), X0, X1, Y0 + 17); c.font = fnt(400, 15, F.hand); c.fillText('cakes sold a month', (X0 + X1) / 2, Y0 + 35);
    if (isFinite(be) && be < QM) { const xb = sx(be); c.fillStyle = 'rgba(255,143,163,.1)'; c.beginPath(); c.moveTo(sx(0), sy(F0)); c.lineTo(xb, sy(P * be)); c.lineTo(sx(0), sy(0)); c.fill(); c.fillStyle = 'rgba(122,224,180,.12)'; c.beginPath(); c.moveTo(xb, sy(P * be)); c.lineTo(sx(QM), sy(P * QM)); c.lineTo(sx(QM), sy(F0 + VC * QM)); c.fill(); }
    c.lineWidth = 3; c.strokeStyle = C.p; c.beginPath(); c.moveTo(sx(0), sy(F0)); c.lineTo(sx(QM), sy(F0 + VC * QM)); c.stroke();
    c.strokeStyle = C.y; c.beginPath(); c.moveTo(sx(0), sy(0)); c.lineTo(sx(QM), sy(P * QM)); c.stroke();
    dashed(c, X0, sy(F0), X1, sy(F0), 'rgba(255,143,163,.4)', 1, [3, 4]);
    c.font = fnt(400, 17, F.hand); c.textAlign = 'right'; c.fillStyle = C.y; c.fillText('revenue', sx(QM) - 4, sy(P * QM) + (P > VC + F0 / QM ? -10 : 20)); c.fillStyle = C.p; c.fillText('total costs', sx(QM) - 4, sy(F0 + VC * QM) + (P > VC + F0 / QM ? 22 : -10)); c.textAlign = 'left'; c.fillStyle = C.ax; c.fillText('fixed costs', isFinite(be) && be < QM * .35 ? sx(QM * .5) : X0 + 6, sy(F0) - 6);
    if (isFinite(be) && be < QM) { const xb = sx(be), yb = sy(P * be); c.fillStyle = '#fff'; c.beginPath(); c.arc(xb, yb, 6, 0, TAU); c.fill(); label(c, 'break-even: ' + Math.ceil(be) + ' cakes', xb + (xb > W * .6 ? -10 : 10), yb - 12, '#fff', xb > W * .6 ? 'right' : 'left'); }
    const prof = cm * S - F0, xs = sx(S); dashed(c, xs, Y1, xs, Y0, 'rgba(243,239,230,.35)', 1, [2, 3]); c.fillStyle = prof >= 0 ? C.m : C.p; c.beginPath(); c.arc(xs, sy(P * S), 5, 0, TAU); c.fill();
    label(c, (prof >= 0 ? 'profit ' : 'loss ') + inr(Math.abs(prof)), xs + (xs > W * .7 ? -10 : 10), sy(P * S) + 26, prof >= 0 ? C.m : C.p, xs > W * .7 ? 'right' : 'left');
    rd.innerHTML = cm <= 0 ? '<span class="r">At this price each cake loses money, so there is no break-even point at all.</span>' : `Each cake contributes ${inr(cm)}. With fixed costs of ${inr(F0)} a month, Meera breaks even at <b>${Math.ceil(be)} cakes a month</b> (${(be / 30).toFixed(1)} a day). Selling ${S}, she ${prof >= 0 ? `makes <span class="g">${inr(prof)}</span>` : `loses <span class="r">${inr(-prof)}</span>`} a month.`;
  };
  [rF, rP, rS].forEach(i => i.addEventListener('input', o.draw)); o.draw();
})();

/* ════ FIG 6: pricing ════ */
(() => {
  const o = mk('pc', { mh: 320 }), rg = $('#r-pp'), rd = $('#pc-read'), VC = 400 + 55 + GAS + DELIV, Q = p => 180 * Math.exp(-(p - 500) / 520), PR = p => (p - VC) * Q(p), BEST = VC + 520;
  o.draw = () => {
    const { c, W, H, sm } = o, p = +rg.value; $('#o-pp').textContent = inr(p); c.clearRect(0, 0, W, H);
    const X0 = sm ? 52 : 70, X1 = W - (sm ? 40 : 56), Y0 = H - 40, Y1 = 18, sx = v => X0 + (v - 500) / 1700 * (X1 - X0), pmx = PR(BEST) * 1.25, sy = v => Y0 - (v + pmx * .25) / (pmx * 1.25) * (Y0 - Y1), qy = q => Y0 - q / 200 * (Y0 - Y1);
    grid(c, X0, X1, [-10000, 0, 10000, 20000, 30000], sy, kfmt);
    c.font = fnt(500, 11, F.mono); c.fillStyle = C.s; c.textAlign = 'left'; [0, 50, 100, 150].forEach(q => c.fillText(q, X1 + 6, qy(q) + 4));
    c.fillStyle = C.ax; c.textAlign = 'center'; for (let v = 500; v <= 2200; v += sm ? 500 : 250) xt(c, '₹' + v, sx(v), X0, X1, Y0 + 17); c.font = fnt(400, 15, F.hand); c.fillText('price per cake', (X0 + X1) / 2, Y0 + 35);
    c.lineWidth = 2; c.strokeStyle = C.s; c.setLineDash([5, 4]); c.beginPath(); for (let v = 500; v <= 2200; v += 10) { const y = qy(Q(v)); v === 500 ? c.moveTo(sx(v), y) : c.lineTo(sx(v), y); } c.stroke(); c.setLineDash([]);
    c.lineWidth = 3.5; c.strokeStyle = C.m; c.beginPath(); for (let v = 500; v <= 2200; v += 10) { const y = sy(PR(v)); v === 500 ? c.moveTo(sx(v), y) : c.lineTo(sx(v), y); } c.stroke();
    c.font = fnt(400, 17, F.hand); c.fillStyle = C.s; c.textAlign = 'right'; c.fillText('orders a month', X1 - 4, qy(Q(2200)) - 8); c.fillStyle = C.m; c.textAlign = 'left'; c.fillText('monthly profit (before fixed costs)', sx(BEST) + 14, sy(PR(BEST)) - 10);
    const x = sx(p), y = sy(PR(p)); dashed(c, x, Y1, x, Y0, 'rgba(243,239,230,.35)', 1, [2, 3]); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); c.fillStyle = C.s; c.beginPath(); c.arc(x, qy(Q(p)), 4.5, 0, TAU); c.fill();
    label(c, `${Math.round(Q(p))} orders · ${kfmt(PR(p))}`, x + (x > W * .62 ? -10 : 10), y + 24, '#fff', x > W * .62 ? 'right' : 'left');
    const gap = PR(BEST) - PR(p);
    rd.innerHTML = `At <b>${inr(p)}</b>, about ${Math.round(Q(p))} orders a month, earning <b>${inr(PR(p))}</b> after variable costs. ${p < VC ? '<span class="r">Below cost: every order loses money.</span>' : gap < 600 ? 'That\'s right at the top of the curve.' : `The best price in this model is about <b>${inr(Math.round(BEST / 25) * 25)}</b>, which would earn ${inr(gap)} more a month${p < BEST ? ' from fewer cakes' : ' by selling more cakes'}.`}`;
  };
  rg.addEventListener('input', o.draw);
  $$('#fig-price [data-pp]').forEach(b => b.addEventListener('click', () => { const tgt = b.dataset.pp === 'cost' ? Math.round(VC * 1.4 / 25) * 25 : Math.round(BEST / 25) * 25, from = +rg.value; tween(700, t => { rg.value = Math.round(lerp(from, tgt, ease(t)) / 25) * 25; o.draw(); }); }));
  const fromX = e => { const r = o.cv.getBoundingClientRect(), X0 = o.sm ? 52 : 70, X1 = o.W - (o.sm ? 40 : 56); rg.value = Math.round(clamp(500 + (e.clientX - r.left - X0) / (X1 - X0) * 1700, 500, 2200) / 25) * 25; o.draw(); };
  let down = false; o.cv.addEventListener('pointerdown', e => { down = true; fromX(e); }); addEventListener('pointermove', e => { if (down) fromX(e); }); addEventListener('pointerup', () => down = false);
  o.draw();
})();

/* ════ FIG 7: cash flow ════ */
(() => {
  const o = mk('cash', { mh: 330 }), rC = $('#r-corp'), rD = $('#r-days'), rG = $('#r-grow'), kit = $('#cash-kit'), rd = $('#cash-read'), VC = 400 + 55 + GAS + DELIV, START = 50000, FIX = 6000, CP = 850;
  function sim() { const N = +rC.value, lag = Math.round(+rD.value / 30), g = +rG.value / 100; let cash = START, prof = 0; const C_ = [START], P_ = [0], due = new Array(40).fill(0);
    for (let m = 1; m <= 12; m++) { const d = 25 * Math.pow(1 + g, m - 1), corp = m >= 4 ? N : 0; let inflow = d * 999 + due[m], out = d * VC + corp * (VC - DELIV) + FIX; due[m + lag] += corp * CP; if (kit.checked && m === 6) { out += 120000; } cash += inflow - out; prof += d * (999 - VC) + corp * (CP - VC + DELIV) - FIX - (kit.checked && m === 6 ? 120000 / 5 : 0); C_.push(cash); P_.push(prof); }
    return { C_, P_ }; }
  o.draw = () => {
    const { c, W, H, sm } = o, { C_, P_ } = sim(); $('#o-corp').textContent = rC.value; $('#o-days').textContent = rD.value === '0' ? 'on delivery' : rD.value + ' days'; $('#o-grow').textContent = rG.value + '%';
    c.clearRect(0, 0, W, H); const X0 = sm ? 56 : 76, X1 = W - 16, Y0 = H - 38, Y1 = 16, all = [...C_.map(v => v - START), ...P_, ...C_], lowC = Math.min(...C_), mn = Math.min(0, lowC) - 15000, mx = Math.max(...C_, ...P_.map(v => v + START)) * 1.06, sx = m => X0 + m / 12 * (X1 - X0), sy = v => Y0 - (v - mn) / (mx - mn) * (Y0 - Y1);
    grid(c, X0, X1, ticks(mn, mx, 4), sy, kfmt);
    const z = sy(0); if (lowC < 0) { c.fillStyle = 'rgba(255,143,163,.1)'; c.fillRect(X0, z, X1 - X0, Y0 - z); c.font = fnt(400, 15, F.hand); c.fillStyle = C.p; c.textAlign = 'left'; c.fillText('overdrawn', X0 + 6, Math.min(Y0 - 6, z + 18)); }
    c.fillStyle = C.ax; c.font = fnt(500, 11, F.mono); c.textAlign = 'center'; for (let m = 0; m <= 12; m += sm ? 3 : 1) xt(c, m === 0 ? 'start' : 'm' + m, sx(m), X0, X1, Y0 + 17);
    c.setLineDash([6, 5]); c.lineWidth = 2.5; c.strokeStyle = C.m; c.beginPath(); P_.forEach((v, m) => m ? c.lineTo(sx(m), sy(v + START)) : c.moveTo(sx(m), sy(v + START))); c.stroke(); c.setLineDash([]);
    c.lineWidth = 3.5; c.strokeStyle = C.y; c.beginPath(); C_.forEach((v, m) => m ? c.lineTo(sx(m), sy(v)) : c.moveTo(sx(m), sy(v))); c.stroke();
    C_.forEach((v, m) => { c.fillStyle = v < 0 ? C.p : C.y; c.beginPath(); c.arc(sx(m), sy(v), 3.5, 0, TAU); c.fill(); });
    c.font = fnt(400, 17, F.hand); c.textAlign = 'right'; c.fillStyle = C.m; c.fillText('₹50k + cumulative profit', sx(12) - 4, sy(P_[12] + START) - 10); c.fillStyle = C.y; c.fillText('cash in the bank', sx(12) - 4, sy(C_[12]) + (C_[12] < P_[12] + START - 30000 ? 22 : -26));
    if (+rC.value > 0) { dashed(c, sx(3.5), Y1, sx(3.5), Y0, 'rgba(243,239,230,.25)', 1, [2, 4]); c.font = fnt(400, 15, F.hand); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('corporate order starts', sx(3.5) + 5, Y1 + 14); }
    const lo = Math.min(...C_), lm = C_.indexOf(lo), gap = P_[12] + START - C_[12];
    rd.innerHTML = `After a year: cumulative profit <b>${inr(P_[12])}</b>, cash in the bank <b>${inr(C_[12])}</b>. ${gap > 15000 ? `About <b>${inr(gap)}</b> of her profit is stuck in unpaid invoices${kit.checked ? ' and kitchen equipment' : ''}.` : 'Profit and cash roughly match: she is paid about as fast as she spends.'} ${lo < 0 ? `<span class="r">In month ${lm} her account goes ${inr(-lo)} overdrawn, while the business is profitable.</span>` : `Lowest balance: ${inr(lo)} (month ${lm}).`}`;
  };
  [rC, rD, rG].forEach(i => i.addEventListener('input', o.draw)); kit.addEventListener('change', o.draw); o.draw();
})();

/* ════ FIG 8: structure ════ */
(() => {
  const Q = [['Are you starting alone?', 1], ['Do you plan to raise money from investors?', 0], ['Could the business run up large debts or face serious legal claims (manufacturing, big contracts, staff)?', 0], ['Do you expect turnover above ₹1 crore within a few years?', 0], ['Do you want the lightest possible paperwork?', 1]];
  const box = $('#struct-q'), out = $('#struct-out'), ans = Q.map(q => q[1]), tbl = $('#struct-tbl');
  box.innerHTML = Q.map((q, i) => `<div class="sq"><span>${esc(q[0])}</span><div class="bt"><button type="button" data-i="${i}" data-v="1">Yes</button><button type="button" data-i="${i}" data-v="0">No</button></div></div>`).join('');
  $$('button', box).forEach(b => b.addEventListener('click', () => { ans[+b.dataset.i] = +b.dataset.v; draw(); }));
  function draw() {
    $$('button', box).forEach(b => b.classList.toggle('on', ans[+b.dataset.i] === +b.dataset.v));
    const [alone, inv, risk, big, light] = ans; let col, nm, why;
    if (inv) { col = 5; nm = 'Private limited company'; why = 'Only a company can issue shares to investors cleanly, and investors expect it.' + (alone ? ' A private company needs at least two shareholders and directors, so bring in a co-founder or family member, or start as a One Person Company and convert before raising.' : ''); }
    else if (risk) { col = alone ? 4 : 3; nm = alone ? 'One Person Company' : 'LLP (limited liability partnership)'; why = 'You want your personal assets protected from business debts and claims. ' + (alone ? 'An OPC gives a solo founder limited liability, at the cost of company-law filings.' : 'An LLP gives partners limited liability with lighter compliance than a company.'); }
    else if (alone) { col = 1; nm = 'Sole proprietorship'; why = 'Free, immediate and simple: your PAN is the business. ' + (big ? 'As turnover grows past ₹1 crore, compliance and risk grow too; plan to convert to an OPC or company later.' : 'Presumptive taxation under Section 44AD can keep your accounting light.'); }
    else { col = big || !light ? 3 : 2; nm = col === 3 ? 'LLP (limited liability partnership)' : 'Partnership firm'; why = col === 3 ? 'With partners and real growth ahead, limited liability is worth the extra filings.' : 'Cheap and simple to set up with a partnership deed, but every partner is personally liable. Write down who owns what and what happens if someone leaves.'; }
    out.innerHTML = `<h4>${nm}</h4>${why}`;
    $$('tr', tbl).forEach(tr => [...tr.children].forEach((cell, j) => cell.classList.toggle('pick', j === col)));
  }
  draw();
})();

/* ════ FIG 9: paperwork ════ */
(() => {
  const ty = $('#pp-type'), tu = $('#pp-turn'), shop = $('#pp-shop'), onl = $('#pp-online'), inv = $('#pp-invest'), list = $('#pp-list');
  function draw() {
    const IV = inv.checked;
    const t = ty.value, L = +tu.value, goods = t === 'goods', food = t === 'food', items = [];
    $('#o-pp-turn').textContent = L >= 100 ? '₹' + (L / 100).toFixed(L % 100 ? 1 : 0) + ' crore' : '₹' + L + ' lakh';
    const add = (b, d, cost, opt) => items.push({ b, d, cost, opt });
    add('A separate current bank account', 'Keep business money apart from personal money from day one.', 'free–low');
    add(IV ? 'Incorporate a private limited company' : 'PAN', IV ? 'Through the MCA\'s SPICe+ form; the company gets its own PAN and TAN.' : 'As a sole proprietor, your personal PAN is the business PAN.', IV ? 'a few thousand + fees' : 'free');
    add('Udyam registration', 'Free, Aadhaar-based MSME registration: loans, schemes and late-payment protection.', 'free');
    if (food) add(L <= 12 ? 'FSSAI basic registration' : 'FSSAI state licence', L <= 12 ? 'Required for food businesses with turnover up to ₹12 lakh.' : 'Food businesses above ₹12 lakh turnover need a licence, not just registration.', L <= 12 ? '₹100 a year' : 'varies');
    const thr = goods ? 40 : 20, need = L > thr || (goods && onl.checked);
    add(need ? 'GST registration' : 'GST (optional for now)', need ? (L > thr ? `Compulsory: turnover above ₹${thr} lakh for ${goods ? 'goods' : 'services'} in most states.` : 'Selling goods through e-commerce marketplaces often requires GST even below the threshold; check the current relaxations for small sellers.') : `Not compulsory below ₹${thr} lakh in most states. Voluntary registration lets you claim input tax credit.`, 'free', !need);
    if (shop.checked) { add('Shop & establishment licence', 'Required for premises or employees under your state\'s law.', 'varies by state'); add('Professional tax registration', 'Most states require it once you have employees.', 'small'); add('EPF and ESIC', 'Compulsory once you cross 20 employees (EPF) or 10 (ESIC, in covered areas).', 'when you grow', true); }
    add('Trademark for your brand name', 'Protects your name. E-filing fee for individuals, startups and small enterprises.', '₹4,500 per class', true);
    add(L <= 300 && !IV ? 'Presumptive tax (Section 44AD)' : 'Proper books and possibly a tax audit', L <= 300 && !IV ? 'Proprietors and partnerships with turnover up to ₹2–3 crore can declare 6–8% of turnover as profit.' : 'Companies must keep full accounts and get them audited every year.', IV ? 'CA fees' : '—', L <= 300 && !IV);
    if (IV) { add('DPIIT startup recognition', 'Free; easier compliance and possible tax benefits for innovative startups.', 'free', true); add('Founders\' agreement with vesting', 'Decide ownership, roles and what happens if someone leaves (Chapter 13).', 'lawyer fees'); }
    list.innerHTML = items.map(i => `<li class="${i.opt ? 'opt' : ''}"><span><b>${esc(i.b)}</b>${esc(i.d)}</span><em>${esc(i.cost)}</em></li>`).join('');
  }
  [ty, tu, shop, onl, inv].forEach(el => el.addEventListener('input', draw)); [shop, onl, inv].forEach(el => el.addEventListener('change', draw)); draw();
})();

/* ════ FIG 10: dilution ════ */
(() => {
  const o = mk('dil', { mh: 330 }), I = ['d1', 'd2', 'd3', 'd4'].map(k => $('#r-' + k)), rE = $('#r-exit'), rd = $('#dil-read');
  const COL = [C.y, C.o, C.s, C.m, C.p, C.v], NM = ['Founder A', 'Founder B', 'Angels', 'Employee pool', 'Seed investors', 'Series A'];
  o.draw = () => {
    const { c, W, H, sm } = o, [d1, d2, d3, d4] = I.map(i => +i.value / 100), E = +rE.value; I.forEach((el, i) => $('#o-d' + (i + 1)).textContent = el.value + '%'); $('#o-exit').textContent = '₹' + E + ' crore';
    const st = [[.5, .5, 0, 0, 0, 0]]; const dil = (prev, f, k) => { const nx = prev.map(v => v * (1 - f)); nx[k] += f; return nx; };
    st.push(dil(st[0], d1, 2)); st.push(dil(st[1], d4, 3)); st.push(dil(st[2], d2, 4)); st.push(dil(st[3], d3, 5));
    const lab = ['Day one', 'Angel round', 'Stock pool', 'Seed round', 'Series A'];
    c.clearRect(0, 0, W, H); const X0 = sm ? 92 : 110, X1 = W - 16, rh = (H - (sm ? 92 : 50)) / 5;
    st.forEach((s, r) => { const y = 10 + r * rh; let x = X0; c.font = fnt(400, sm ? 13 : 17, F.hand); c.fillStyle = C.ax; c.textAlign = 'right'; c.fillText(lab[r], X0 - 10, y + rh / 2 + 4);
      s.forEach((v, k) => { const w = v * (X1 - X0); if (w <= 0) return; c.fillStyle = COL[k]; c.globalAlpha = k < 2 ? 1 : .75; c.fillRect(x, y + 5, w - 1.5, rh - 12); c.globalAlpha = 1; if (w > 36) { c.font = fnt(600, sm ? 10 : 12, F.mono); c.fillStyle = '#1d2b26'; c.textAlign = 'center'; c.fillText((v * 100).toFixed(v < .1 ? 1 : 0) + '%', x + w / 2, y + rh / 2 + 3); } x += w; }); });
    let lx = sm ? 12 : X0, ly = H - (sm ? 46 : 14); c.font = fnt(500, 12, F.ui); NM.forEach((nm, k) => { const w = c.measureText(nm).width + 28; if (lx + w > X1) { lx = sm ? 12 : X0; ly += 18; } c.fillStyle = COL[k]; c.fillRect(lx, ly - 10, 11, 11); c.fillStyle = C.ink; c.textAlign = 'left'; c.fillText(nm, lx + 15, ly); lx += w; });
    const f = st[4][0], each = f * E, boot = each / .5;
    rd.innerHTML = `After four steps, each founder owns <b>${(f * 100).toFixed(1)}%</b>, down from 50%. If the company sells for ₹${E} crore, each founder gets about <b>₹${each.toFixed(each < 10 ? 1 : 0)} crore</b> (before investor preferences, which often take their money back first). A bootstrapped company owned 50:50 would need to sell for only <b>₹${boot.toFixed(boot < 10 ? 1 : 0)} crore</b> to give each founder the same.`;
  };
  [...I, rE].forEach(i => i.addEventListener('input', o.draw)); o.draw();
})();

/* ════ FIG 11: LTV vs CAC ════ */
(() => {
  const o = mk('ltv', { mh: 270 }), I = ['ad', 'new', 'opy', 'yrs'].map(k => $('#r-' + k)), rd = $('#ltv-read'), M = 999 - (400 + 55 + GAS + DELIV); let shown = 0;
  o.draw = () => {
    const { c, W, H } = o, [ad, nw, opy, yrs] = I.map(i => +i.value); $('#o-ad').textContent = inr(ad); $('#o-new').textContent = nw; $('#o-opy').textContent = opy; $('#o-yrs').textContent = yrs + (yrs === 1 ? ' year' : ' years');
    const cac = ad / nw, ltv = M * opy * yrs, ratio = ltv / cac, pay = cac / (M * opy / 12);
    shown = lerp(shown, clamp(ratio, 0, 6), 1);
    c.clearRect(0, 0, W, H); const cx = W / 2, cy = H * .72, R = Math.min(W * .5 - 34, H * .6), a = r => Math.PI + clamp(r, 0, 6) / 6 * Math.PI;
    [[0, 1, C.p], [1, 3, C.y], [3, 6, C.m]].forEach(([s, e, col]) => { c.beginPath(); c.arc(cx, cy, R, a(s), a(e)); c.strokeStyle = col; c.globalAlpha = .85; c.lineWidth = 22; c.stroke(); c.globalAlpha = 1; });
    c.font = fnt(500, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; [0, 1, 3, 6].forEach(r => { const an = a(r); c.fillText(r + '×', cx + Math.cos(an) * (R + 24), cy + Math.sin(an) * (R + 24) + 4); });
    const an = a(shown); c.strokeStyle = '#fff'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(an) * (R - 6), cy + Math.sin(an) * (R - 6)); c.stroke(); c.lineCap = 'butt'; c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, cy, 8, 0, TAU); c.fill();
    c.font = fnt(800, 28, F.disp); c.fillStyle = ratio >= 3 ? C.m : ratio >= 1 ? C.y : C.p; c.fillText(ratio.toFixed(1) + '×', cx, cy + 40); c.font = fnt(400, 16, F.hand); c.fillStyle = C.ax; c.fillText('LTV ÷ CAC', cx, cy + 60);
    rd.innerHTML = `Each new customer costs <b>${inr(cac)}</b> to win (CAC) and brings <b>${inr(ltv)}</b> of contribution over ${yrs} year${yrs === 1 ? '' : 's'} (LTV). ${ratio < 1 ? '<span class="r">Every rupee of ads loses money.</span> Cheaper ads, more repeat orders, or stop.' : ratio < 3 ? 'Profitable, but thin: a bad month or a price war could wipe it out.' : '<span class="g">Healthy: marketing pays for itself several times over.</span>'} She earns back each customer's cost in about <b>${pay < 1 ? 'less than a month' : pay.toFixed(1) + ' months'}</b>.`;
  };
  I.forEach(i => i.addEventListener('input', o.draw)); o.draw();
})();

/* ════ FIG 12: leaky bucket ════ */
(() => {
  const o = mk('bkt', { mh: 320 }), rI = $('#r-in'), rC = $('#r-churn'), rR = $('#r-ref'), rd = $('#bkt-read');
  o.draw = () => {
    const { c, W, H, sm } = o, inn = +rI.value, ch = +rC.value / 100, rf = +rR.value / 100; $('#o-in').textContent = inn; $('#o-churn').textContent = rC.value + '%'; $('#o-ref').textContent = (rf).toFixed(2) + (rf > 0 ? ` (1 per ${Math.round(1 / rf)} customers)` : '');
    const S = [0], A = [], R_ = [], L = []; let cu = 0; for (let m = 1; m <= 24; m++) { const ref = cu * rf, lost = cu * ch; cu = cu + inn + ref - lost; S.push(cu); A.push(inn); R_.push(ref); L.push(lost); }
    const ceil = ch > rf ? inn / (ch - rf) : Infinity, mx = Math.max(60, ...S, isFinite(ceil) && ceil < Math.max(...S) * 1.6 ? ceil : 0) * 1.1;
    c.clearRect(0, 0, W, H); const X0 = sm ? 46 : 62, X1 = W - 16, Y0 = H - 38, Y1 = 36, sx = m => X0 + m / 24 * (X1 - X0), sy = v => Y0 - v / mx * (Y0 - Y1);
    grid(c, X0, X1, ticks(0, mx, 4), sy, v => num(v));
    c.fillStyle = C.ax; c.font = fnt(500, 11, F.mono); c.textAlign = 'center'; for (let m = 0; m <= 24; m += sm ? 6 : 3) xt(c, m === 0 ? 'start' : 'm' + m, sx(m), X0, X1, Y0 + 17);
    const bw = (X1 - X0) / 24 * .34; for (let m = 1; m <= 24; m++) { const x = sx(m) - bw; c.fillStyle = 'rgba(255,209,102,.55)'; c.fillRect(x, sy(A[m - 1]), bw, Y0 - sy(A[m - 1])); c.fillStyle = 'rgba(122,224,180,.6)'; c.fillRect(x, sy(A[m - 1] + R_[m - 1]), bw, sy(A[m - 1]) - sy(A[m - 1] + R_[m - 1])); c.fillStyle = 'rgba(255,143,163,.55)'; c.fillRect(x + bw + 1, sy(L[m - 1]), bw, Y0 - sy(L[m - 1])); }
    c.fillStyle = 'rgba(142,202,230,.14)'; c.beginPath(); c.moveTo(sx(0), Y0); S.forEach((v, m) => c.lineTo(sx(m), sy(v))); c.lineTo(sx(24), Y0); c.fill(); c.strokeStyle = C.s; c.lineWidth = 3.5; c.beginPath(); S.forEach((v, m) => m ? c.lineTo(sx(m), sy(v)) : c.moveTo(sx(m), sy(v))); c.stroke();
    if (isFinite(ceil) && ceil < mx) { dashed(c, X0, sy(ceil), X1, sy(ceil), 'rgba(243,239,230,.55)', 1.5, [6, 5]); label(c, 'ceiling ≈ ' + num(ceil), X0 + 8, sy(ceil) - 9, C.ink); }
    c.font = fnt(400, sm ? 14 : 16, F.hand); c.textAlign = 'left'; let lx = sm ? 10 : X0; (sm ? [['ads', C.y], ['referrals', C.m], ['lost', C.p], ['customers', C.s]] : [['from ads', C.y], ['referrals', C.m], ['lost', C.p], ['regular customers', C.s]]).forEach(([t, col]) => { c.fillStyle = col; c.fillRect(lx, 9, 10, 10); c.fillText(t, lx + 14, 19); lx += c.measureText(t).width + (sm ? 22 : 30); });
    const end = S[24];
    rd.innerHTML = `After two years: <b>${num(end)} regular customers</b>. ${rf >= ch ? '<span class="g">Referrals outpace churn, so the bucket keeps filling even with no ads.</span>' : `With ${rC.value}% leaving every month, the count levels off near <b>${num(ceil)}</b>, however long she waits. ${ch - rf > .08 ? 'Plugging the leaks (better product, follow-ups, reminders) would do more than extra ads.' : 'Low churn: each new customer tends to stick.'}`}`;
  };
  [rI, rC, rR].forEach(i => i.addEventListener('input', o.draw)); o.draw();
})();

/* ════ FIG 13: survival ════ */
(() => {
  const o = mk('surv', { mh: 360 }), rY = $('#r-yr'), rd = $('#sv-read'), wrap = $('#sv-yr-wrap'), SV = [100, 80, 70, 62, 56, 51, 47, 44, 41, 38, 35];
  const RS = [['Ran out of cash or failed to raise more', 38], ['No market need', 35], ['Got outcompeted', 20], ['Flawed business model', 19], ['Regulatory or legal challenges', 18], ['Pricing or cost issues', 15], ['Not the right team', 14], ['Product mistimed', 10], ['Poor product', 8], ['Team or investor disharmony', 7], ['Pivot gone bad', 6], ['Burned out or lost passion', 5]];
  const order = Array.from({ length: 100 }, (_, i) => i); const r = seeded(13); for (let i = 99; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  let mode = 's', yr = 0, anim = 1;
  segs('sv-mode', v => { mode = v; wrap.style.display = v === 's' ? '' : 'none'; anim = 0; tween(900, t => { anim = ease(t); o.draw(); }); });
  function shop(c, x, y, s, open) { c.save(); c.translate(x, y); c.globalAlpha = open ? 1 : .22; c.fillStyle = open ? C.y : C.mute; c.fillRect(-s * .42, -s * .1, s * .84, s * .52); c.fillStyle = open ? C.tom : C.mute; c.beginPath(); c.moveTo(-s * .5, -s * .1); c.lineTo(-s * .38, -s * .38); c.lineTo(s * .38, -s * .38); c.lineTo(s * .5, -s * .1); c.fill(); c.fillStyle = open ? '#1d2b26' : '#1d2b26'; c.fillRect(-s * .1, s * .1, s * .2, s * .32); c.restore(); if (!open) { c.strokeStyle = 'rgba(255,143,163,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - s * .3, y - s * .3); c.lineTo(x + s * .3, y + s * .3); c.moveTo(x + s * .3, y - s * .3); c.lineTo(x - s * .3, y + s * .3); c.stroke(); } }
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    if (mode === 's') {
      yr = +rY.value; $('#o-yr').textContent = yr === 0 ? 'opening day' : yr + (yr === 1 ? ' year' : ' years'); const alive = SV[yr], cols = sm ? 10 : 20, rows = 100 / cols, cs = Math.min((W - 30) / cols, (H - 80) / rows), ox = (W - cs * cols) / 2;
      order.forEach((idx, rank) => { const x = ox + (idx % cols + .5) * cs, y = 16 + (Math.floor(idx / cols) + .6) * cs; shop(c, x, y, cs * .78, rank < alive); });
      const yb = 16 + rows * cs + 16, bw = (W - 60) / 11; SV.forEach((v, i) => { const x = 30 + i * bw, h = (H - yb - 22) * v / 100; c.fillStyle = i === yr ? C.y : 'rgba(243,239,230,.18)'; c.fillRect(x + bw * .15, H - 20 - h, bw * .7, h); c.font = fnt(500, 10, F.mono); c.fillStyle = i === yr ? C.y : C.ax; c.textAlign = 'center'; c.fillText(i === 0 ? '0' : 'y' + i, x + bw / 2, H - 6); });
      rd.innerHTML = yr === 0 ? 'A hundred businesses open their doors. Move the slider, or wait.' : `After ${yr} year${yr === 1 ? '' : 's'}, about <b>${alive} of 100</b> are still open. ${yr >= 5 ? 'Roughly half are gone by year five, and two-thirds by year ten.' : yr === 1 ? 'One in five closed within twelve months.' : ''}`;
    } else {
      const X0 = sm ? 150 : 290, X1 = W - 50, rh = (H - 20) / RS.length;
      RS.forEach(([t, v], i) => { const y = 10 + i * rh, w = (X1 - X0) * v / 40 * anim; c.font = fnt(400, sm ? 12 : 16, sm ? F.ui : F.hand); c.fillStyle = C.ink; c.textAlign = 'right'; c.fillText(sm && t.length > 24 ? t.slice(0, 23) + '…' : t, X0 - 10, y + rh / 2 + 4); c.fillStyle = i < 2 ? C.p : i < 6 ? C.o : 'rgba(243,239,230,.35)'; c.fillRect(X0, y + 4, w, rh - 9); c.font = fnt(600, 12, F.mono); c.fillStyle = C.ink; c.textAlign = 'left'; c.fillText(v + '%', X0 + w + 6, y + rh / 2 + 4); });
      rd.innerHTML = 'Why 111 failed startups said they died (CB Insights, 2021; founders could name several reasons). The top two, <b>running out of cash</b> and <b>no market need</b>, are exactly the problems a cheap early test can reveal.';
    }
  };
  rY.addEventListener('input', o.draw);
  once(o.cv, () => { if (RM) { rY.value = 10; o.draw(); return; } let y = 0; const iv = setInterval(() => { if (mode !== 's') return; y++; rY.value = y; o.draw(); if (y >= 10) clearInterval(iv); }, 550); }, .5);
  o.draw();
})();

/* ════ FIG 14: vesting ════ */
(() => {
  const o = mk('vest', { mh: 300 }), rL = $('#r-leave'), rd = $('#vest-read');
  o.draw = () => {
    const { c, W, H, sm } = o, m = +rL.value, vested = m < 12 ? 0 : Math.min(48, m) / 48, fv = .5 * vested; $('#o-leave').textContent = m + (m === 1 ? ' month' : ' months');
    c.clearRect(0, 0, W, H); const X0 = sm ? 96 : 150, X1 = W - 20;
    const tY = 34; c.strokeStyle = C.grid2; c.lineWidth = 2; c.beginPath(); c.moveTo(X0, tY); c.lineTo(X1, tY); c.stroke(); const sx = mm => X0 + mm / 48 * (X1 - X0);
    c.fillStyle = 'rgba(255,143,163,.2)'; c.fillRect(X0, tY - 10, sx(12) - X0, 20); c.font = fnt(400, 15, F.hand); c.fillStyle = C.p; c.textAlign = 'center'; c.fillText('cliff', sx(6), tY - 14);
    c.fillStyle = 'rgba(122,224,180,.25)'; c.fillRect(sx(12), tY - 10, sx(Math.min(48, Math.max(12, m))) - sx(12), 20);
    c.fillStyle = C.ax; c.font = fnt(500, 11, F.mono); [0, 12, 24, 36, 48].forEach(mm => xt(c, mm === 0 ? 'start' : 'm' + mm, sx(mm), X0, X1, tY + 26));
    c.font = fnt(400, sm ? 14 : 16, F.hand); c.fillStyle = C.ax; c.textAlign = 'right'; c.fillText('vesting', X0 - 10, tY + 5);
    const xm = sx(m); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(xm, tY - 12); c.lineTo(xm - 6, tY - 22); c.lineTo(xm + 6, tY - 22); c.fill();
    const bars = [['No vesting', [.5, .5, 0]], ['With vesting', [.5, fv, .5 - fv]]], rh = (H - 110) / 2;
    bars.forEach(([lab, s], i) => { const y = 84 + i * (rh + 10); c.font = fnt(400, sm ? 14 : 17, F.hand); c.fillStyle = C.ink; c.textAlign = 'right'; c.fillText(lab, X0 - 10, y + rh / 2 + 5); let x = X0; s.forEach((v, k) => { const w = v * (X1 - X0); if (w <= 0) return; c.fillStyle = [C.y, C.p, C.m][k]; c.fillRect(x, y, w - 1.5, rh); if (w > 60) { c.font = fnt(600, sm ? 11 : 13, F.ui); c.fillStyle = '#1d2b26'; c.textAlign = 'center'; c.fillText([sm ? 'Meera' : 'Meera (still working)', sm ? 'Friend' : 'Friend (gone)', sm ? 'Back to co.' : 'Returned to the company'][k] + ' ' + Math.round(v * 100) + '%', x + w / 2, y + rh / 2 + 4); } x += w; }); });
    rd.innerHTML = `The friend leaves after ${m} month${m === 1 ? '' : 's'}. Without vesting, they keep <b>50%</b> of a company they no longer work for, and Meera does all the work for half the reward. With four-year vesting and a one-year cliff, they keep <b>${Math.round(fv * 100)}%</b>${m < 12 ? ' (they left before the cliff)' : ''}, and ${Math.round((.5 - fv) * 100)}% returns to the company to attract a replacement.`;
  };
  rL.addEventListener('input', o.draw); o.draw();
})();

/* ════ FIG 15: runway ════ */
(() => {
  const o = mk('run', { mh: 330 }), I = ['sav', 'live', 'pay', 'g'].map(k => $('#r-' + k)), rd = $('#run-read');
  o.draw = () => {
    const { c, W, H, sm } = o, [S0, live, p0, g] = I.map(i => +i.value); $('#o-sav').textContent = rs(S0); $('#o-live').textContent = inr(live); $('#o-pay').textContent = inr(p0); $('#o-g').textContent = g + '%';
    const M = 36, Sv = [S0], Pv = [p0]; let s = S0, out = -1, cover = p0 >= live ? 0 : -1; for (let m = 1; m <= M; m++) { const p = p0 * Math.pow(1 + g / 100, m); Pv.push(p); s += p - live; Sv.push(s); if (s < 0 && out < 0) out = m; if (cover < 0 && p >= live) cover = m; }
    c.clearRect(0, 0, W, H); const X0 = sm ? 56 : 76, X1 = W - 16, Y0 = H - 38, Y1 = 16, mx = Math.max(S0, ...Sv) * 1.08, mn = Math.min(0, ...Sv) - S0 * .05, sx = m => X0 + m / M * (X1 - X0), sy = v => Y0 - (v - mn) / (mx - mn) * (Y0 - Y1);
    grid(c, X0, X1, ticks(mn, mx, 4), sy, kfmt);
    c.fillStyle = C.ax; c.font = fnt(500, 11, F.mono); for (let m = 0; m <= M; m += 6) xt(c, m === 0 ? 'quit' : 'm' + m, sx(m), X0, X1, Y0 + 17);
    if (mn < 0) { const z = sy(0); c.fillStyle = 'rgba(255,143,163,.1)'; c.fillRect(X0, z, X1 - X0, Y0 - z); }
    const pmx = Math.max(live, ...Pv) * 1.1, py = v => Y0 - v / pmx * (Y0 - Y1) * .45;
    c.strokeStyle = 'rgba(255,143,163,.7)'; c.setLineDash([5, 4]); c.lineWidth = 1.5; c.beginPath(); c.moveTo(X0, py(live)); c.lineTo(X1, py(live)); c.stroke(); c.setLineDash([]);
    c.strokeStyle = C.m; c.lineWidth = 2.5; c.beginPath(); Pv.forEach((v, m) => m ? c.lineTo(sx(m), py(v)) : c.moveTo(sx(m), py(v))); c.stroke();
    c.strokeStyle = C.y; c.lineWidth = 3.5; c.beginPath(); Sv.forEach((v, m) => m ? c.lineTo(sx(m), sy(v)) : c.moveTo(sx(m), sy(v))); c.stroke();
    c.font = fnt(400, 16, F.hand); c.textAlign = 'left'; c.fillStyle = C.y; c.fillText('your savings', X0 + 8, sy(S0) - 8); c.fillStyle = C.m; c.fillText('what the business pays you', sx(M * .55), py(Pv[Math.round(M * .55)]) - 8); c.fillStyle = C.p; c.textAlign = 'right'; c.fillText('your living costs', X1 - 4, py(live) + 18);
    if (out > 0) { const x = sx(out); c.strokeStyle = C.p; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 7, sy(0) - 7); c.lineTo(x + 7, sy(0) + 7); c.moveTo(x + 7, sy(0) - 7); c.lineTo(x - 7, sy(0) + 7); c.stroke(); }
    if (cover >= 0) { const x = sx(cover); dashed(c, x, Y1, x, Y0, 'rgba(122,224,180,.6)', 1.2, [3, 3]); }
    rd.innerHTML = out < 0 ? `<span class="g">The money lasts.</span> ${cover >= 0 ? `The business covers her living costs from month <b>${cover}</b>, and her savings bottom out at <b>${rs(Math.min(...Sv))}</b>.` : `Even without fully covering her costs, her savings last the full three years, ending at <b>${rs(Sv[M])}</b>.`}` : `<span class="r">Her savings run out in month ${out}</span>${cover >= 0 ? `, ${cover > out ? `${cover - out} months before the business can pay her living costs (month ${cover})` : `although the business catches up in month ${cover}`}` : ', and the business never covers her costs in three years'}. ${cover > out || cover < 0 ? 'She should keep the job a while longer, cut costs, or grow faster first.' : ''}`;
  };
  I.forEach(i => i.addEventListener('input', o.draw)); o.draw();
})();

/* ════ quiz ════ */
(() => {
  const Q = [
    ['Which is the strongest evidence that people want your product?', ['Friends say it\'s a great idea', 'People pay in advance', 'Lots of likes on Instagram', 'A big market-size estimate'], 1, 'Money is the only vote that costs the voter something. Pre-orders beat compliments.'],
    ['Which interview question follows "The Mom Test"?', ['"Would you buy this?"', '"Don\'t you hate slow delivery?"', '"How did you solve this the last time it happened?"', '"Would you pay ₹500 a month for it?"'], 2, 'Ask about specific things in the past, not opinions or promises about the future.'],
    ['A cake sells for ₹900 and costs ₹500 in ingredients, box and delivery. Fixed costs are ₹40,000 a month. What is break-even?', ['44 cakes', '80 cakes', '100 cakes', '400 cakes'], 2, 'Contribution is ₹400 a cake; ₹40,000 ÷ ₹400 = 100 cakes a month.'],
    ['Why can a profitable business still run out of money?', ['Profit is taxed', 'Cash can go out long before it comes in', 'Accountants make mistakes', 'It can\'t'], 1, 'Unpaid invoices, stock and equipment tie up cash. Growing fast makes it worse.'],
    ['What does "limited liability" mean?', ['Taxes are capped', 'Your personal assets are generally protected from business debts', 'You can only have a few customers', 'You don\'t need to register'], 1, 'In an LLP or company, the business is a separate legal person, so owners usually lose only what they put in.'],
    ['Above what turnover is GST registration compulsory for a services business in most states?', ['₹5 lakh', '₹20 lakh', '₹40 lakh', '₹1 crore'], 1, '₹20 lakh for services and ₹40 lakh for goods in most states, with lower limits in some special-category states.'],
    ['Your customer acquisition cost is ₹1,000 and lifetime value ₹800. What should you do?', ['Spend more on ads', 'Fix retention, pricing or ad efficiency before scaling', 'Raise venture capital', 'Nothing'], 1, 'An LTV:CAC ratio below 1 means each customer you buy loses money. Scaling just loses it faster.'],
    ['What does a one-year "cliff" in founder vesting mean?', ['Shares double after a year', 'A founder who leaves within a year gets no shares', 'Investors can sell after a year', 'Founders must work one year unpaid'], 1, 'Vesting protects everyone if a co-founder leaves early.']];
  const box = $('#quiz'); let i = 0, score = 0;
  function render() {
    if (i >= Q.length) { box.innerHTML = `<p class="qz-q">You scored ${score} of ${Q.length}.</p><p class="qz-why">${score >= 7 ? 'You\'re ready to flip the sign. Go find your first eleven customers.' : score >= 4 ? 'A solid start. The chapters on numbers and cash are worth a second look.' : 'Worth another pass through Parts One and Two before you spend a rupee.'}</p><button class="qz-next" type="button">Try again</button>`; $('.qz-next', box).onclick = () => { i = 0; score = 0; render(); }; return; }
    const [q, opts, a, why] = Q[i];
    box.innerHTML = `<div class="qz-top"><span>Question ${i + 1} of ${Q.length}</span><span>Score ${score}</span></div><p class="qz-q">${esc(q)}</p><div class="qz-opts">${opts.map((t, j) => `<button type="button" data-j="${j}">${esc(t)}</button>`).join('')}</div><div class="qz-res"></div>`;
    $$('.qz-opts button', box).forEach(b => b.onclick = () => { const j = +b.dataset.j; $$('.qz-opts button', box).forEach((x, k) => { x.disabled = true; if (k === a) x.classList.add('right'); else if (k === j) x.classList.add('wrong'); }); if (j === a) score++; $('.qz-res', box).innerHTML = `<p class="qz-why">${j === a ? 'Right. ' : 'Not quite. '}${esc(why)}</p><button class="qz-next" type="button">${i + 1 < Q.length ? 'Next question' : 'See your score'}</button>`; $('.qz-next', box).onclick = () => { i++; render(); }; });
  }
  render();
})();
})();
