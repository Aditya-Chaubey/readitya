/* lrn · No.42 · Dear Reader: How to Start a Newsletter People Read (and Pay For) */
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
const inr = v => (v < 0 ? '−' : '') + '₹' + Math.round(Math.abs(v)).toLocaleString('en-IN');
const kfmt = v => { const a = Math.abs(v), s = v < 0 ? '−' : ''; if (a >= 1e5) return s + '₹' + (a / 1e5).toFixed(1).replace(/\.0$/, '') + 'L'; if (a >= 1e3) return s + '₹' + (a / 1e3).toFixed(a >= 1e4 ? 0 : 1).replace(/\.0$/, '') + 'k'; return s + '₹' + Math.round(a); };
const num = v => Math.round(v).toLocaleString('en-IN');
const nk = v => v >= 1000 ? (v / 1000).toFixed(v >= 1e4 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(Math.round(v));
function seeded(s) { s = s % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

/* ════ theme ════ */
const C = { bg: '#1d2546', grid: 'rgba(255,255,255,.07)', grid2: 'rgba(255,255,255,.22)', ax: '#a3abc9', ink: '#f3efe6', mute: '#6c759c', y: '#ffcf5a', r: '#ff7a62', b: '#86a8ff', g: '#62d6a4', p: '#ff9ec0', paper: '#f6efe0', red: '#e8412c', blue: '#2f5bd3' };
const F = { ui: 'Mukta, system-ui, sans-serif', mono: '"Courier Prime", ui-monospace, monospace', disp: '"Roboto Slab", Georgia, serif', hand: 'Kalam, cursive' };
const fnt = (w, s, f = F.ui) => `${w} ${s}px ${f}`;

/* ════ responsive canvases ════ */
const figs = [];
function mk(id, opt = {}) {
  const cv = document.getElementById(id), c = cv.getContext('2d'), aw = +cv.getAttribute('width'), ah = +cv.getAttribute('height');
  const o = { cv, c, W: aw, H: ah, sm: false, draw: null };
  o.fit = () => { const w = cv.clientWidth || aw, sm = w < 620, h = Math.round(sm ? Math.max(w * ah / aw, opt.mh || 300) : w * ah / aw), dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + 'px'; c.setTransform(dpr, 0, 0, dpr, 0, 0); o.W = w; o.H = h; o.sm = sm; };
  o.fit(); figs.push(o); return o;
}
let rzW = innerWidth, rzT; addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { if (Math.abs(innerWidth - rzW) < 2) return; rzW = innerWidth; figs.forEach(o => { o.fit(); o.draw && o.draw(); }); }, 160); });

/* ════ animation ════ */
const loops = []; const vio = new IntersectionObserver(es => es.forEach(e => { const o = e.target._loop; if (o) o.vis = e.isIntersecting; }), { rootMargin: '100px 0px' });
function loop(el, fn) { const o = { fn, vis: false }; el._loop = o; loops.push(o); vio.observe(el); }
let lastT = performance.now(); (function fr(now) { const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; loops.forEach(o => o.vis && o.fn(now / 1000, dt)); requestAnimationFrame(fr); })(lastT);
function once(el, fn, th = .45) { new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th }).observe(el); }
function tween(ms, fn, done) { if (RM) { fn(1); done && done(); return; } const t0 = performance.now(); (function f(now) { const t = Math.min(1, (now - t0) / ms); fn(t); if (t < 1) requestAnimationFrame(f); else done && done(); })(t0); }

/* ════ chart drawing ════ */
function grid(c, X0, X1, ys, sy, fmt) { c.font = fnt(700, 12, F.mono); c.textAlign = 'right'; c.textBaseline = 'middle'; ys.forEach(v => { const y = sy(v); c.strokeStyle = v === 0 ? C.grid2 : C.grid; c.lineWidth = 1; c.beginPath(); c.moveTo(X0, y); c.lineTo(X1, y); c.stroke(); c.fillStyle = C.ax; c.fillText(fmt(v), X0 - 7, y); }); c.textBaseline = 'alphabetic'; }
function ticks(min, max, n = 5) { const st0 = (max - min) / n, mag = Math.pow(10, Math.floor(Math.log10(st0))), r = st0 / mag, st = (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * mag, out = []; for (let v = Math.ceil(min / st) * st; v <= max + 1e-9; v += st) out.push(Math.abs(v) < 1e-9 ? 0 : +v.toPrecision(12)); return out; }
function label(c, txt, x, y, col, align = 'left', bg = 'rgba(21,27,51,.92)') { c.font = fnt(700, 13); const w = c.measureText(txt).width; let lx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; c.fillStyle = bg; c.fillRect(lx - 5, y - 13, w + 10, 20); c.fillStyle = col; c.textAlign = 'left'; c.fillText(txt, lx, y + 2); return { x: lx - 5, w: w + 10 }; }
function xt(c, t, x, X0, X1, y) { const w = c.measureText(t).width; c.textAlign = x + w / 2 > X1 + 4 ? 'right' : x - w / 2 < X0 - 4 ? 'left' : 'center'; c.fillText(t, c.textAlign === 'right' ? Math.min(x, X1 + 4) : x, y); c.textAlign = 'center'; }
function dashed(c, x0, y0, x1, y1, col, w = 1.2, d = [4, 4]) { c.save(); c.setLineDash(d); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.restore(); }
function segs(id, fn) { const el = $('#' + id); const bs_ = $$('button', el); bs_.forEach(b => b.addEventListener('click', () => { bs_.forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); })); }
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

/* ════ shared model: Ira & Kabir's growth (tuned in Node: wk12≈920, wk26≈2,370, wk52≈6,090) ════ */
function growth(h = 4, x = 1, u = 0.4, ref = 1) {
  const r = seeded(7); let s = 38; const out = [s], parts = [];
  for (let w = 1; w <= 52; w++) {
    const friends = w <= 4 ? [0, 52, 40, 28, 16][w] : 0;
    const promo = h * 4 * (1 + w / 20), net = 1.1 * Math.sqrt(s) * Math.min(1, w / 8), cross = x > 0 ? x * 100 / 4.33 : 0, refr = ref && w >= 12 ? s * 0.005 : 0, noise = 0.75 + 0.5 * r();
    const nw = friends + (promo + net + cross + refr) * noise, lost = s * u / 100;
    s = s + nw - lost; out.push(Math.round(s)); parts.push({ nw, lost });
  }
  return { out, parts };
}
const BASE = growth().out;

/* ════ chrome: contents menu, masthead, progress, reveals, lightbox ════ */
const mast = $('#mast'), hero = $('#hero'), prog = $('#progress');
const tocItems = $$('section[data-ch], .part'), toc = $('#toc'), tocBtn = $('#toc-btn'); let n = 0;
toc.innerHTML = tocItems.map(s => s.classList.contains('part') ? `<a href="#${s.id}" class="tpart">${esc($('span', s).textContent)} · ${esc($('h2', s).textContent)}</a>` : `<a href="#${s.id}"><small>${s.id === 'ch-open' ? '00' : s.id === 'ch-end' ? '—' : String(++n).padStart(2, '0')}</small>${esc(s.dataset.ch)}</a>`).join('');
const tocLinks = $$('a', toc); const closeToc = () => { toc.hidden = true; tocBtn.setAttribute('aria-expanded', 'false'); };
tocBtn.addEventListener('click', () => { const o = toc.hidden; toc.hidden = !o; tocBtn.setAttribute('aria-expanded', String(o)); });
tocLinks.forEach(a => a.addEventListener('click', closeToc));
document.addEventListener('click', e => { if (!toc.hidden && !toc.contains(e.target) && !tocBtn.contains(e.target)) closeToc(); });

/* mailbag widget */
const mb = $('#mailbag'), mbI = $('#mb-issue'), mbS = $('#mb-subs'), mbR = $('#mb-rev'), mbN = $('#mb-note'); let mbCur = '', flashT;
const mbSecs = $$('section[data-mb]');
function setMb(s) {
  if (s.dataset.mb === mbCur) return; mbCur = s.dataset.mb;
  const [i, sub, rev, note] = mbCur.split('|');
  const ch = (el, v) => { if (el.textContent !== v) { el.textContent = v; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } };
  ch(mbI, i === '—' ? '—' : '#' + i); ch(mbS, sub); ch(mbR, '₹' + rev); mbN.textContent = note;
  mb.classList.add('flash'); clearTimeout(flashT); flashT = setTimeout(() => mb.classList.remove('flash'), 3200);
}

let lastY = 0;
function onScroll() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight;
  prog.style.width = (h > 0 ? y / h * 100 : 0) + '%'; mast.classList.toggle('solid', y > hh - 80);
  if (y > hh && y > lastY + 4) mast.classList.add('hide'); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y;
  const mid = innerHeight * .45; let ci = -1; tocItems.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) ci = i; }); tocLinks.forEach((a, i) => a.classList.toggle('cur', i === ci));
  // mailbag
  const srcTop = $('.sources').getBoundingClientRect().top;
  mb.hidden = y < hh * .6 || srcTop < innerHeight * .7;
  let cur = null; mbSecs.forEach(s => { if (s.getBoundingClientRect().top < mid) cur = s; }); if (cur) setMb(cur);
  const hit = document.elementsFromPoint(140, innerHeight - 60).concat(document.elementsFromPoint(260, innerHeight - 140)).find(e => !mb.contains(e) && e.closest && e.closest('.fig,.tbl-wrap,.part,.photo,.story-card,.gallery,.ideas,.split'));
  mb.classList.toggle('dim', !!hit);
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

$$('.prose > p, .prose > h3, .photo, .pcard, .fig, .terms > div, .order li, .callout, .ideas > div, .ticks li, .tbl-wrap').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .04 });
$$('.rv').forEach(el => io.observe(el));
const lb = $('#lightbox');
$$('.zoomable img').forEach(img => img.addEventListener('click', () => { $('img', lb).src = img.src; $('p', lb).textContent = (img.closest('figure').querySelector('figcaption')?.textContent || '').replace('Tap to enlarge', '').trim(); lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true);
addEventListener('keydown', e => { if (e.key === 'Escape') { lb.hidden = true; closeToc(); } });

/* ════ hero: a sky of airmail envelopes drifting toward you; the pointer opens them ════ */
(() => {
  const cv = $('#herocanvas'); if (!cv) return; const c = cv.getContext('2d'); let W = 0, H = 0;
  const r = seeded(42); const env = []; const stars = [];
  for (let i = 0; i < 46; i++) env.push({ x: r(), y: r(), z: .35 + r() * .9, rot: (r() - .5) * .6, sp: .4 + r() * .6, ph: r() * TAU, open: 0, st: ['#e8412c', '#2f5bd3', '#f6b93b', '#1f8a63', '#ff7aa2'][i % 5] });
  for (let i = 0; i < 140; i++) stars.push({ x: r(), y: r(), a: r() * .5 + .1 });
  env.sort((a, b) => a.z - b.z);
  const ptr = { x: -1e3, y: -1e3 };
  hero.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); ptr.x = e.clientX - b.left; ptr.y = e.clientY - b.top; });
  hero.addEventListener('pointerleave', () => { ptr.x = ptr.y = -1e3; });
  function size() { const dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); addEventListener('resize', size);
  function envelope(e, x, y, s, t) {
    const w = 120 * s, h = 76 * s;
    c.save(); c.translate(x, y); c.rotate(e.rot + Math.sin(t * .6 + e.ph) * .06);
    const inText = W < 760 ? y > H * .2 : (y > H * .36 && x < Math.min(W, 1150) * .72);
    c.globalAlpha = (.35 + e.z * .55) * (inText ? .16 : 1);
    // body
    c.fillStyle = '#f6efe0'; c.fillRect(-w / 2, -h / 2, w, h);
    // airmail border
    const seg = 9 * s; c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.rect(-w / 2 + 5 * s, -h / 2 + 5 * s, w - 10 * s, h - 10 * s); c.clip('evenodd');
    for (let k = -w; k < w + h; k += seg * 2) { c.fillStyle = (k / (seg * 2)) % 2 ? '#2f5bd3' : '#e8412c'; c.beginPath(); c.moveTo(-w / 2 + k, -h / 2); c.lineTo(-w / 2 + k + seg, -h / 2); c.lineTo(-w / 2 + k + seg - h, h / 2); c.lineTo(-w / 2 + k - h, h / 2); c.fill(); }
    c.restore();
    // stamp
    c.fillStyle = e.st; c.fillRect(w / 2 - 26 * s, -h / 2 + 10 * s, 16 * s, 19 * s);
    // address lines
    c.fillStyle = 'rgba(30,27,38,.35)'; for (let k = 0; k < 3; k++) c.fillRect(-w * .18, h * .02 + k * 9 * s, w * (k === 2 ? .3 : .42), 2.2 * s);
    // flap: closed → open (a letter peeks out)
    const o = e.open;
    if (o > .02) { c.fillStyle = '#fffaf0'; const lh = h * .7 * o; c.fillRect(-w * .38, -h / 2 - lh, w * .76, lh + 4); c.fillStyle = 'rgba(30,27,38,.4)'; c.font = `400 ${Math.max(8, 13 * s)}px Kalam, cursive`; c.textAlign = 'left'; if (o > .5) c.fillText('Dear Reader,', -w * .32, -h / 2 - lh + 16 * s); }
    c.strokeStyle = 'rgba(30,27,38,.28)'; c.lineWidth = 1.2; c.beginPath();
    c.moveTo(-w / 2, -h / 2); c.lineTo(0, -h / 2 + h * .55 * (1 - 2 * o)); c.lineTo(w / 2, -h / 2); c.stroke();
    c.restore();
  }
  function draw(t) {
    c.clearRect(0, 0, W, H);
    stars.forEach(s => { c.fillStyle = `rgba(255,236,190,${s.a * (.6 + .4 * Math.sin(t + s.x * 30))})`; c.fillRect(s.x * W, s.y * H, 1.5, 1.5); });
    const sc = Math.min(1.1, Math.max(.6, W / 1300));
    env.forEach(e => {
      const x = ((e.x * (W + 300) + t * 18 * e.sp * e.z) % (W + 300)) - 150;
      const y = e.y * H * .82 + Math.sin(t * .4 + e.ph) * 14;
      const d = Math.hypot(x - ptr.x, y - ptr.y), near = d < 150 * sc ? 1 : 0;
      e.open += ((near || (RM ? 0 : (Math.sin(t * .3 + e.ph * 3) > .985 ? 1 : 0))) - e.open) * .08;
      envelope(e, x, y, e.z * sc, t);
    });
  }
  if (RM) { draw(3); addEventListener('resize', () => draw(3)); } else loop(hero, t => { if (W !== cv.clientWidth || H !== cv.clientHeight) size(); draw(t); });
  draw(0);
})();

/* ════ FIG 1: timeline ════ */
(() => {
  const card = $('#tl-card'), dots = $('#tl-dots'); if (!card) return;
  const S = [
    ['c.1570s', 'The Fugger newsletters', 'Augsburg\'s Fugger banking family gathers handwritten news from agents across Europe: a private, paid-for news service decades before regular printed newspapers.', 'People have always paid to know things first.'],
    ['1704', 'The Boston News-Letter', 'Postmaster John Campbell starts a weekly. In an early issue he invites advertisers "at a Reasonable Rate". Readers plus advertisers: the model is born.', 'Weekly, plus sponsors, from day one.'],
    ['1780', 'Hicky\'s Bengal Gazette', 'India\'s first printed newspaper mocks the powerful. The Governor-General\'s council bars it from the post office; in 1782 its press is seized.', 'Whoever controls delivery controls you.'],
    ['1978', 'The first mass email', 'A marketer at Digital Equipment Corporation emails a product announcement to a few hundred users of ARPANET, the internet\'s ancestor. People complain.', 'Unwanted email has annoyed people from the start.'],
    ['2015', 'Morning Brew', 'Two Michigan students start a breezy business email for classmates. Five years later a majority stake sells to Insider, in a deal reported at about $75 million.', 'A voice people like is a business.'],
    ['2017', 'Substack', 'Chris Best, Hamish McKenzie and Jairaj Sethi launch a platform that makes paid newsletters free to start, taking 10% of subscription revenue.', 'Charging readers becomes a button.'],
    ['2019', 'Finception → Finshots', 'Four friends in Bengaluru explain one business story a day in three minutes. Zerodha backs them; the audience later launches Ditto Insurance.', 'A format plus a beat builds trust in India too.'],
    ['2021', 'Opens stop meaning much', 'HubSpot buys The Hustle (February). In September, Apple\'s Mail Privacy Protection starts pre-loading emails, so "opens" get inflated.', 'Count clicks and replies, not opens.'],
    ['2023', 'Substack Notes', 'In April Substack adds a social feed. Recommendations and the app become a discovery network inside the platform.', 'Platforms now help small writers get found.'],
    ['2024', 'The inbox gets stricter', 'From February, Gmail and Yahoo require bulk senders to authenticate, offer one-click unsubscribe and keep spam complaints under 0.3%.', 'Only email people who asked.'],
    ['2025', '5 million paid', 'In March Substack passes 5 million paid subscriptions; in July it raises $100 million at about a $1.1 billion valuation.', 'People really do pay for writing.'],
    ['2026', 'Is it human?', 'In July Substack lets readers scan posts with an AI detector from Pangram. Writers split; readers mostly cheer.', 'Your human voice is the product.']
  ];
  let i = 0;
  dots.innerHTML = S.map((s, k) => `<button type="button" aria-label="${esc(s[0])}"></button>`).join('');
  const show = k => { i = clamp(k, 0, S.length - 1); const s = S[i]; card.innerHTML = `<div class="tl-year">${esc(s[0])}</div><div><h4>${esc(s[1])}</h4><p>${esc(s[2])}</p><span class="lesson">→ ${esc(s[3])}</span></div>`; $$('button', dots).forEach((b, j) => b.classList.toggle('on', j === i)); $('#tl-prev').disabled = i === 0; $('#tl-next').disabled = i === S.length - 1; };
  $('#tl-prev').addEventListener('click', () => show(i - 1)); $('#tl-next').addEventListener('click', () => show(i + 1));
  $$('button', dots).forEach((b, j) => b.addEventListener('click', () => show(j)));
  show(0);
})();

/* ════ FIG 2: rented vs owned reach ════ */
(() => {
  const o = mk('ownCv', { mh: 320 }), R = $('#own-r'), Cc = $('#own-c'), E = $('#own-e'), rd = $('#own-read');
  o.draw = () => {
    const { c, W, H, sm } = o, r = +R.value / 100, cut = +Cc.value / 100, e = +E.value / 100, N = 5000;
    $('#own-r-o').textContent = R.value + '%'; $('#own-c-o').textContent = '−' + Cc.value + '%'; $('#own-e-o').textContent = E.value + '%';
    c.clearRect(0, 0, W, H);
    const X0 = sm ? 44 : 60, X1 = W - 18, Y0 = H - 34, Y1 = 22, max = 3000, sx = m => X0 + m / 24 * (X1 - X0), sy = v => Y0 - v / max * (Y0 - Y1);
    grid(c, X0, X1, [0, 1000, 2000, 3000], sy, v => nk(v));
    c.fillStyle = C.ax; c.font = fnt(700, 12, F.mono); c.textAlign = 'center';
    [0, 6, 12, 18, 24].forEach(m => xt(c, sm ? m + 'm' : 'month ' + m, sx(m), X0, X1, H - 12));
    const rg = seeded(3); const pl = [], em = [];
    for (let m = 0; m <= 24; m++) { const wig = 1 + (rg() - .5) * .25; pl.push(N * r * (m >= 9 ? 1 - cut : 1) * wig); em.push(N * e * (1 + (rg() - .5) * .06)); }
    dashed(c, sx(9), Y1, sx(9), Y0, 'rgba(255,122,98,.6)');
    c.fillStyle = C.r; c.font = fnt(700, 12); c.textAlign = 'left'; if (cut > 0) c.fillText(sm ? 'algo change' : 'algorithm change', sx(9) + 6, Y1 + 12);
    const line = (arr, col) => { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); arr.forEach((v, m) => { const x = sx(m), y = sy(Math.min(max, v)); m ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); };
    c.fillStyle = 'rgba(98,214,164,.12)'; c.beginPath(); c.moveTo(sx(0), Y0); em.forEach((v, m) => c.lineTo(sx(m), sy(v))); c.lineTo(sx(24), Y0); c.fill();
    line(em, C.g); line(pl, C.r);
    const a = pl.slice(-6).reduce((s, v) => s + v, 0) / 6, b = em.slice(-6).reduce((s, v) => s + v, 0) / 6;
    const ly1 = sy(Math.min(max, b)), ly2 = sy(Math.min(max, a)); let l1 = ly1 - 10, l2 = ly2 - 10; if (Math.abs(l1 - l2) < 24) { if (l1 < l2) l2 = l1 + 24; else l1 = l2 + 24; }
    label(c, sm ? 'Email' : 'Email subscribers', X1 - 4, l1, C.g, 'right'); label(c, sm ? 'Followers' : 'Social followers', X1 - 4, l2, C.r, 'right');
    rd.innerHTML = `After the change, a post reaches about <b>${num(a)}</b> of 5,000 followers, while an issue is read by about <b>${num(b)}</b> of 5,000 subscribers. ${b > a ? `The list reaches <b class="g">${(b / a).toFixed(1)}×</b> as many people, and nobody can turn that dial down.` : 'Here the platform still wins on reach, but it can change its mind tomorrow; your list can\'t be taken away.'}`;
  };
  [R, Cc, E].forEach(x => x.addEventListener('input', o.draw)); o.draw();
})();

/* ════ FIG 3: four engines by list size ════ */
(() => {
  const o = mk('engCv', { mh: 330 }), rd = $('#eng-read'); let n = 5000;
  const eng = [
    ['Paid subscriptions', C.y, v => v * .03 * 150 * .87],
    ['Sponsors', C.b, v => v >= 2000 ? v * .4 / 1000 * 1800 * 2 : 0],
    ['Products', C.p, v => v >= 1000 ? v * .3 : 0],
    ['Affiliates', C.g, v => v * .2]
  ];
  const MAXN = 20000;
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    const X0 = sm ? 46 : 62, X1 = W - 16, Y0 = H - 34, Y1 = sm ? 58 : 34, max = 120000, sx = v => X0 + v / MAXN * (X1 - X0), sy = v => Y0 - v / max * (Y0 - Y1);
    grid(c, X0, X1, [0, 30000, 60000, 90000, 120000], sy, v => kfmt(v));
    c.fillStyle = C.ax; c.font = fnt(700, 12, F.mono); [0, 5000, 10000, 15000, 20000].forEach(v => xt(c, nk(v) + (v && !sm ? ' readers' : ''), sx(v), X0, X1, H - 12));
    const steps = 200; let base = new Array(steps + 1).fill(0);
    eng.forEach(([nm, col, f]) => {
      const top = base.map((b, k) => b + f(k / steps * MAXN));
      c.fillStyle = col; c.globalAlpha = .82; c.beginPath();
      top.forEach((v, k) => { const x = sx(k / steps * MAXN), y = sy(v); k ? c.lineTo(x, y) : c.moveTo(x, y); });
      for (let k = steps; k >= 0; k--) c.lineTo(sx(k / steps * MAXN), sy(base[k])); c.closePath(); c.fill(); c.globalAlpha = 1; base = top;
    });
    // legend
    c.font = fnt(700, 12.5); let lx = X0 + 6, ly = sm ? 16 : Y1 - 18 + 6;
    if (sm) { eng.forEach(([nm, col], k) => { const x = X0 + (k % 2) * ((X1 - X0) / 2), y = 14 + Math.floor(k / 2) * 18; c.fillStyle = col; c.fillRect(x, y - 9, 10, 10); c.fillStyle = C.ink; c.textAlign = 'left'; c.fillText(nm, x + 15, y); }); }
    else { eng.forEach(([nm, col]) => { c.fillStyle = col; c.fillRect(lx, ly - 9, 10, 10); c.fillStyle = C.ink; c.textAlign = 'left'; c.fillText(nm, lx + 15, ly); lx += c.measureText(nm).width + 34; }); }
    // marker
    const x = sx(n), vals = eng.map(e => e[2](n)), tot = vals.reduce((a, b) => a + b, 0);
    c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, Y1); c.lineTo(x, Y0); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x, sy(tot), 6, 0, TAU); c.fill();
    label(c, kfmt(tot) + '/month', x + (x > W * .7 ? -10 : 10), Math.max(Y1 + 14, sy(tot) - 12), C.ink, x > W * .7 ? 'right' : 'left');
    const parts = eng.map((e, k) => vals[k] > 0 ? `${e[0].toLowerCase()} <b>${kfmt(vals[k])}</b>` : null).filter(Boolean);
    rd.innerHTML = `At <b>${num(n)}</b> readers the model makes about <b>${inr(tot)}</b> a month: ${parts.join(', ')}. ${n < 2000 ? 'Sponsors haven\'t switched on yet; at this size the list is the asset, not the income.' : n < 8000 ? 'Paid subscriptions lead, with sponsors a strong second once the audience is clear.' : 'Every engine is running; this is where newsletters become small businesses.'}`;
  };
  const set = e => { const b = o.cv.getBoundingClientRect(), X0 = o.sm ? 46 : 62, X1 = o.W - 16; n = Math.round(clamp((e.clientX - b.left - X0) / (X1 - X0), 0, 1) * MAXN / 100) * 100; o.draw(); };
  let dn = false; o.cv.addEventListener('pointerdown', e => { dn = true; set(e); }); addEventListener('pointerup', () => dn = false); o.cv.addEventListener('pointermove', e => { if (dn || e.pointerType === 'mouse') set(e); });
  o.draw();
  once(o.cv, () => { const a = 300; tween(1600, t => { n = Math.round(lerp(a, 5000, t) / 100) * 100; o.draw(); }); });
})();

/* ════ FIG 4: idea scorer (radar) ════ */
(() => {
  const o = mk('scCv', { mh: 300 }), box = $('#sc-sl'), rd = $('#sc-read'); if (!box) return;
  const SH = ['Edge', 'Fun', 'Audience', 'Will pay', 'Sponsors', 'Topics'];
  const AX = [['Your edge', 'What you have that others don\'t'], ['Fun for 52 weeks', 'Will you still enjoy it in month 10?'], ['Audience size', 'How many people care'], ['Will pay', 'Would fans pay for extras?'], ['Sponsor appeal', 'Is the audience easy to sell?'], ['Topic supply', 'Can you fill 52 issues?']];
  const NAMES = ['Bollywood insider', 'How things work', 'How Bollywood works'], COLS = [C.p, C.b, C.y];
  const S = [[8, 7, 9, 4, 7, 5], [3, 9, 7, 4, 3, 10], [8, 9, 8, 6, 7, 9]]; let cur = 0;
  function sliders() { box.innerHTML = AX.map((a, k) => `<div class="isl"><label for="sc${k}">${a[0]}</label><input type="range" id="sc${k}" min="0" max="10" step="1" value="${S[cur][k]}"><output>${S[cur][k]}</output><small>${a[1]}</small></div>`).join(''); $$('input', box).forEach((inp, k) => inp.addEventListener('input', () => { S[cur][k] = +inp.value; inp.nextElementSibling.textContent = inp.value; o.draw(); })); }
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2 + 4, R = Math.min(W, H) / 2 - (sm ? 46 : 56), ang = k => -Math.PI / 2 + k * TAU / 6;
    for (let g = 2; g <= 10; g += 2) { c.strokeStyle = g === 10 ? C.grid2 : C.grid; c.beginPath(); for (let k = 0; k <= 6; k++) { const a = ang(k % 6), r = R * g / 10; k ? c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } c.stroke(); }
    c.font = fnt(700, sm ? 11.5 : 12.5); c.fillStyle = C.ax;
    AX.forEach((a, k) => { const an = ang(k), x = cx + Math.cos(an) * (R + 14), y = cy + Math.sin(an) * (R + 14); c.textAlign = Math.abs(Math.cos(an)) < .2 ? 'center' : Math.cos(an) > 0 ? 'left' : 'right'; c.textBaseline = Math.sin(an) < -.5 ? 'bottom' : Math.sin(an) > .5 ? 'top' : 'middle'; c.fillText(SH[k], x, y); });
    c.textBaseline = 'alphabetic';
    [0, 1, 2].sort((a, b) => (a === cur) - (b === cur)).forEach(i => {
      c.beginPath(); S[i].forEach((v, k) => { const an = ang(k), r = R * v / 10; k ? c.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r) : c.moveTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); }); c.closePath();
      c.globalAlpha = i === cur ? .32 : .08; c.fillStyle = COLS[i]; c.fill(); c.globalAlpha = i === cur ? 1 : .45; c.strokeStyle = COLS[i]; c.lineWidth = i === cur ? 3 : 1.5; c.stroke(); c.globalAlpha = 1;
    });
    const tot = S.map(s => s.reduce((a, b) => a + b, 0)), best = tot.indexOf(Math.max(...tot));
    const weak = AX[S[cur].indexOf(Math.min(...S[cur]))][0].toLowerCase();
    rd.innerHTML = `<b>${NAMES[cur]}</b> scores <b>${tot[cur]}/60</b>. Its weakest side is <b>${weak}</b>. Highest overall right now: <b>${NAMES[best]}</b> (${tot[best]}). ${tot[cur] < 36 ? '<span class="r">Below about 36, think twice or combine it with something.</span>' : ''}`;
  };
  segs('sc-tabs', v => { cur = +v; sliders(); o.draw(); });
  sliders(); o.draw();
})();

/* ════ FIG 5: anatomy of an issue ════ */
(() => {
  const mail = $('#anat-mail'), note = $('#anat-note'); if (!mail) return;
  const P = {
    from: ['From name', 'Use a person and the brand: "Ira & Kabir from The Interval". People open emails from people. Keep it the same every week so it becomes familiar.'],
    subj: ['Subject line', 'Make a specific promise or a question, in under about 50 characters so it isn\'t cut off on phones. "Why does a ₹200 crore film still flop?" beats "The Interval #14". Avoid ALL CAPS and clickbait you can\'t pay off.'],
    pre: ['Preview text', 'The grey line after the subject in most inboxes. Use it as a second hook, not "View in browser". It\'s free real estate.'],
    hook: ['The hook', 'Open with a scene or a surprising fact, not "Welcome back!". Your first two lines decide whether people keep reading or archive you.'],
    main: ['The explainer', 'One question, answered completely, in plain words. A diagram or one striking number helps. Define every term once. This is what people forward.'],
    num: ['The Number', 'A short recurring segment. Readers love rituals, and small segments are quick to write on busy weeks.'],
    set: ['From the Set', 'The insider note: the thing nobody else has. Always anonymous unless the source agreed otherwise. This is the paid-tier teaser later.'],
    spon: ['Sponsor slot', 'Clearly labelled, short, written in your voice, and only for things you\'d recommend anyway. Readers forgive ads; they don\'t forgive being misled.'],
    ask: ['The ask', 'One action per issue: forward it, refer a friend, or reply. Rotate them. Morning Brew put a referral link and counter in every issue.'],
    reply: ['Sign-off and reply prompt', 'End with a question readers can answer in one line. Replies tell you what to write next and help your emails land in the inbox.'],
    foot: ['Footer', 'Your address or contact line, why they got this email, and a clear one-click unsubscribe. Required by Gmail and Yahoo for bulk senders, and good manners.']
  };
  const h = (k, inner) => `<button type="button" class="hot" data-k="${k}"><span class="k">${P[k][0]}</span>${inner}</button>`;
  mail.innerHTML = `<div class="mail-top">${h('from', '<b>Ira &amp; Kabir · The Interval</b>')}${h('subj', '<b>Why does a ₹200 crore film still flop?</b>')}${h('pre', '<span style="color:#667">The poster number isn\'t the producer\'s number. Here\'s the maths.</span>')}</div>
  <div class="mail-body"><h5 style="margin-bottom:8px">THE INTERVAL · Issue 14</h5>
  ${h('hook', 'Last Friday a big film "crossed ₹200 crore". On Monday, a producer friend told Ira it was a disaster. Both were true.')}
  ${h('main', '<b>Gross, net and share, explained.</b> The figure on the poster includes ticket tax; then cinemas keep their cut; then the distributor takes its fee… <i>(diagram)</i>')}
  ${h('num', '<b>The Number:</b> 12 people in one star\'s travelling team, all billed to the film.')}
  ${h('set', '<b>From the Set:</b> "We cut two songs to save a week of shooting." (an assistant director)')}
  ${h('spon', '<span style="color:#888">SPONSORED</span> · A six-week weekend course in film editing…')}
  ${h('ask', 'Know someone who reads box-office headlines? <u>Forward this</u> (or share your link: 3 referrals unlock our Interval Extra).')}
  ${h('reply', 'What should we explain next? Hit reply. — Ira &amp; Kabir')}
  ${h('foot', '<span style="color:#888;font-size:12.5px">You signed up at theinterval… · Unsubscribe in one click</span>')}</div>`;
  const show = k => { $$('.hot', mail).forEach(b => b.classList.toggle('on', b.dataset.k === k)); note.innerHTML = `<h4>${esc(P[k][0])}</h4><p style="margin:0">${esc(P[k][1])}</p>`; };
  $$('.hot', mail).forEach(b => b.addEventListener('click', () => show(b.dataset.k)));
  show('subj');
})();

/* ════ FIG 6: topic slot machine ════ */
(() => {
  const els = [0, 1, 2].map(i => $('#sl' + i + ' b')), rd = $('#sl-read'); if (!els[0]) return;
  const R = [
    ['🎬 How box office is counted', '🎬 Star entourages', '🎬 How a song becomes a reel', '🎬 The CBFC certificate', '🎬 How casting works', '🎬 Junior artistes', '🎬 How OTT deals work', '🎬 How a trailer is cut', '🎬 How a film is financed', '🎬 Release-date clashes', '🎬 How dubbing works', '🎬 Film City, explained', '🎬 Award-show economics', '🎬 How stunts are done safely', '🌍 How cities are planned', '🌍 How the guillotine worked', '🌍 How a metro tunnel is dug', '🌍 How a cricket ball swings', '🌍 How a ticket price is set', '🌍 How a rumour spreads'],
    ['told through one number', 'the myth vs the reality', 'a day in the life of one person', 'its secret history', 'what it costs, line by line', 'how it goes wrong', 'Bollywood vs Hollywood', 'explained to a 12-year-old', 'five things nobody tells you', 'from the insider\'s side'],
    ['a flow diagram', 'a cost breakdown bar', 'an archive photo', 'a hand-drawn map', 'a timeline', 'a before/after pair', 'one giant number', 'an annotated still', 'a reader poll', 'a 60-second reel version']
  ];
  const rnd = seeded(2027); let cur = [0, 0, 0]; let bank = store.get('lrn-newsletter-ideas', []);
  const showBank = () => { rd.innerHTML = bank.length ? `Idea bank (<b>${bank.length}</b>): ${bank.slice(-5).map(esc).join(' · ')}${bank.length > 5 ? ' …' : ''}` : 'Your idea bank is empty. Pull the lever, then save the good ones.'; };
  function spin() {
    $$('.slot').forEach(s => s.classList.add('spin'));
    const target = R.map(r => Math.floor(rnd() * r.length)); let k = 0;
    const step = () => { k++; els.forEach((e, i) => { if (k < 6 + i * 4) e.textContent = R[i][Math.floor(rnd() * R[i].length)]; else { e.textContent = R[i][target[i]]; e.parentElement.classList.remove('spin'); } }); if (k < 15) setTimeout(step, RM ? 0 : 70); else cur = target; };
    step();
  }
  $('#sl-go').addEventListener('click', spin);
  $('#sl-save').addEventListener('click', () => { const t = `${R[0][cur[0]].slice(3)}, ${R[1][cur[1]]}, with ${R[2][cur[2]]}`; if (!bank.includes(t)) bank.push(t); store.set('lrn-newsletter-ideas', bank); showBank(); });
  $('#sl-clear').addEventListener('click', () => { bank = []; store.set('lrn-newsletter-ideas', bank); showBank(); });
  cur = [0, 4, 1]; els.forEach((e, i) => e.textContent = R[i][cur[i]]); showBank();
})();

/* ════ FIG 7: platform fees ════ */
(() => {
  const o = mk('feeCv', { mh: 280 }), N = $('#fe-n'), P = $('#fe-p'), X = $('#fe-x'), Wv = $('#fe-w'), rd = $('#fee-read'); const USD = 88;
  o.draw = () => {
    const { c, W, H, sm } = o, n = +N.value, p = +P.value / 100, x = +X.value, paid = Math.round(n * p), rev = paid * x;
    $('#fe-n-o').textContent = num(n); $('#fe-p-o').textContent = P.value + '%'; $('#fe-x-o').textContent = '₹' + x;
    const proc = rev * .03;
    const rows = [
      ['Substack', (Wv.checked ? 0 : rev * .10), Wv.checked ? 'fee waived' : '10% of revenue'],
      ['beehiiv', (n > 2500 || paid > 0) ? 49 * USD : 0, (n > 2500 || paid > 0) ? '~$49/mo plan' : 'free plan'],
      ['Ghost', 29 * USD, '~$29/mo plan']
    ].map(r => ({ nm: r[0], fee: r[1] + proc, plat: r[1], note: r[2], keep: rev - r[1] - proc }));
    c.clearRect(0, 0, W, H);
    const L = sm ? 74 : 100, X1 = W - (sm ? 12 : 20), top = 30, bh = (H - top - 26) / 3 - 14, max = Math.max(rev, ...rows.map(r => r.fee), 1000), sx = v => L + v / max * (X1 - L);
    c.font = fnt(700, 12, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText(sm ? `${kfmt(rev)}/month · ${num(paid)} paying` : `Revenue ${inr(rev)}/month from ${num(paid)} paying readers`, sm ? 12 : L, 16);
    const best = rows.reduce((a, b) => b.fee < a.fee ? b : a);
    rows.forEach((r, i) => {
      const y = top + i * (bh + 14);
      c.fillStyle = C.ink; c.font = fnt(800, sm ? 14 : 16); c.textAlign = 'right'; c.fillText(r.nm, L - 10, y + bh / 2 + 5);
      c.fillStyle = C.bg; c.fillRect(L, y, X1 - L, bh);
      const kw = Math.max(0, r.keep), fw = r.fee;
      c.fillStyle = C.g; c.fillRect(L, y, sx(Math.min(kw, max)) - L, bh);
      c.fillStyle = C.r; c.fillRect(sx(Math.min(kw, max)), y, sx(Math.min(max, kw + fw)) - sx(Math.min(kw, max)), bh);
      c.font = fnt(700, sm ? 11.5 : 13); c.textAlign = 'left'; c.fillStyle = '#0c1022';
      const keepTxt = sm ? 'keep ' + kfmt(r.keep) : `you keep ${inr(r.keep)}`, feeTxt = `costs ${sm ? kfmt(r.fee) : inr(r.fee)}${sm ? '' : ' · ' + r.note}`;
      if (sx(kw) - L > c.measureText(keepTxt).width + 14) c.fillText(keepTxt, L + 8, y + bh / 2 + 5);
      const fx = sx(Math.min(max, kw + fw)) + 8; const tw = c.measureText(feeTxt).width; c.fillStyle = r === best ? C.y : C.ax;
      if (fx + tw < X1) c.fillText(feeTxt, fx, y + bh / 2 + 5); else { c.textAlign = 'right'; c.fillStyle = '#0c1022'; c.fillText(feeTxt, sx(Math.min(max, kw + fw)) - 8, y + bh / 2 + 5); }
    });
    const cross = (29 * USD) / .10;
    rd.innerHTML = `At ${inr(rev)} a month, <b>${best.nm}</b> costs least (${inr(best.fee)} including processing). ${Wv.checked ? 'With the fee waived, Substack is close to free, but plan for the waiver ending.' : rev < cross ? `Substack's 10% stays cheaper than a ~$29 flat plan until revenue passes about <b>${inr(cross)}</b> a month.` : `Above about <b>${inr(cross)}</b> a month, a flat fee beats a 10% cut; this is when moving can make sense.`}`;
  };
  [N, P, X].forEach(x => x.addEventListener('input', o.draw)); Wv.addEventListener('change', o.draw); o.draw();
})();

/* ════ FIG 8: weekly planner ════ */
(() => {
  const tb = $('#pl-tbl tbody'), bars = $('#pl-bars'), rd = $('#pl-read'), A = $('#pl-a'), B = $('#pl-b'); if (!tb) return;
  const T = [['Pick topic & outline', 1, 'Both', .3], ['Insider calls & reporting', 4, 'Ira', .2], ['Background research', 3, 'Kabir', .4], ['Write the main draft', 4, 'Kabir', 0], ['Recurring segments', 1.5, 'Ira', .2], ['Diagram & images', 1.5, 'Kabir', .3], ['Edit & fact-check', 2, 'Both', .25], ['Subject line & schedule', .5, 'Kabir', .5], ['Social posts & Notes', 2.5, 'Ira', .4], ['Reply to readers', 1, 'Both', 0], ['Sponsors & admin', 1, 'Ira', .3]];
  const KEY = 'lrn-newsletter-plan'; const saved = store.get(KEY, null);
  const st = T.map((t, i) => saved && saved[i] ? saved[i] : { who: t[2], ai: t[3] > 0 });
  tb.innerHTML = T.map((t, i) => `<tr><td>${esc(t[0])}</td><td class="h">${t[1]}h</td><td><select data-i="${i}" aria-label="Who does ${esc(t[0])}"><option>Ira</option><option>Kabir</option><option>Both</option></select></td><td>${t[3] > 0 ? `<input type="checkbox" data-i="${i}" aria-label="AI helps with ${esc(t[0])}"> <small style="color:var(--nmute)">−${Math.round(t[3] * 100)}%</small>` : '<small style="color:var(--nmute)">keep human</small>'}</td></tr>`).join('');
  $$('select', tb).forEach(s => { s.value = st[+s.dataset.i].who; s.addEventListener('change', () => { st[+s.dataset.i].who = s.value; upd(); }); });
  $$('input', tb).forEach(s => { s.checked = st[+s.dataset.i].ai; s.addEventListener('change', () => { st[+s.dataset.i].ai = s.checked; upd(); }); });
  function upd() {
    store.set(KEY, st); $('#pl-a-o').textContent = A.value + 'h'; $('#pl-b-o').textContent = B.value + 'h';
    let ia = 0, ka = 0, saved = 0, raw = 0;
    T.forEach((t, i) => { const h = t[1] * (st[i].ai ? 1 - t[3] : 1); raw += t[1]; saved += t[1] - h; if (st[i].who === 'Ira') ia += h; else if (st[i].who === 'Kabir') ka += h; else { ia += h / 2; ka += h / 2; } });
    const cap = [+A.value, +B.value], ld = [ia, ka], max = Math.max(20, ...ld, ...cap);
    bars.innerHTML = ['Ira', 'Kabir'].map((nm, k) => `<div class="bar2"><span>${nm}</span><div class="tr"><div class="fl" style="width:${ld[k] / max * 100}%;background:${ld[k] > cap[k] ? C.r : C.g}"></div><div class="cap" style="left:${cap[k] / max * 100}%"></div></div><output>${ld[k].toFixed(1)} / ${cap[k]}h</output></div>`).join('');
    const over = ['Ira', 'Kabir'].filter((nm, k) => ld[k] > cap[k]);
    rd.innerHTML = `The issue takes <b>${(raw - saved).toFixed(1)} hours</b> a week${saved > 0 ? `; AI saves about <b>${saved.toFixed(1)}</b>` : ''}. ${over.length ? `<span class="r">${over.join(' and ')} ${over.length > 1 ? 'are' : 'is'} over capacity.</span> Move a task, cut a segment, or go fortnightly for a while: burnout kills more newsletters than bad issues.` : '<span class="g">Both of you are within what you can give.</span> Keep a little slack for weeks that go wrong.'}`;
  }
  [A, B].forEach(x => x.addEventListener('input', upd)); upd();
})();

/* ════ FIG 9: AI sorter ════ */
(() => {
  const box = $('#ai-sort'), rd = $('#ai-read'); if (!box) return;
  const L = { ai: 'AI does it', as: 'AI assists', hu: 'Human only' };
  const Q = [
    ['Transcribe a 40-minute call with an insider', 'ai', 'A perfect AI job, with your source\'s permission to record. Check every quote you use against the audio.'],
    ['Write the main explainer from scratch', 'hu', 'This is what readers pay for: your reporting, your judgment, your voice. AI can critique a draft; it shouldn\'t write it.'],
    ['Suggest ten subject lines', 'as', 'Let it draft options, then you choose and sharpen. It\'s quick, and you stay in charge of the promise.'],
    ['Confirm a box-office figure or a quote', 'hu', 'Models still invent numbers and quotes. Check primary sources yourself: trade reports, the producer, the recording.'],
    ['List every factual claim in your draft', 'ai', 'Great use: a checklist for your fact-check. The checking itself is yours.'],
    ['Make a header image of a real actor', 'hu', 'Don\'t. Indian courts have protected actors\' personality rights against AI fakes. Use licensed photos or diagrams.'],
    ['Turn the issue into a 60-second reel script', 'as', 'A fine first draft to edit. Make sure it sounds like you, and that every claim survives the shortening.'],
    ['Reply to a reader\'s heartfelt email', 'hu', 'Replies are where loyal readers are made. A machine-written reply is easy to spot and hard to forgive.']
  ];
  box.innerHTML = Q.map((q, i) => `<div class="so" data-i="${i}"><span>${esc(q[0])}</span><div class="bt">${Object.entries(L).map(([k, v]) => `<button type="button" data-v="${k}">${v}</button>`).join('')}</div><p class="why"></p></div>`).join('');
  let right = 0, done = 0;
  $$('.so', box).forEach(row => $$('button', row).forEach(b => b.addEventListener('click', () => {
    if (row.classList.contains('done')) return; const q = Q[+row.dataset.i]; row.classList.add('done'); b.classList.add('on'); done++;
    const ok = b.dataset.v === q[1]; if (ok) right++; row.classList.add(ok ? 'ok' : 'bad');
    $('.why', row).innerHTML = `${ok ? '✓' : '✗ We\'d say <b>' + L[q[1]] + '</b>.'} ${esc(q[2])}`;
    rd.innerHTML = `You matched us on <b>${right} of ${done}</b>. ${done === Q.length ? 'The pattern: AI is excellent around the writing (transcripts, checklists, drafts of small things) and risky at the core (facts, faces, voice).' : ''}`;
  })));
  rd.textContent = 'Choose for each row.';
})();

/* ════ FIG 10: a year of growth ════ */
(() => {
  const o = mk('grCv', { mh: 320 }), Hh = $('#gr-h'), Xx = $('#gr-x'), Uu = $('#gr-u'), Rr = $('#gr-r'), rd = $('#gr-read');
  let prog = 1;
  o.draw = () => {
    const { c, W, H, sm } = o, h = +Hh.value, x = +Xx.value, u = +Uu.value, ref = +Rr.value;
    $('#gr-h-o').textContent = h + 'h'; $('#gr-x-o').textContent = x; $('#gr-u-o').textContent = u.toFixed(1) + '%';
    const { out, parts } = growth(h, x, u, ref);
    c.clearRect(0, 0, W, H);
    const X0 = sm ? 46 : 60, X1 = W - 18, Y0 = H - 34, Y1 = 20, max = Math.max(8000, Math.ceil(Math.max(...out) / 2000) * 2000), sx = w => X0 + w / 52 * (X1 - X0), sy = v => Y0 - v / max * (Y0 - Y1);
    const tk = ticks(0, max, 4); grid(c, X0, X1, tk, sy, v => nk(v));
    c.fillStyle = C.ax; c.font = fnt(700, 12, F.mono); [1, 13, 26, 39, 52].forEach(w => xt(c, (sm ? '#' : 'issue ') + w, sx(w), X0, X1, H - 12));
    const nW = Math.round(52 * prog);
    // weekly new bars (bottom, scaled ×10)
    const bm = Math.max(...parts.map(p => p.nw)); const bh = (Y0 - Y1) * .28;
    parts.slice(0, nW).forEach((p, i) => { const bx = sx(i + 1), bw = Math.max(2, (X1 - X0) / 52 - 2); c.fillStyle = 'rgba(134,168,255,.35)'; c.fillRect(bx - bw / 2, Y0 - p.nw / bm * bh, bw, p.nw / bm * bh); });
    // baseline (Ira & Kabir's plan)
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1.5; c.setLineDash([5, 5]); c.beginPath(); BASE.forEach((v, w) => w ? c.lineTo(sx(w), sy(v)) : c.moveTo(sx(w), sy(v))); c.stroke(); c.setLineDash([]);
    c.strokeStyle = C.y; c.lineWidth = 3.2; c.beginPath(); out.slice(0, nW + 1).forEach((v, w) => w ? c.lineTo(sx(w), sy(v)) : c.moveTo(sx(w), sy(v))); c.stroke();
    if (prog >= 1) {
      [12, 26, 52].forEach(w => { c.fillStyle = C.y; c.beginPath(); c.arc(sx(w), sy(out[w]), 5, 0, TAU); c.fill(); });
      label(c, num(out[52]) + ' readers', sx(52) - 8, sy(out[52]) - 14, C.y, 'right');
      label(c, 'weekly new readers', X0 + 6, Y0 - bh - 8, C.b, 'left');
      if (!sm) label(c, 'paid tier at issue 26: ' + num(out[26]), sx(26) + 8, sy(out[26]) + 22, C.ink);
    }
    const lostTot = parts.reduce((s, p) => s + p.lost, 0), d = out[52] - BASE[52];
    rd.innerHTML = `After 52 issues: <b>${num(out[52])}</b> readers (${d === 0 ? 'Ira and Kabir\'s plan, the dashed line' : d > 0 ? `<span class="g">${num(d)} more</span> than the plan` : `<span class="r">${num(-d)} fewer</span> than the plan`}). About <b>${num(lostTot)}</b> people unsubscribed along the way${u < 1.2 ? ', which is normal' : ''}. ${u >= 1.2 ? '<span class="r">At this unsubscribe rate the list leaks faster than it fills; fix the content before you push promotion.</span>' : h === 0 ? 'With no promotion, the network and friends alone grow slowly.' : ''}`;
  };
  [Hh, Xx, Uu].forEach(x => x.addEventListener('input', o.draw)); Rr.addEventListener('change', o.draw);
  o.draw();
  once(o.cv, () => { prog = 0; tween(2200, t => { prog = t; o.draw(); }); });
})();

/* ════ FIG 11: inflated opens ════ */
(() => {
  const o = mk('opCv', { mh: 300 }), A = $('#op-a'), R = $('#op-r'), rd = $('#op-read');
  const N = 200, rnd = seeded(11), ord1 = [...Array(N).keys()].map(i => ({ i, k: rnd() })).sort((a, b) => a.k - b.k).map(x => x.i), ord2 = [...Array(N).keys()].map(i => ({ i, k: rnd() })).sort((a, b) => a.k - b.k).map(x => x.i);
  o.draw = () => {
    const { c, W, H, sm } = o, ap = +A.value / 100, rp = +R.value / 100; $('#op-a-o').textContent = A.value + '%'; $('#op-r-o').textContent = R.value + '%';
    const isA = new Set(ord1.slice(0, Math.round(N * ap))), isR = new Set(ord2.slice(0, Math.round(N * rp)));
    c.clearRect(0, 0, W, H);
    const cols = sm ? 20 : 40, rows = N / cols, pad = 16, legendH = 34, cw = (W - pad * 2) / cols, ch = (H - pad * 2 - legendH) / rows, r = Math.min(cw, ch) * .36;
    let rep = 0, real = 0, fake = 0;
    for (let i = 0; i < N; i++) {
      const x = pad + (i % cols + .5) * cw, y = pad + legendH + (Math.floor(i / cols) + .5) * ch, a = isA.has(i), rl = isR.has(i);
      if (a || rl) rep++; if (rl) real++; if (a && !rl) fake++;
      c.beginPath(); c.arc(x, y, r, 0, TAU);
      if (rl) { c.fillStyle = C.y; c.fill(); } else if (a) { c.fillStyle = C.b; c.fill(); } else { c.strokeStyle = C.mute; c.lineWidth = 1.5; c.stroke(); }
    }
    c.font = fnt(700, sm ? 12 : 13); c.textAlign = 'left'; let lx = pad;
    [['really read it', C.y, 1], ['Apple pre-load, unread', C.b, 1], ['not opened', C.mute, 0]].forEach(([t, col, f]) => { c.beginPath(); c.arc(lx + 6, 18, 6, 0, TAU); if (f) { c.fillStyle = col; c.fill(); } else { c.strokeStyle = col; c.stroke(); } c.fillStyle = C.ink; c.fillText(t, lx + 17, 23); lx += c.measureText(t).width + (sm ? 28 : 40); });
    rd.innerHTML = `Your dashboard says <b>${Math.round(rep / N * 100)}%</b> opened. Only <b>${Math.round(real / N * 100)}%</b> actually read it; <b>${fake}</b> of these ${N} "opens" were Apple's servers. Judge issues by clicks and replies, and quote sponsors honest numbers.`;
  };
  [A, R].forEach(x => x.addEventListener('input', o.draw)); o.draw();
})();

/* ════ FIG 12: the funnel ════ */
(() => {
  const o = mk('fuCv', { mh: 300 }), G = $('#fu-g'), P = $('#fu-p'), Cc = $('#fu-c'), rd = $('#fu-read');
  const wkly = (BASE[52] - BASE[26]) / 26;
  o.draw = () => {
    const { c, W, H, sm } = o, g = +G.value, p = +P.value, cv = +Cc.value / 100; $('#fu-g-o').textContent = kfmt(g); $('#fu-p-o').textContent = '₹' + p; $('#fu-c-o').textContent = Cc.value + '%';
    const net = p * .87, paid = Math.ceil(g / net), free = Math.ceil(paid / cv);
    c.clearRect(0, 0, W, H);
    const cx = W * (sm ? .5 : .42), tw = W * (sm ? .9 : .62), bw = Math.max(sm ? 170 : 210, tw * Math.sqrt(cv) * 1.2), T = 26, B = H - 30;
    const levels = [[free, 'free readers', C.b], [paid, 'paying readers', C.y], [g, 'per month, after fees', C.g]];
    const ws = [tw, lerp(tw, bw, .55), bw];
    levels.forEach((L, i) => {
      const y0 = T + i * (B - T) / 3, y1 = T + (i + 1) * (B - T) / 3 - 8, w0 = ws[i], w1 = ws[Math.min(2, i + 1)] * (i === 2 ? .86 : 1);
      c.fillStyle = L[2]; c.globalAlpha = .85; c.beginPath(); c.moveTo(cx - w0 / 2, y0); c.lineTo(cx + w0 / 2, y0); c.lineTo(cx + w1 / 2, y1); c.lineTo(cx - w1 / 2, y1); c.closePath(); c.fill(); c.globalAlpha = 1;
      c.fillStyle = '#0c1022'; c.textAlign = 'center'; c.font = fnt(900, sm ? 18 : 22, F.disp); c.fillText(i === 2 ? inr(L[0]) : num(L[0]), cx, (y0 + y1) / 2 + 2); c.font = fnt(700, sm ? 11.5 : 13); c.fillText(L[1], cx, (y0 + y1) / 2 + 19);
    });
    if (!sm) { c.font = fnt(400, 21, F.hand); c.fillStyle = C.p; c.textAlign = 'left'; c.fillText(`× ${Cc.value}% convert`, cx + ws[1] / 2 + 28, T + (B - T) / 3 + 10); c.fillText(`× ₹${Math.round(net)} each (after fees)`, cx + ws[2] / 2 + 28, T + 2 * (B - T) / 3 + 10); }
    const wk = Math.max(0, (free - BASE[52]) / wkly);
    rd.innerHTML = `To make <b>${inr(g)}</b> a month at ₹${p}, you need <b>${num(paid)}</b> paying readers, which at ${Cc.value}% means about <b>${num(free)}</b> free readers. ${free <= BASE[52] ? '<span class="g">Ira and Kabir\'s list reaches that within the first year.</span>' : `At Ira and Kabir's second-half pace (about ${Math.round(wkly)} new readers a week), that's roughly <b>${wk < 52 ? Math.round(wk) + ' more weeks' : (wk / 52).toFixed(1) + ' more years'}</b> after year one.`}`;
  };
  [G, P, Cc].forEach(x => x.addEventListener('input', o.draw)); o.draw();
})();

/* ════ FIG 13: rate card ════ */
(() => {
  const o = mk('raCv', { mh: 380 }), Nn = $('#ra-n'), Oo = $('#ra-o'), Cc = $('#ra-c'), Ii = $('#ra-i'), rd = $('#ra-read');
  const r500 = v => Math.max(500, Math.round(v / 500) * 500);
  o.draw = () => {
    const { c, W, H, sm } = o, n = +Nn.value, op = +Oo.value / 100, cpm = +Cc.value, is = +Ii.value;
    $('#ra-n-o').textContent = num(n); $('#ra-o-o').textContent = Oo.value + '%'; $('#ra-c-o').textContent = '₹' + num(cpm); $('#ra-i-o').textContent = is;
    const reads = n * op, prim = r500(reads / 1000 * cpm), sec = r500(prim * .5), cls = r500(prim * .25);
    c.clearRect(0, 0, W, H);
    // the card: a cream ticket with airmail edge
    const cw = Math.min(W - 24, 640), chh = H - 24, x0 = (W - cw) / 2, y0 = 12;
    c.fillStyle = C.paper; rr(c, x0, y0, cw, chh, 6); c.fill();
    c.save(); rr(c, x0, y0, cw, chh, 6); c.clip(); for (let k = -chh; k < cw + chh; k += 26) { c.fillStyle = (k / 26) % 2 ? C.blue : C.red; c.beginPath(); c.moveTo(x0 + k, y0); c.lineTo(x0 + k + 13, y0); c.lineTo(x0 + k + 13 - 8, y0 + 8); c.lineTo(x0 + k - 8, y0 + 8); c.fill(); } c.restore();
    const ink = '#1e1b26', pad = sm ? 18 : 30; let y = y0 + (sm ? 40 : 46);
    c.fillStyle = ink; c.textAlign = 'left'; c.font = fnt(900, sm ? 20 : 26, F.disp); c.fillText('THE INTERVAL', x0 + pad, y);
    if (!sm) { c.font = fnt(700, 12.5, F.mono); c.fillStyle = '#8a8193'; c.textAlign = 'right'; c.fillText('SPONSOR RATE CARD', x0 + cw - pad, y); }
    y += sm ? 26 : 30; c.textAlign = 'left'; c.font = fnt(500, sm ? 13 : 15); c.fillStyle = '#4c4655';
    c.fillText(sm ? `${num(n)} readers · ~${num(reads)} reads/issue` : `${num(n)} readers · ~${num(reads)} real reads per issue · weekly, Sundays`, x0 + pad, y);
    y += 12; c.strokeStyle = '#ddcfb3'; c.beginPath(); c.moveTo(x0 + pad, y); c.lineTo(x0 + cw - pad, y); c.stroke();
    [['Primary slot', 'top of the issue, ~100 words + image', prim], ['Secondary slot', 'mid-issue, ~50 words', sec], ['Classified', 'one line + link', cls]].forEach(([a, b, v]) => {
      y += sm ? 46 : 50; c.fillStyle = ink; c.textAlign = 'left'; c.font = fnt(800, sm ? 15 : 18); c.fillText(a, x0 + pad, y); c.font = fnt(400, sm ? 12 : 14); c.fillStyle = '#8a8193'; c.fillText(b, x0 + pad, y + (sm ? 16 : 18));
      c.textAlign = 'right'; c.fillStyle = C.red; c.font = fnt(900, sm ? 19 : 24, F.disp); c.fillText(inr(v), x0 + cw - pad, y + 4);
    });
    c.font = fnt(400, sm ? 15 : 19, F.hand); c.fillStyle = '#2f5bd3'; c.textAlign = 'left';
    c.fillText(`${is} sponsored issue${is > 1 ? 's' : ''} a month ≈ ${inr(prim * is)}`, x0 + pad, y0 + chh - (sm ? 16 : 22));
    rd.innerHTML = `A primary slot at ₹${num(cpm)} per thousand real reads comes to <b>${inr(prim)}</b> per issue; ${is} a month is about <b>${inr(prim * is)}</b>. Quote real reads, not inflated opens: a sponsor who gets fewer clicks than promised won't come back.`;
  };
  [Nn, Oo, Cc, Ii].forEach(x => x.addEventListener('input', o.draw)); o.draw();
})();

/* ════ FIG 14: year one ════ */
(() => {
  const o = mk('yrCv', { mh: 330 }), P = $('#yr-p'), Cc = $('#yr-c'), S = $('#yr-s'), rd = $('#yr-read');
  o.draw = () => {
    const { c, W, H, sm } = o, p = +P.value, cv = +Cc.value / 100, s0 = +S.value;
    $('#yr-p-o').textContent = '₹' + p; $('#yr-c-o').textContent = Cc.value + '%'; $('#yr-s-o').textContent = 'month ' + s0;
    const M = [...Array(12).keys()].map(i => { const m = i + 1, rdr = BASE[Math.round(m * 52 / 12)]; const paid = m >= 6 ? Math.round(rdr * cv) * p : 0, sp = m >= s0 ? 2 * rdr * .4 / 1000 * 1800 : 0, af = m >= 3 ? rdr * .5 : 0; return { m, rdr, paid, sp, af, tot: paid + sp + af, each: (paid * .87 + sp + af) * .8 / 2 }; });
    c.clearRect(0, 0, W, H);
    const X0 = sm ? 46 : 62, X1 = W - 14, Y0 = H - 46, Y1 = sm ? 50 : 26, max = Math.max(40000, Math.ceil(Math.max(...M.map(x => x.tot)) / 20000) * 20000), sy = v => Y0 - v / max * (Y0 - Y1), bw = (X1 - X0) / 12;
    grid(c, X0, X1, ticks(0, max, 4), sy, v => kfmt(v));
    M.forEach((d, i) => {
      const x = X0 + i * bw + bw * .16, w = bw * .68; let b = 0;
      [[d.paid, C.y], [d.sp, C.b], [d.af, C.g]].forEach(([v, col]) => { if (v <= 0) return; c.fillStyle = col; c.fillRect(x, sy(b + v), w, sy(b) - sy(b + v)); b += v; });
      c.fillStyle = C.ax; c.font = fnt(700, 12, F.mono); c.textAlign = 'center'; c.fillText((sm ? '' : 'M') + d.m, x + w / 2, Y0 + 16);
      if (!sm || i % 3 === 2) { c.font = fnt(500, 11, F.mono); c.fillText(nk(d.rdr), x + w / 2, Y0 + 31); }
    });
    c.strokeStyle = C.p; c.lineWidth = 2; c.setLineDash([6, 4]); c.beginPath(); M.forEach((d, i) => { const x = X0 + i * bw + bw / 2, y = sy(d.each); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); c.setLineDash([]);
    c.font = fnt(700, 12.5); c.textAlign = 'left'; let lx = X0 + 4; const ly = sm ? 16 : Y1 - 6;
    [['Paid', C.y], ['Sponsors', C.b], ['Affiliates', C.g], ['Each takes home', C.p]].forEach(([t, col], k) => { const xx = sm ? X0 + (k % 2) * (X1 - X0) / 2 : lx, yy = sm ? 14 + Math.floor(k / 2) * 18 : ly; c.fillStyle = col; c.fillRect(xx, yy - 9, 10, 10); c.fillStyle = C.ink; c.fillText(t, xx + 15, yy); if (!sm) lx += c.measureText(t).width + 34; });
    const last = M[11], yr = M.reduce((a, d) => a + d.tot, 0);
    rd.innerHTML = `Month 12: <b>${inr(last.tot)}</b> a month from ${num(last.rdr)} readers, or about <b>${inr(last.each)}</b> each after fees and a tax set-aside. Whole first year: about <b>${inr(yr)}</b> in total. Paid subscriptions start at month 6 in this model. ${p >= 300 ? 'Higher prices can lower conversion in real life; test, don\'t assume.' : ''}`;
  };
  [P, Cc, S].forEach(x => x.addEventListener('input', o.draw)); o.draw();
})();

/* ════ FIG 15: 90-day checklist ════ */
(() => {
  const w = $('#cl-w'), bar = $('#cl-bar'), rd = $('#cl-read'); if (!w) return;
  const G = [
    ['Weeks 1–2 · Decide', ['Write the one-line promise (every [day], [who] gets [what], so they can [why])', 'Score your ideas and pick one lane', 'Choose a name; check the Substack URL, Instagram handle and domain are free', 'Write a one-page partnership agreement: ownership, money split, exits']],
    ['Weeks 3–4 · Build', ['Set up Substack (connect Stripe now if you plan paid later)', 'Write the About page with your editorial and AI promise', 'Build an idea bank of 50+ topics', 'Write three issues before launch (the buffer)', 'Make a style sheet: names, money, sources, sign-off']],
    ['Weeks 5–8 · Launch', ['Personal messages to 100 people you know, asking them to subscribe and forward', 'Publish issue 1 on your chosen day and hour, then never miss', 'Post Notes 3× a week and recommend 5 newsletters you like', 'Turn each issue into one Instagram carousel or reel']],
    ['Weeks 9–13 · Grow', ['Do your first cross-promotion swap', 'Count clicks and replies every week (ignore open rates)', 'Run a free house ad to learn your click rate', 'Draft the paid-tier offer: what extras, what price, when']]
  ];
  const KEY = 'lrn-newsletter-90'; const st = store.get(KEY, {});
  w.innerHTML = G.map((g, gi) => `<h5>${esc(g[0])}</h5><ul class="cl">${g[1].map((t, ti) => `<li><label><input type="checkbox" data-k="${gi}-${ti}"${st[gi + '-' + ti] ? ' checked' : ''}><span>${esc(t)}</span></label></li>`).join('')}</ul>`).join('');
  const all = $$('input', w);
  const upd = () => { const d = all.filter(x => x.checked).length; bar.style.width = d / all.length * 100 + '%'; rd.innerHTML = `<b>${d} of ${all.length}</b> done. ${d === all.length ? 'You\'re a newsletter. Now keep the promise every week.' : ''}`; };
  all.forEach(x => x.addEventListener('change', () => { st[x.dataset.k] = x.checked; store.set(KEY, st); upd(); }));
  upd();
})();

/* ════ FIG 16: quiz ════ */
(() => {
  const el = $('#quiz'); if (!el) return;
  const Q = [
    ['Why did Hicky\'s Bengal Gazette struggle after 1780?', ['It ran out of paper', 'It was barred from the post office', 'Nobody could read English', 'It went online'], 1, 'Hastings\' council cut off its delivery. Whoever controls distribution controls the publication: the core argument for owning an email list.'],
    ['What median free-to-paid conversion should you plan around?', ['About 3%', 'About 15%', 'About 30%', 'About 50%'], 0, 'Substack long suggested 5–10%, but an analysis of publication data put the median near 3%, with about one in five above 5%.'],
    ['Why are email open rates unreliable since 2021?', ['Gmail hides all opens', 'Apple Mail can pre-load emails, counting unread ones as opened', 'Spam filters delete them', 'Opens were never counted'], 1, 'Apple\'s Mail Privacy Protection fires the tracking pixel. Use clicks and replies instead.'],
    ['What does Substack charge on paid subscriptions (standard)?', ['Nothing at all', '10%, plus card processing', '30%', 'A flat $29 a month'], 1, 'Substack takes 10% plus Stripe processing. It has waived its fee for some creators in India and Brazil, which may not last.'],
    ['What is a CPM?', ['Cost per message', 'Cost per thousand (opens or subscribers)', 'Clicks per minute', 'Customer profit margin'], 1, 'Sponsors usually pay per thousand opens or readers. Quote honest read numbers.'],
    ['Best way to use AI in the newsletter?', ['Let it write each issue', 'Around the writing: transcripts, claim lists, subject-line drafts', 'Generate photos of the actors you write about', 'Never use it'], 1, 'Keep the reporting, voice and judgment human. Readers pay for those, and Substack now lets them scan for AI.'],
    ['Which idea is strongest for Ira and Kabir?', ['Pure Bollywood gossip', 'Random "interesting things"', '"How Bollywood works": explainer format plus insider edge', 'A daily stock tip letter'], 2, 'A fun repeatable format plus an edge nobody else has, aimed at an audience sponsors understand.'],
    ['What protects you from ever missing a week?', ['A bigger audience', 'A buffer of finished issues', 'A paid tier', 'Posting at midnight'], 1, 'Write three issues before launch and keep a buffer. Missed weeks kill more newsletters than weak issues.']
  ];
  let i = 0, score = 0;
  function show() {
    if (i >= Q.length) { el.innerHTML = `<p class="qz-q">You scored ${score} of ${Q.length}.</p><p class="qz-why">${score >= 7 ? 'Ready to send issue one.' : score >= 5 ? 'Nearly there. Skim the one-card summary above once more.' : 'Worth another read before launch. The chapters on platforms and money matter most.'}</p><button class="qz-next" type="button">Try again</button>`; $('.qz-next', el).onclick = () => { i = 0; score = 0; show(); }; return; }
    const q = Q[i]; el.innerHTML = `<div class="qz-top"><span>Question ${i + 1} of ${Q.length}</span><span>Score ${score}</span></div><p class="qz-q">${esc(q[0])}</p><div class="qz-opts">${q[1].map((a, k) => `<button type="button" data-k="${k}">${esc(a)}</button>`).join('')}</div><div class="qz-after"></div>`;
    $$('.qz-opts button', el).forEach(b => b.onclick = () => {
      const k = +b.dataset.k; $$('.qz-opts button', el).forEach(x => { x.disabled = true; if (+x.dataset.k === q[2]) x.classList.add('right'); }); if (k !== q[2]) b.classList.add('wrong'); else score++;
      $('.qz-after', el).innerHTML = `<p class="qz-why">${esc(q[3])}</p><button class="qz-next" type="button">${i < Q.length - 1 ? 'Next question →' : 'See score'}</button>`; $('.qz-next', el).onclick = () => { i++; show(); };
    });
  }
  show();
})();

})();
