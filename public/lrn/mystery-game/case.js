/* lrn · No.28 · Whodunnit at Home */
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


const C = { bg: '#221e1a', grid: 'rgba(239,230,212,.08)', grid2: 'rgba(239,230,212,.22)', ax: '#a99d88', ink: '#efe6d4', mute: '#6f6556', y: '#f2c94c', r: '#e5675b', red: '#b3261e', g: '#7fc8a9', b: '#8db7e8', v: '#c9a0f0', paper: '#efe2c4' };
const F = { ui: '"Work Sans", system-ui, sans-serif', mono: '"Special Elite", monospace', hand: '"Reenie Beanie", cursive', disp: '"Alfa Slab One", serif' };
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
function label(c, txt, x, y, col, align = 'left', bg = 'rgba(25,22,19,.92)') { c.font = fnt(600, 12); const w = c.measureText(txt).width; let lx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; c.fillStyle = bg; c.fillRect(lx - 5, y - 13, w + 10, 19); c.fillStyle = col; c.textAlign = 'left'; c.fillText(txt, lx, y + 1); }
function xt(c, t, x, X0, X1, y) { const w = c.measureText(t).width; c.textAlign = x + w / 2 > X1 + 4 ? 'right' : x - w / 2 < X0 - 4 ? 'left' : 'center'; c.fillText(t, c.textAlign === 'right' ? Math.min(x, X1 + 4) : x, y); c.textAlign = 'center'; }
function dashed(c, x0, y0, x1, y1, col, w = 1.2, d = [4, 4]) { c.save(); c.setLineDash(d); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.restore(); }
function segs(id, fn) { const el = $('#' + id); const bs_ = $$('button', el); bs_.forEach(b => b.addEventListener('click', () => { bs_.forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); })); return () => $('button.on', el)?.dataset.v; }


/* ════ chrome ════ */
const mast = $('#mast'), hero = $('#hero'), prog = $('#progress');
const tocItems = $$('section[data-ch], .part'), toc = $('#toc'), tocBtn = $('#toc-btn'), bag = $('#bag'), bagBtn = $('#bag-btn'); let n = 0;
toc.innerHTML = tocItems.map(s => s.classList.contains('part') ? `<a href="#${s.id}" class="tpart">${esc($('span', s).textContent)} · ${esc($('h2', s).textContent)}</a>` : `<a href="#${s.id}"><small>${s.id === 'ch-open' ? '00' : s.id === 'ch-end' ? '—' : s.id === 'ch-blue' ? 'BP' : String(++n).padStart(2, '0')}</small>${esc(s.dataset.ch)}</a>`).join('');
const tocLinks = $$('a', toc);
const closeAll = () => { toc.hidden = true; bag.hidden = true; tocBtn.setAttribute('aria-expanded', 'false'); bagBtn.setAttribute('aria-expanded', 'false'); };
tocBtn.addEventListener('click', () => { const o = toc.hidden; closeAll(); toc.hidden = !o; tocBtn.setAttribute('aria-expanded', String(o)); });
bagBtn.addEventListener('click', () => { const o = bag.hidden; closeAll(); bag.hidden = !o; bagBtn.setAttribute('aria-expanded', String(o)); });
tocLinks.forEach(a => a.addEventListener('click', closeAll)); $('.bag-solve').addEventListener('click', closeAll);
document.addEventListener('click', e => { if ((!toc.hidden || !bag.hidden) && !toc.contains(e.target) && !bag.contains(e.target) && !tocBtn.contains(e.target) && !bagBtn.contains(e.target)) closeAll(); });
let lastY = 0;
function onScroll() { const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight; prog.style.width = (h > 0 ? y / h * 100 : 0) + '%'; mast.classList.toggle('solid', y > hh - 80); if (y > hh && y > lastY + 4) mast.classList.add('hide'); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y; const mid = innerHeight * .45; let ci = -1; tocItems.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) ci = i; }); tocLinks.forEach((a, i) => a.classList.toggle('cur', i === ci)); }
addEventListener('scroll', onScroll, { passive: true }); onScroll();
$$('.prose > p, .prose > h3, .photo, .pcard, .fig, .terms > div, .order li, .ideas > div, .casefile, .formula, .quote, .tbl-wrap').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .04 });
$$('.rv').forEach(el => io.observe(el));
const lb = $('#lightbox');
$$('.zoomable img').forEach(img => img.addEventListener('click', () => { $('img', lb).src = img.src; $('p', lb).textContent = (img.closest('figure').querySelector('figcaption')?.textContent || '').replace('Tap to enlarge', '').trim(); lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true);
addEventListener('keydown', e => { if (e.key === 'Escape') { lb.hidden = true; closeAll(); } });

/* ════ the stolen ending: evidence ════ */
const EV = {
  1: ['The writer\'s statement', 'The pen drive was on my desk when I photographed it for my editor at 9:30 pm. I went up to the terrace for a phone call. When I came back down at 9:45, it was gone. My desk is right by the studio door.'],
  2: ['Studio door log, Tuesday', 'Entry swipes only (no card is needed to leave):\n18:52 RHEA · 19:04 ARJUN · 21:36 ARJUN\nKABIR: card deactivated as faulty at 14:05. No swipes.\nTANVI: no swipes.'],
  3: ['UPI payment receipt', 'Paid ₹40 to SHARMA TEA STALL · 21:37 · from: Arjun M.\n(The stall is a ten-minute walk from the studio.)'],
  4: ['WhatsApp, Kabir → Arjun, 18:20', 'Kabir: my card\'s dead again 🙄 can I borrow yours tonight? I\'ll buzz you back in when you\'re back from chai\nArjun: sure, it\'s on your desk'],
  5: ['Taxi receipt, Rhea', 'Pickup 21:12, outside the studio. Drop-off 21:41, Koregaon Park. Fare ₹286.'],
  6: ['Tanvi\'s alibi', 'Work-VPN log shows Tanvi\'s home connection all evening. A client confirms she was on a video call with Tanvi from 21:20 to 22:05.'],
  7: ['Email to Kabir', 'From: editor@thescoop.example\n"₹50,000 for an exclusive early look at the ending, as discussed. Need it by Wednesday morning. Usual account?"'],
  8: ['Note on the desk', 'A fresh smudge of green ink where the pen drive was lying. Everyone in the studio knows Kabir is the only one who writes with a green fountain pen.'],
  9: ['Slack message, Rhea, 16:02', '"Honestly I\'d love to lose that ending. It\'s 2,000 words too long and it gives the game away."'],
  10: ['Page from Arjun\'s notebook', '"If the ending vanished, maybe I could rewrite it. My first byline??"']
};
const KEY = 'lrn-mystery-bag'; let got = []; try { got = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { got = []; }
const labelOf = id => { const b = $(`.ev[data-ev="${id}"]`); return b ? $('span', b).textContent : 'Evidence'; };
function renderBag() {
  $('#bag-n').textContent = got.length + '/10';
  const list = $('#bag-list'); list.innerHTML = got.length ? got.slice().sort((a, b) => labelOf(a).localeCompare(labelOf(b), undefined, { numeric: true })).map(id => `<div class="bag-item"><b>${esc(labelOf(id))} · ${esc(EV[id][0])}</b>${esc(EV[id][1]).replace(/\n/g, '<br>')}</div>`).join('') : '<p class="bag-empty">Nothing bagged yet. Evidence tags are hidden at the end of chapters.</p>';
  $$('.ev').forEach(b => { const id = +b.dataset.ev, has = got.includes(id); b.classList.toggle('got', has); if (has) b.lastChild.textContent = 'Bagged: ' + EV[id][0]; });
  if (window.renderAccuse) window.renderAccuse();
}
$$('.ev').forEach(b => b.addEventListener('click', () => { const id = +b.dataset.ev; const wrap = b.parentNode; let note = wrap.nextElementSibling; if (!note || !note.classList.contains('ev-note')) { note = document.createElement('div'); note.className = 'ev-note'; wrap.after(note); note.innerHTML = `<b>${esc(labelOf(id))} · ${esc(EV[id][0])}</b>${esc(EV[id][1]).replace(/\n/g, '<br>')}`; } else { note.remove(); } if (!got.includes(id)) { got.push(id); try { localStorage.setItem(KEY, JSON.stringify(got)); } catch (e) {} bagBtn.classList.remove('pulse'); void bagBtn.offsetWidth; bagBtn.classList.add('pulse'); } renderBag(); }));

/* ════ hero: the case board ════ */
(() => {
  const cv = $('#board'), c = cv.getContext('2d'); let W = 0, H = 0, scene = null, uv = null, tx = .7, ty = .4, mx = null, my = null, lastMove = -10;
  function build() {
    const dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    scene = document.createElement('canvas'); scene.width = W * dpr; scene.height = H * dpr; const s = scene.getContext('2d'); s.setTransform(dpr, 0, 0, dpr, 0, 0);
    s.fillStyle = '#7a5b3a'; s.fillRect(0, 0, W, H); const r = seeded(42);
    for (let i = 0; i < W * H / 60; i++) { s.fillStyle = `rgba(${r() < .5 ? '40,25,10' : '200,160,110'},${.08 + r() * .14})`; s.fillRect(r() * W, r() * H, 1.5 + r() * 2, 1.5 + r() * 2); }
    const sc = Math.max(.55, Math.min(1.1, W / 1300)), items = [];
    const pol = (x, y, a, who) => { items.push({ x, y }); s.save(); s.translate(x, y); s.rotate(a); s.fillStyle = '#f4efe6'; s.shadowColor = 'rgba(0,0,0,.5)'; s.shadowBlur = 12; s.shadowOffsetY = 6; s.fillRect(-60 * sc, -70 * sc, 120 * sc, 140 * sc); s.shadowColor = 'transparent'; s.fillStyle = '#2b2622'; s.fillRect(-50 * sc, -60 * sc, 100 * sc, 100 * sc); s.fillStyle = '#5b524a'; s.beginPath(); s.arc(0, -22 * sc, 18 * sc, 0, TAU); s.fill(); s.beginPath(); s.ellipse(0, 30 * sc, 32 * sc, 26 * sc, 0, Math.PI, 0); s.fill(); s.fillStyle = '#2b2622'; s.font = `${26 * sc}px ${F.hand}`; s.textAlign = 'center'; s.fillText(who, 0, 62 * sc); s.restore(); };
    const card = (x, y, a, txt) => { items.push({ x, y }); s.save(); s.translate(x, y); s.rotate(a); s.fillStyle = '#efe2c4'; s.shadowColor = 'rgba(0,0,0,.45)'; s.shadowBlur = 10; s.shadowOffsetY = 5; s.fillRect(-80 * sc, -48 * sc, 160 * sc, 96 * sc); s.shadowColor = 'transparent'; s.strokeStyle = 'rgba(179,38,30,.5)'; s.beginPath(); s.moveTo(-80 * sc, -26 * sc); s.lineTo(80 * sc, -26 * sc); s.stroke(); s.fillStyle = '#2b241a'; s.font = `${15 * sc}px ${F.mono}`; s.textAlign = 'center'; txt.split('|').forEach((t, i) => s.fillText(t, 0, (-4 + i * 22) * sc)); s.restore(); };
    const base = W > 760 ? .44 : .05, span = W > 760 ? .54 : .9;
    pol(W * (base + span * .12), H * .2, -.08, 'the host'); card(W * (base + span * .45), H * .16, .05, '9:40 PM|LIGHTS OUT'); pol(W * (base + span * .82), H * .24, .1, 'the guest');
    card(W * (base + span * .2), H * .52, .07, 'WHO MADE|THE CALL?'); pol(W * (base + span * .58), H * .5, -.06, 'the partner'); card(W * (base + span * .9), H * .6, -.08, 'THE GLASS|ON THE RAIL');
    pol(W * (base + span * .3), H * .84, .05, 'the chef'); card(W * (base + span * .74), H * .86, .04, 'BACK|STAIRS?');
    s.strokeStyle = '#c0281f'; s.lineWidth = 2.2; s.shadowColor = 'rgba(0,0,0,.4)'; s.shadowBlur = 4; [[0, 1], [1, 2], [0, 3], [3, 4], [4, 5], [2, 5], [4, 7], [6, 3]].forEach(([a, b]) => { const p = items[a], q = items[b]; s.beginPath(); s.moveTo(p.x, p.y - 40 * sc); s.quadraticCurveTo((p.x + q.x) / 2, (p.y + q.y) / 2 + 30 * sc, q.x, q.y - 40 * sc); s.stroke(); });
    s.shadowColor = 'transparent'; items.forEach(p => { s.fillStyle = '#d63a2f'; s.beginPath(); s.arc(p.x, p.y - 40 * sc, 6 * sc, 0, TAU); s.fill(); });
    uv = document.createElement('canvas'); uv.width = W * dpr; uv.height = H * dpr; const u = uv.getContext('2d'); u.setTransform(dpr, 0, 0, dpr, 0, 0); u.fillStyle = '#c9a8ff'; u.shadowColor = '#a78bfa'; u.shadowBlur = 18; u.textAlign = 'center';
    u.font = `${70 * sc}px ${F.hand}`; u.save(); u.translate(W * (base + span * .5), H * .36); u.rotate(-.08); u.fillText('the answer is', 0, 0); u.fillText('already in the room', 0, 58 * sc); u.restore();
    u.font = `${52 * sc}px ${F.hand}`; u.save(); u.translate(W * (base + span * .62), H * .73); u.rotate(.06); u.fillText('check the clock →', 0, 0); u.restore();
  }
  build(); if (document.fonts) document.fonts.ready.then(build); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(build, 150); });
  hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) / W; my = (e.clientY - r.top) / H; lastMove = performance.now() / 1000; });
  function draw(t) {
    if (!scene) return; const idle = t - lastMove > 2.5 || mx === null;
    const gx = idle ? .62 + .26 * Math.sin(t * .37) : mx, gy = idle ? .45 + .25 * Math.sin(t * .53 + 1) : my; tx = lerp(tx, gx, idle ? .04 : .2); ty = lerp(ty, gy, idle ? .04 : .2);
    const X = tx * W, Y = ty * H, R = Math.max(150, Math.min(W, H) * .3);
    c.clearRect(0, 0, W, H); c.drawImage(scene, 0, 0, W, H);
    const g = c.createRadialGradient(X, Y, R * .15, X, Y, R); g.addColorStop(0, 'rgba(8,6,5,0)'); g.addColorStop(.7, 'rgba(8,6,5,.55)'); g.addColorStop(1, 'rgba(8,6,5,.93)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.save(); c.beginPath(); c.arc(X, Y, R * .62, 0, TAU); c.clip(); c.globalAlpha = .9; c.drawImage(uv, 0, 0, W, H); c.restore();
    const lg = c.createLinearGradient(0, 0, W * .65, 0); lg.addColorStop(0, 'rgba(8,6,5,.75)'); lg.addColorStop(1, 'rgba(8,6,5,0)'); c.fillStyle = lg; c.fillRect(0, 0, W, H);
    const bg = c.createLinearGradient(0, H * .5, 0, H); bg.addColorStop(0, 'rgba(8,6,5,0)'); bg.addColorStop(1, 'rgba(8,6,5,.7)'); c.fillStyle = bg; c.fillRect(0, H * .5, W, H * .5);
  }
  loop(hero, t => { if (W !== cv.clientWidth || H !== cv.clientHeight) build(); draw(t); }); draw(0);
})();

/* ════ EXHIBIT 1: Knox ════ */
(() => {
  const K = [['The criminal must be someone mentioned early in the story.', 'keep', 'The killer must be in the room from the start: a guest, or a character everyone has met. Never a stranger revealed at the end.'],
    ['No supernatural explanations.', 'keep', 'Ghosts and curses make great atmosphere. They must never be the answer. Every "haunting" needs a rational, discoverable cause.'],
    ['No more than one secret room or passage.', 'bend', 'At a party, a "secret passage" is a back staircase or a second door. Fine, as long as it\'s on the floor plan players can see.'],
    ['No undiscovered poisons, and no device that needs a long scientific explanation.', 'keep', 'If the method needs a lecture at the reveal, it\'s unfair. Use things your guests understand: a key, a phone, a clock, an ordinary medicine.'],
    ['Knox\'s rule about Chinese characters.', 'drop', 'A racist stereotype of its era. The useful modern version: no character should be suspicious just because they\'re foreign or "other." Suspicion must come from evidence.'],
    ['No lucky accidents or unexplained intuitions for the detective.', 'keep', 'Players solve by reasoning. Your hints should point to clues, never simply announce answers.'],
    ['The detective must not commit the crime.', 'bend', 'The host, the "inspector" or the narrator as culprit can be a brilliant twist, once per friend group, and only if it\'s fairly clued.'],
    ['The detective must not find clues that aren\'t shown to the reader.', 'keep', 'The core of fair play. If it matters to the solution, players must be able to see it, hold it or hear it.'],
    ['The detective\'s companion must not hide his thoughts from the reader.', 'bend', 'At a party: any helper character (an inspector, a lawyer) must not withhold information they would naturally share.'],
    ['No secret twins or doubles unless the reader has been prepared for them.', 'keep', 'A surprise identical twin is the oldest cheat in the book. If a double matters, plant it early, in plain sight.']];
  const box = $('#knox'), TL = { keep: 'Still holds', bend: 'Bend with care', drop: 'Drop it' };
  box.innerHTML = K.map(([t, v, d], i) => `<button type="button" class="kx"><span class="n">Rule ${i + 1}</span><q>${esc(t)}</q><span class="v"><span class="tag ${v}">${TL[v]}</span>${esc(d)}</span></button>`).join('');
  $$('.kx', box).forEach(b => b.addEventListener('click', () => b.classList.toggle('open')));
})();

/* ════ EXHIBIT 2: means / motive / opportunity ════ */
(() => {
  const S = [['Arun', 'husband, a schoolteacher'], ['Bela', 'business partner'], ['Chetan', 'private chef'], ['Divya', 'niece, an accountant'], ['Ezra', 'gem supplier']];
  const E = [['The waiters', 'The poison was in the dessert wine, poured at 10:05. Chetan was in the kitchen with two waiters from 9:45 to 10:30.', [[2, 2]]],
    ['The lab report', 'The poison is a cyanide salt used in jewellery electroplating. Only people in the jewellery trade could easily get it.', [[0, 0], [3, 0]]],
    ['The shop camera', 'Bela was filmed locking up the shop at 10:20; she arrived after the wine was poured.', [[1, 2]]],
    ['The prenup', 'Arun and the victim had just reconciled, and their prenuptial agreement leaves him nothing on her death.', [[0, 1]]],
    ['The song', 'Divya was singing in front of all the guests from 10:00 to 10:10.', [[3, 2]]]];
  const st = S.map(() => [1, 1, 1]), on = E.map(() => false), box = $('#mmo'), evb = $('#mmo-ev'), rd = $('#mmo-read');
  evb.innerHTML = E.map(([t, d], i) => `<button type="button" data-i="${i}"><b>${esc(t)}</b>${esc(d)}</button>`).join('');
  $$('button', evb).forEach(b => b.addEventListener('click', () => { on[+b.dataset.i] = !on[+b.dataset.i]; draw(); }));
  function draw() {
    S.forEach((_, i) => st[i] = [1, 1, 1]); E.forEach((e, i) => { if (on[i]) e[2].forEach(([s, l]) => st[s][l] = 0); });
    const n = on.filter(Boolean).length, alive = st.map(x => x.every(Boolean));
    box.innerHTML = S.map(([nm, role], i) => `<div class="ms ${alive[i] ? (n === E.length ? 'win' : '') : 'out'}"><h5>${nm}</h5><small>${role}</small><div class="legs"><i class="${st[i][0] ? '' : 'x'}" title="Means">M</i><i class="${st[i][1] ? '' : 'x'}" title="Motive">Mo</i><i class="${st[i][2] ? '' : 'x'}" title="Opportunity">O</i></div></div>`).join('');
    $$('button', evb).forEach((b, i) => b.classList.toggle('on', on[i]));
    rd.innerHTML = n === 0 ? 'At the start, everyone could have done it: all five have means (M), motive (Mo) and opportunity (O). Tap the evidence.' : n < E.length ? `${alive.filter(Boolean).length} suspects still have all three legs. Keep going.` : '<b>Only Ezra survives</b> with means, motive and opportunity, and none of the evidence named him. Every innocent lost at least one leg. That\'s the shape you want.';
  }
  draw();
})();

/* ════ EXHIBIT 3: clue cabinet ════ */
(() => {
  const T = [['Physical', 'An object at the scene: a weapon, a glass, a torn button.', 'A wine glass with lipstick in a shade only one guest wears.'],
    ['Documentary', 'Something written: letters, wills, receipts, diaries, contracts.', 'A restaurant bill for two, dated the night a suspect claimed to dine alone.'],
    ['Testimony', 'What characters say: statements, alibis, gossip. Can be true, mistaken or a lie.', '"I heard the gate creak at quarter past nine," from the guest who was in the garden.'],
    ['Digital', 'Phones, messages, call logs, photos with timestamps, smart-home records.', 'A smart doorbell log showing the front door never opened between 9 and 10.'],
    ['Absence', 'Something that should be there but isn\'t, or should have happened but didn\'t.', 'The dog didn\'t bark. The victim\'s phone is missing. Nobody heard the shot.'],
    ['Contradiction', 'Two facts that can\'t both be true. The most satisfying clue type.', 'A suspect says it was dry outside, but their shoes are muddy and it rained at 9:10.'],
    ['Timeline', 'A fixed time that anchors everything else.', 'A stopped watch, a photo timestamp, a cooking timer, a TV show that started at 9:30.'],
    ['Knowledge', 'Someone knows something only the killer could know.', '"Who said anything about poison?" when nobody has mentioned how the victim died.'],
    ['Habit', 'A character trait that leaves a trace.', 'The victim always locked the study. Tonight it was unlocked, and the key is in someone\'s coat.'],
    ['Sensory', 'Smell, sound, texture, taste. Rare in games, memorable at parties.', 'A letter that smells of the jasmine perfume one guest is wearing tonight.']];
  const box = $('#cabinet'); let cur = 0;
  box.innerHTML = T.map(([t], i) => `<button type="button" class="drawer" data-i="${i}"><span class="lbl">${esc(t)}</span><span class="knob"></span></button>`).join('') + '<div class="cab-out" id="cab-out"></div>';
  function draw() { $$('.drawer', box).forEach((d, i) => d.classList.toggle('open', i === cur)); const [t, d, eg] = T[cur]; $('#cab-out').innerHTML = `<h5>${esc(t)}</h5>${esc(d)}<div class="eg">Party example: ${esc(eg)}</div>`; }
  $$('.drawer', box).forEach(d => d.addEventListener('click', () => { cur = +d.dataset.i; draw(); })); draw();
})();

/* ════ EXHIBIT 4: map of mystery games ════ */
(() => {
  const o = mk('gmap', { mh: 420 }), card = $('#map-card');
  const G = [['Cluedo', .14, .12, 'Pure deduction by elimination with a light story. Competitive: one winner.', 'A sealed envelope holding the answer; elimination grids for players to track suspects.'],
    ['Consulting Detective', .24, .84, 'Cooperative investigation: players choose where to go and read what they find, then compare with Holmes.', 'Let players choose which "locations" (rooms, envelopes) to search, with a limited number of searches.'],
    ['Escape rooms', .1, .95, 'A team against the clock, solving physical puzzles and locks.', 'Padlocks whose codes are deductions. Physical, hands-on puzzles for the quieter guests.'],
    ['Obra Dinn', .06, .62, 'A solo deduction game: identify every fate from frozen scenes; answers confirmed only in sets of three.', 'Check accusations in batches, so nobody can guess their way through.'],
    ['Murder party kits', .78, .58, 'Every guest plays a character, revealed in rounds over dinner.', 'Character booklets and round-by-round envelopes that keep the story moving.'],
    ['Jubensha', .9, .38, 'Long scripts, secret personal goals, multiple acts; the killer is a player who must lie.', 'Give every guest a personal story and goal, not just a costume.'],
    ['Mafia / Werewolf', .74, .06, 'Pure social deduction: hidden killers, public arguments, votes.', 'A secret vote at the end; a traitor among the innocents.'],
    ['Treasure hunts', .32, .74, 'A trail of clues around a place, each leading to the next.', 'Use your actual house as the map; hide evidence in real rooms.'],
    ['Dinner theatre', .95, .76, 'Actors perform; guests watch and occasionally question.', 'An actor-friend as a non-player character: an inspector who can be questioned.'],
    ['ARGs', .48, .9, 'Alternate reality games spill into real life: websites, phone numbers, emails.', 'A phone number that really answers, or an email account players can log into.']];
  let sel = -1, hov = -1;
  const pos = (g, W, H, X0, Y0, X1, Y1) => [X0 + g[1] * (X1 - X0), Y1 + (1 - g[2]) * (Y0 - Y1)];
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const X0 = 30, X1 = W - 30, Y0 = H - 34, Y1 = 30;
    c.strokeStyle = C.grid2; c.lineWidth = 1; c.beginPath(); c.moveTo((X0 + X1) / 2, Y1); c.lineTo((X0 + X1) / 2, Y0); c.moveTo(X0, (Y0 + Y1) / 2); c.lineTo(X1, (Y0 + Y1) / 2); c.stroke();
    c.font = fnt(400, sm ? 20 : 24, F.hand); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('← puzzle', X0, Y0 + 26); c.textAlign = 'right'; c.fillText('role-play →', X1, Y0 + 26); c.textAlign = 'center'; c.fillText('cooperative', (X0 + X1) / 2, Y1 - 10); c.fillText('competitive', (X0 + X1) / 2, Y0 + 26);
    const cx = (X0 + X1) / 2 + (X1 - X0) * .1, cy = Y1 + (Y0 - Y1) * .42; c.fillStyle = 'rgba(242,201,76,.12)'; c.beginPath(); c.ellipse(cx, cy, (X1 - X0) * .13, (Y0 - Y1) * .16, 0, 0, TAU); c.fill(); c.font = fnt(400, sm ? 18 : 22, F.hand); c.fillStyle = C.y; c.fillText('the house-party sweet spot', cx, cy + 5);
    G.forEach((g, i) => { const [x, y] = pos(g, W, H, X0, Y0, X1, Y1), on = i === sel || i === hov; c.fillStyle = on ? C.y : C.r; c.beginPath(); c.arc(x, y, on ? 9 : 7, 0, TAU); c.fill(); c.font = fnt(on ? 400 : 400, sm ? 12 : 14, F.mono); c.fillStyle = on ? C.y : C.ink; c.textAlign = x > W * .8 ? 'right' : x < W * .2 ? 'left' : 'center'; c.fillText(g[0], x + (x > W * .8 ? -12 : x < W * .2 ? 12 : 0), y - 13); });
    if (sel >= 0) { const g = G[sel]; card.innerHTML = `<h5>${esc(g[0])}</h5>${esc(g[3])}<br><span class="steal">Steal this: ${esc(g[4])}</span>`; } else card.innerHTML = '<h5>Tap a game</h5>Each sits somewhere between pure puzzle and pure role-play, and between everyone-for-themselves and all-together.';
  };
  const hit = e => { const r = o.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, X0 = 30, X1 = o.W - 30, Y0 = o.H - 34, Y1 = 30; let best = -1, bd = 26; G.forEach((g, i) => { const [gx, gy] = pos(g, o.W, o.H, X0, Y0, X1, Y1), d = Math.hypot(gx - x, gy - y); if (d < bd) { bd = d; best = i; } }); return best; };
  o.cv.addEventListener('click', e => { const h = hit(e); if (h >= 0) { sel = h; o.draw(); } });
  o.cv.addEventListener('pointermove', e => { const h = hit(e); if (h !== hov) { hov = h; o.cv.style.cursor = h >= 0 ? 'pointer' : 'default'; o.draw(); } });
  o.draw();
})();

/* ════ EXHIBIT 5: three-clue rule ════ */
(() => {
  const o = mk('three', { mh: 300 }), I = ['find', 'get', 'steps', 'per'].map(k => $('#r-' + k)), rd = $('#three-read');
  o.draw = () => {
    const { c, W, H, sm } = o, [f, g, st, k] = I.map(i => +i.value); $('#o-find').textContent = f + '%'; $('#o-get').textContent = g + '%'; $('#o-steps').textContent = st; $('#o-per').textContent = k;
    const p = f / 100 * g / 100, tot = kk => Math.pow(1 - Math.pow(1 - p, kk), st);
    c.clearRect(0, 0, W, H); const X0 = sm ? 40 : 60, X1 = W - 20, Y0 = H - 46, Y1 = 20, sy = v => Y0 - v * (Y0 - Y1), bw = (X1 - X0) / 5;
    grid(c, X0, X1, [0, .25, .5, .75, 1], sy, v => Math.round(v * 100) + '%');
    for (let kk = 1; kk <= 5; kk++) { const v = tot(kk), x = X0 + (kk - 1) * bw + bw * .2, w = bw * .6; c.fillStyle = kk === k ? (v > .75 ? C.g : v > .4 ? C.y : C.r) : 'rgba(239,230,212,.16)'; c.fillRect(x, sy(v), w, Y0 - sy(v)); c.font = fnt(400, 15, F.mono); c.fillStyle = kk === k ? C.ink : C.ax; c.textAlign = 'center'; c.fillText(Math.round(v * 100) + '%', x + w / 2, sy(v) - 8); c.font = fnt(400, sm ? 17 : 21, F.hand); c.fillText(kk + (kk === 1 ? ' clue' : ' clues') + (sm ? '' : ' per step'), x + w / 2, Y0 + 24); }
    const v = tot(k), v3 = tot(3);
    rd.innerHTML = `Each clue lands (found <i>and</i> understood) ${Math.round(p * 100)}% of the time. With ${k} clue${k > 1 ? 's' : ''} per deduction and ${st} deductions in a row, players reach the solution unaided <b>${Math.round(v * 100)}%</b> of the time. ${k < 3 ? `With three clues per step, that rises to <b>${Math.round(v3 * 100)}%</b>.` : v > .8 ? '<span class="g">That\'s a mystery that survives real players.</span>' : 'Make clues easier to find, or cut a deduction.'}`;
  };
  I.forEach(i => i.addEventListener('input', o.draw)); o.draw();
})();

/* ════ EXHIBIT 6: solution graph ════ */
(() => {
  const o = mk('graph', { mh: 420 }), rd = $('#graph-read'), DN = ['Time of death', 'Source of the poison', 'The alibi is false', 'The motive'];
  const CL = [['Stopped watch', 0], ['Photo timestamp', 0], ["Coroner's note", 0], ['Missing pills', 1], ['Open medicine box', 1], ['Pharmacy receipt', 1], ['Wet umbrella', 2], ['Wrong train ticket', 2], ["Neighbour's sighting", 2], ['Changed will', 3], ['Debt letter', 3], ['Overheard argument', 3]];
  let mode = 0, off = new Set();
  segs('gr-mode', v => { mode = +v; off.clear(); o.draw(); }); $('#gr-reset').addEventListener('click', () => { off.clear(); o.draw(); });
  const clues = () => mode ? CL.map((c_, i) => [i, ...c_]) : [0, 3, 6, 9].map(i => [i, ...CL[i]]);
  let nodes = [];
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const cs = clues(), xC = sm ? 8 : 40, wC = sm ? Math.round(W * .32) : 190, xD = W * (sm ? .63 : .55), hw = sm ? 46 : 80, xS = W - (sm ? 12 : 40);
    const ch = (H - 30) / cs.length, dy = i => 40 + i * (H - 80) / 3; nodes = [];
    const live = DN.map((_, d) => cs.some(([i, , dd]) => dd === d && !off.has(i))), solved = live.every(Boolean);
    cs.forEach(([i, t, d], k) => { const y = 15 + ch * (k + .5), dead = off.has(i), bh = Math.min(ch * .76, 30); c.strokeStyle = dead ? 'rgba(239,230,212,.08)' : 'rgba(229,103,91,.75)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(xC + wC, y); c.bezierCurveTo(xC + wC + 80, y, xD - 120, dy(d), xD - hw, dy(d)); c.stroke();
      c.fillStyle = dead ? 'rgba(239,230,212,.08)' : C.paper; c.fillRect(xC, y - bh / 2, wC, bh); c.font = fnt(400, sm ? 10.5 : 13, F.mono); c.fillStyle = dead ? C.mute : '#2b241a'; c.textAlign = 'left'; c.fillText(sm && t.length > 14 ? t.slice(0, 13) + '…' : t, xC + 6, y + 4); if (dead) { c.strokeStyle = C.r; c.lineWidth = 1.5; c.beginPath(); c.moveTo(xC + 4, y); c.lineTo(xC + wC - 4, y); c.stroke(); } nodes.push([i, xC, y - bh / 2 - 4, wC, bh + 8]); });
    DN.forEach((d, k) => { const y = dy(k), ok = live[k]; c.strokeStyle = ok ? 'rgba(242,201,76,.8)' : 'rgba(239,230,212,.1)'; c.lineWidth = 2; c.beginPath(); c.moveTo(xD + hw, y); c.bezierCurveTo(xD + 120, y, xS - 120, H / 2, xS - (sm ? 30 : 46), H / 2); c.stroke();
      c.fillStyle = ok ? C.y : '#3b342c'; c.beginPath(); c.roundRect ? c.roundRect(xD - hw, y - 20, hw * 2, 40, 6) : c.rect(xD - 80, y - 20, 160, 40); c.fill(); c.font = fnt(600, sm ? 11 : 13.5, F.ui); c.fillStyle = ok ? '#191613' : C.mute; c.textAlign = 'center'; c.fillText(sm ? d.replace('Source of the poison', 'Poison source').replace('The alibi is false', 'False alibi') : d, xD, y + 5); });
    c.fillStyle = solved ? C.r : '#3b342c'; c.beginPath(); c.arc(xS - (sm ? 18 : 26), H / 2, sm ? 20 : 28, 0, TAU); c.fill(); c.font = fnt(400, sm ? 16 : 22, F.hand); c.fillStyle = solved ? '#fff' : C.mute; c.textAlign = 'center'; c.fillText(solved ? 'solved' : 'stuck', xS - (sm ? 18 : 26), H / 2 + 5);
    const lost = [...off].filter(i => cs.some(x => x[0] === i)).length;
    rd.innerHTML = lost === 0 ? (mode ? 'Twelve clues, three for each deduction. Tap clues to "lose" them.' : 'Four clues, one per deduction. Tap a clue to see what happens if players miss it.') : solved ? `Players missed <b>${lost}</b> clue${lost > 1 ? 's' : ''} and can still solve it. <span class="g">That's a robust design.</span>` : `Players missed <b>${lost}</b> clue${lost > 1 ? 's' : ''}, and the solution is now unreachable: <span class="r">${DN.filter((_, k) => !live[k]).join(', ').toLowerCase()}</span> can't be proved.`;
  };
  o.cv.addEventListener('click', e => { const r = o.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; const n_ = nodes.find(([, nx, ny, nw, nh]) => x >= nx && x <= nx + nw && y >= ny && y <= ny + nh); if (n_) { off.has(n_[0]) ? off.delete(n_[0]) : off.add(n_[0]); o.draw(); } });
  o.cv.style.cursor = 'pointer'; o.draw();
})();

/* ════ EXHIBIT 7: web of secrets ════ */
(() => {
  const o = mk('web', { mh: 420 }), rd = $('#web-read');
  const P = [['Mr Kapoor', 'father of the bride', 'Has secretly mortgaged the house to pay for the wedding.'], ['Simran', 'the bride', 'Called off the wedding last month, then changed her mind; nobody else knows.'], ['Aman', 'the groom', 'Owes money to the DJ from a failed business.'], ['Zoya', 'wedding planner', 'Used to date Aman.'], ['Rocky', 'best man', 'Lost the rings this morning and replaced them with fakes.'], ['Pammi', 'groom\'s aunt', 'Reads everyone\'s messages; knows far too much.'], ['Vikas', 'photographer', 'His camera caught something he hasn\'t mentioned.'], ['Tariq', 'the DJ', 'Is blackmailing Aman over the debt.']];
  const L = [[5, 0, 'saw the bank letter'], [3, 1, 'heard the cancelled booking call'], [7, 2, 'holds his IOU'], [1, 3, 'found old photos'], [6, 4, 'photographed the jeweller'], [2, 5, 'knows she snoops'], [4, 6, 'saw him hide a memory card'], [0, 7, 'overheard the threat'], [5, 3, 'read her messages'], [6, 1, 'has a photo from last month']];
  let sel = 0;
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const cx = W / 2, cy = H / 2, R = Math.min(W * .36, H * .38), pos = i => [cx + Math.cos(-Math.PI / 2 + i * TAU / 8) * R, cy + Math.sin(-Math.PI / 2 + i * TAU / 8) * R];
    L.forEach(([a, b, t]) => { const [x1, y1] = pos(a), [x2, y2] = pos(b), on = a === sel || b === sel; c.strokeStyle = on ? C.r : 'rgba(239,230,212,.12)'; c.lineWidth = on ? 2.4 : 1.2; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx + (x1 + x2 - 2 * cx) * .15, cy + (y1 + y2 - 2 * cy) * .15, x2, y2); c.stroke(); if (on && !sm) { const mx_ = (x1 + x2) / 2 * .8 + cx * .2, my_ = (y1 + y2) / 2 * .8 + cy * .2; label(c, t, mx_, my_, C.y, 'center'); } });
    P.forEach(([nm, role], i) => { const [x, y] = pos(i), on = i === sel; c.fillStyle = on ? C.y : C.paper; c.beginPath(); c.arc(x, y, sm ? 24 : 36, 0, TAU); c.fill(); c.fillStyle = '#2b241a'; c.font = fnt(400, sm ? 15 : 20, F.hand); c.textAlign = 'center'; c.fillText(nm.split(' ').pop(), x, y + 6); if (!sm) { c.font = fnt(400, 12, F.ui); c.fillStyle = C.ax; c.fillText(role, x, y + (y > cy ? 54 : -44)); } });
    const p = P[sel], knows = L.filter(l => l[1] === sel).map(l => P[l[0]][0] + ' (' + l[2] + ')'), they = L.filter(l => l[0] === sel).map(l => P[l[1]][0]);
    rd.innerHTML = `<b>${p[0]}</b>, ${p[1]}. Secret: ${esc(p[2])} Who could expose it: ${knows.join('; ') || 'nobody yet'}. ${p[0].split(' ').pop()} has leverage over: ${they.join(', ')}.`;
  };
  o.cv.addEventListener('click', e => { const r = o.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, cx = o.W / 2, cy = o.H / 2, R = Math.min(o.W * .36, o.H * .38); for (let i = 0; i < 8; i++) { const px = cx + Math.cos(-Math.PI / 2 + i * TAU / 8) * R, py = cy + Math.sin(-Math.PI / 2 + i * TAU / 8) * R; if (Math.hypot(px - x, py - y) < 34) { sel = i; o.draw(); break; } } });
  o.cv.style.cursor = 'pointer'; o.draw();
})();

/* ════ EXHIBIT 8: pitch machine ════ */
(() => {
  const R = [['Setting', ['a rooftop start-up launch', 'a Bollywood film shoot', 'a wedding sangeet', 'a reality-TV house', 'a cooking competition final', 'a 15-year school reunion', 'a true-crime podcast recording', 'an art gallery opening', 'a space station in 2091', 'a Diwali card party', 'a heritage hotel with a "haunted" wing', 'a houseboat in Kerala', 'a hill-station boarding school, 1975', 'a classic-car rally', 'a family\'s ancestral haveli', 'a yoga retreat', 'a tech-company offsite', 'a jazz club in 1960s Bombay', 'a museum after closing time', 'a sold-out comedy show']],
    ['Victim', ['the host', 'a famous influencer', 'the family patriarch', 'the star chef', 'a judge on the show', 'the bride\'s ex', 'the podcast host', 'the lead actor', 'a beloved grandmother (only "missing")', 'the investor everyone owed', 'the quiet assistant', 'a rival', 'the fortune teller', 'the station AI', 'nobody: something was stolen']],
    ['Crime', ['a poisoned toast', 'a fall from the balcony', 'a jewel theft gone wrong', 'a forged will', 'a sabotaged stunt', 'a deadly "accidental" allergy', 'a stolen manuscript', 'a swapped painting', 'a locked-room shooting', 'a sudden vanishing', 'a blackmail plot', 'a rigged vote']],
    ['Twist', ['the victim planned their own death', 'there are two killers', 'the time of death is wrong', 'the wrong person was the target', 'it was an accident covered up as murder', 'the host did it', 'the "victim" is alive', 'two separate crimes happened at once', 'the detective has a secret motive', 'the culprit is a character everyone forgot', 'the alibi photo was taken a year ago', 'the dog didn\'t bark', 'everyone lied, but only one lied about the crime', 'the weapon was never at the scene', 'the evidence was planted by the victim']],
    ['Mechanic', ['a 30-second blackout', 'a second body mid-game', 'an evidence auction', 'a rumour mill', 'photos staged earlier tonight', 'a secret traitor', 'timed sealed envelopes', 'a phone that rings at 10 pm', 'a confession booth', 'a rewind of the last ten minutes', 'interrogation tokens', 'limited room searches', 'a scheduled email from the victim', 'a UV-torch room', 'a final secret ballot', 'alibi pairs', 'a will reading', 'a voicemail with a background sound', 'a locked box', 'a newspaper updated each act']],
    ['Key prop', ['a stopped clock', 'a torn letter in three pieces', 'a factory-reset phone', 'a receipt with a coffee ring', 'a perfume-scented note', 'a pigpen-coded postcard', 'a smart-doorbell log', 'two versions of a will', 'a cabbage-juice poison test', 'a seating chart', 'a cassette tape', 'a train ticket', 'a fingerprint card', 'a polaroid with something in the background', 'a hotel key card']]];
  const box = $('#slot'), pitch = $('#pitch'), r = seeded(Date.now() % 100000 + 7), cur = R.map(() => 0), lock = R.map(() => false);
  box.innerHTML = R.map(([k], i) => `<button type="button" class="reel" data-i="${i}"><span class="k">${k}</span><span class="v"></span></button>`).join('');
  const reels = $$('.reel', box);
  reels.forEach((el, i) => el.addEventListener('click', () => { lock[i] = !lock[i]; el.classList.toggle('lock', lock[i]); }));
  function show() { reels.forEach((el, i) => $('.v', el).textContent = R[i][1][cur[i]]); const [s, v, cr, tw, me, pr] = cur.map((x, i) => R[i][1][x]); pitch.textContent = `At ${s}, ${v === 'nobody: something was stolen' ? 'nobody dies, but something precious is stolen' : `${v} is the victim of ${cr}`}. The twist: ${tw}. The night turns on ${me}, and the case cracks open with ${pr}.`; }
  function spin() { const btn = $('#slot-go'); btn.disabled = true; reels.forEach((el, i) => { if (!lock[i]) el.classList.add('spin'); }); let t = 0; const iv = setInterval(() => { R.forEach((rr, i) => { if (!lock[i]) cur[i] = Math.floor(r() * rr[1].length); }); show(); if (++t > (RM ? 0 : 12)) { clearInterval(iv); reels.forEach(el => el.classList.remove('spin')); btn.disabled = false; } }, 70); }
  $('#slot-go').addEventListener('click', spin); R.forEach((rr, i) => cur[i] = Math.floor(r() * rr[1].length)); show();
})();

/* ════ EXHIBIT 9: break the alibi ════ */
(() => {
  const S = [['Leela', '"I was at the bar inside the whole time from nine. I never went out to the terrace."'], ['Farhan', '"I stepped onto the terrace to smoke at about 9:15. The host was alone and fine. I was back inside by 9:20."'], ['Gita', '"I sat in my car outside, on the phone to my sister, from about 9:10 to 9:30."']];
  const E = [['Phone record', 'Gita\'s call to her sister: 9:08 to 9:31.'], ['Bar photo', 'A photo from the bar at 9:12 shows Leela laughing with the bartender.'], ['Terrace door sensor', 'Opened at 9:14, 9:22 and 9:40 (when the body was found).'], ['The weather', 'It rained heavily from 9:00 to 9:25. When the body was found, Leela\'s shoes and the hem of her sari were soaked.']];
  const box = $('#lie'), rd = $('#lie-read'); let s = -1, e = -1, done = false;
  box.innerHTML = `<div><h5>Statements</h5>${S.map(([n_, t], i) => `<button type="button" data-s="${i}"><b>${n_}</b>${esc(t)}</button>`).join('')}</div><div><h5>Evidence</h5>${E.map(([n_, t], i) => `<button type="button" data-e="${i}"><b>${n_}</b>${esc(t)}</button>`).join('')}</div>`;
  $$('[data-s]', box).forEach(b => b.addEventListener('click', () => { if (done) return; s = +b.dataset.s; upd(); }));
  $$('[data-e]', box).forEach(b => b.addEventListener('click', () => { if (done) return; e = +b.dataset.e; upd(); }));
  function upd() {
    $$('[data-s]', box).forEach((b, i) => b.classList.toggle('sel', i === s)); $$('[data-e]', box).forEach((b, i) => b.classList.toggle('sel', i === e));
    if (s < 0 || e < 0) { rd.innerHTML = s < 0 ? 'Pick the statement you think is a lie.' : 'Now pick the evidence that breaks it.'; return; }
    if (s === 0 && e === 3) { done = true; $$('[data-s]', box)[0].classList.add('right'); $$('[data-e]', box)[3].classList.add('right'); rd.innerHTML = `<span class="g">Caught.</span> Leela says she never left the bar, but the only way to get soaked was to be outside in the rain before 9:25. The bar photo at 9:12 doesn't clear her for the minutes after it. That's a contradiction clue: two facts that can't both be true. It doesn't prove she's the poisoner yet, only that she's lying, which is exactly the thread players should pull next.`; return; }
    const why = s === 1 ? 'Farhan\'s story fits the door sensor (9:14 out, 9:22 back, near enough). He\'s telling the truth.' : s === 2 ? 'Gita\'s phone record backs her up almost to the minute.' : 'That piece of evidence doesn\'t contradict Leela\'s statement. Which fact can\'t be true if she stayed inside?';
    rd.innerHTML = `<span class="r">Not quite.</span> ${why} Try again.`; $$('[data-e]', box)[e].classList.add('wrong'); setTimeout(() => $$('[data-e]', box)[e]?.classList.remove('wrong'), 900);
  }
  upd();
})();

/* ════ EXHIBIT 10: ciphers ════ */
(() => {
  const inp = $('#ci-in'), key = $('#ci-key'), kw = $('#ci-key-wrap'), out = $('#ci-out'), rd = $('#ci-read'); let kind = 'a1z26';
  const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.' };
  function pig(ch) { const i = ch.charCodeAt(0) - 65; if (i < 0 || i > 25) return ''; let grid, idx; if (i < 9) { grid = 0; idx = i; } else if (i < 18) { grid = 1; idx = i - 9; } else if (i < 22) { grid = 2; idx = i - 18; } else { grid = 3; idx = i - 22; } const s = 30, p = []; const dot = grid === 1 || grid === 3;
    if (grid < 2) { const r_ = Math.floor(idx / 3), c_ = idx % 3; if (r_ > 0) p.push(`M3 3 L27 3`); if (r_ < 2) p.push(`M3 27 L27 27`); if (c_ > 0) p.push(`M3 3 L3 27`); if (c_ < 2) p.push(`M27 3 L27 27`); }
    else { const d = ['M3 3 L15 15 L27 3', 'M3 3 L15 15 L3 27', 'M27 3 L15 15 L27 27', 'M3 27 L15 15 L27 27'][idx]; p.push(d); }
    const ds = dot ? `<circle cx="15" cy="${grid < 2 ? 15 : (idx === 0 ? 8 : idx === 3 ? 22 : 15)}" r="2.6" fill="#2b241a" ${grid >= 2 ? `transform="translate(${idx === 1 ? -6 : idx === 2 ? 6 : 0} 0)"` : ''}/>` : '';
    return `<svg width="${s}" height="${s}" viewBox="0 0 30 30"><path d="${p.join(' ')}" stroke="#2b241a" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${ds}</svg>`; }
  segs('ci-kind', v => { kind = v; if (v === 'caesar' && !/^\d+$/.test(key.value)) key.value = '3'; if (v === 'vig' && !/^[A-Za-z]+$/.test(key.value)) key.value = 'CLUE'; draw(); });
  function draw() {
    kw.style.visibility = kind === 'caesar' || kind === 'vig' ? 'visible' : 'hidden'; const m = inp.value.toUpperCase();
    let res = '', note = '';
    if (kind === 'a1z26') { res = m.split(' ').map(w => w.split('').filter(ch => /[A-Z]/.test(ch)).map(ch => ch.charCodeAt(0) - 64).join('-')).filter(Boolean).join(' / '); note = 'Each letter becomes its position in the alphabet. The easiest cipher: perfect as a first puzzle or a warm-up.'; }
    else if (kind === 'caesar') { const k = ((parseInt(key.value, 10) || 0) % 26 + 26) % 26; res = m.replace(/[A-Z]/g, ch => String.fromCharCode((ch.charCodeAt(0) - 65 + k) % 26 + 65)); note = `Every letter shifted ${k} places along the alphabet. Hide the shift number somewhere else in the game.`; }
    else if (kind === 'atbash') { res = m.replace(/[A-Z]/g, ch => String.fromCharCode(90 - (ch.charCodeAt(0) - 65))); note = 'The alphabet reversed: A↔Z, B↔Y. An ancient Hebrew cipher. Solvable by anyone who spots the pattern.'; }
    else if (kind === 'pigpen') { out.innerHTML = m.split('').map(ch => ch === ' ' ? '<span style="display:inline-block;width:18px"></span>' : pig(ch)).join(''); rd.innerHTML = 'Letters become fragments of a grid, as used by 18th-century Freemasons. Hide the key grid somewhere: scratched inside a book cover, or on the back of a photo.'; return; }
    else if (kind === 'morse') { res = m.split(' ').map(w => w.split('').map(ch => MORSE[ch] || '').filter(Boolean).join(' ')).filter(Boolean).join('  /  '); note = 'Dots and dashes. Can also be delivered as sound (a tapping in a voice message) or light (a torch blinking from the garden).'; }
    else { const k = key.value.toUpperCase().replace(/[^A-Z]/g, '') || 'A'; let j = 0; res = m.replace(/[A-Z]/g, ch => String.fromCharCode((ch.charCodeAt(0) - 65 + k.charCodeAt(j++ % k.length) - 65) % 26 + 65)); note = `A Caesar shift that changes with each letter of the keyword "${k}". Hard: use it only for the final puzzle, and make finding the keyword its own clue.`; }
    out.textContent = res || '…'; rd.innerHTML = note;
  }
  [inp, key].forEach(el => el.addEventListener('input', draw)); draw();
})();

/* ════ EXHIBIT 11: lock designer ════ */
(() => {
  const o = mk('lock', { mh: 280 }), sel = $('#lock-sel'), rd = $('#lock-read');
  const OPT = [['The hour on the stopped clock', 9, 'A clock in the study has stopped at 9 o\'clock.'], ['Candles on the cake in the toast photo', 6, 'Count the candles in the photo from the toast.'], ['Last digit of the victim\'s birth year', 4, 'The victim\'s passport shows 1964.'], ['Red roses in the vase', 7, 'There are seven red roses in the hallway vase.'], ['First digit of the underlined page', 2, 'A passage on page 213 of the diary is underlined.'], ['Room number on the hotel key card', 5, 'A key card from Room 5 is in a coat pocket.'], ['Teacups on the tray', 8, 'Eight teacups on the tray, one unwashed.'], ['Missing piano keys', 1, 'One piano key has been prised off.'], ['Pairs of shoes by the door', 3, 'Three pairs of shoes are lined up by the door.'], ['Guests marked absent on the seating chart', 0, 'The seating chart has no names crossed out.']];
  const pick = [0, 1, 2, 3];
  sel.innerHTML = [0, 1, 2, 3].map(i => `<div class="ld"><span>Digit ${i + 1}</span><select data-i="${i}">${OPT.map((op, j) => `<option value="${j}"${j === pick[i] ? ' selected' : ''}>${esc(op[0])}</option>`).join('')}</select></div>`).join('');
  $$('select', sel).forEach(s => s.addEventListener('change', () => { pick[+s.dataset.i] = +s.value; o.draw(); }));
  o.draw = () => {
    const { c, W, H } = o, code = pick.map(i => OPT[i][1]); c.clearRect(0, 0, W, H);
    const cx = W / 2, bw = Math.min(W * .8, 260), bh = bw * .62, by = H * .42;
    c.strokeStyle = '#b6b0a2'; c.lineWidth = bw * .11; c.beginPath(); c.arc(cx, by, bw * .3, Math.PI, 0); c.stroke();
    const g = c.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, '#d9b45a'); g.addColorStop(1, '#8f6a22'); c.fillStyle = g; c.beginPath(); c.roundRect ? c.roundRect(cx - bw / 2, by, bw, bh, 14) : c.rect(cx - bw / 2, by, bw, bh); c.fill();
    code.forEach((d, i) => { const x = cx - bw / 2 + bw * (.14 + i * .24), w = bw * .16, y = by + bh * .2, h = bh * .6; c.fillStyle = '#1e1a15'; c.fillRect(x, y, w, h); c.fillStyle = '#efe6d4'; c.font = fnt(400, w * .9, F.mono); c.textAlign = 'center'; c.fillText(d, x + w / 2, y + h * .68); });
    const s = code.join(''), dup = new Set(code).size < 4, seq = '0123456789'.includes(s) || '9876543210'.includes(s), yr = /^(19|20)\d\d$/.test(s);
    const warn = s === '0000' || seq ? 'Too guessable: players will try it first.' : yr ? 'Looks like a year, so players may try famous dates. Fine if that\'s the point.' : dup ? 'Repeated digits are slightly easier to brute-force. Usually fine.' : 'Good: no obvious pattern.';
    rd.innerHTML = `Code <b>${s}</b>. ${warn}<br>Clues to plant: ${pick.map((i, k) => `<b>${k + 1}.</b> ${esc(OPT[i][2])}`).join(' ')} Add one more clue telling players the <i>order</i> to read them in.`;
  };
  o.draw();
})();

/* ════ EXHIBIT 12: cabbage lab ════ */
(() => {
  const o = mk('lab', { mh: 300 }), btns = $('#lab-btns'), rd = $('#lab-read');
  const L = [['Lemon juice', 2, '#e8365d'], ['White vinegar', 3, '#e4508a'], ['Cola', 3.5, '#c95596'], ['Plain water', 7, '#7b4fa0'], ['Milk', 6.7, '#7a5aab'], ['Baking soda in water', 8.5, '#3f7fb3'], ['Washing-up liquid', 9.5, '#3fa18a'], ['Washing soda', 11, '#9dbf3a']];
  let cur = 3, shown = L[3][2], fromC = L[3][2], t0 = 0;
  btns.innerHTML = L.map(([n_, , col], i) => `<button type="button" data-i="${i}"><i style="background:${col}"></i>${esc(n_)}</button>`).join('');
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
  $$('button', btns).forEach(b => b.addEventListener('click', () => { fromC = shown; cur = +b.dataset.i; const to = L[cur][2]; tween(900, t => { shown = t < 1 ? mix(fromC.startsWith('#') ? fromC : '#7b4fa0', to, ease(t)) : to; o.draw(); }); }));
  o.draw = () => {
    const { c, W, H } = o, [nm, ph] = L[cur]; c.clearRect(0, 0, W, H); $$('button', btns).forEach((b, i) => b.classList.toggle('on', i === cur));
    const bx = W * .3, bw = W * .34, top = 30, bot = H - 70;
    c.fillStyle = shown; c.globalAlpha = .9; c.beginPath(); c.moveTo(bx - bw / 2 + 8, top + (bot - top) * .3); c.lineTo(bx + bw / 2 - 8, top + (bot - top) * .3); c.lineTo(bx + bw / 2 - 8, bot - 8); c.quadraticCurveTo(bx + bw / 2 - 8, bot, bx + bw / 2 - 16, bot); c.lineTo(bx - bw / 2 + 16, bot); c.quadraticCurveTo(bx - bw / 2 + 8, bot, bx - bw / 2 + 8, bot - 8); c.closePath(); c.fill(); c.globalAlpha = 1;
    c.strokeStyle = 'rgba(239,230,212,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx - bw / 2, top); c.lineTo(bx - bw / 2 + 8, bot - 4); c.quadraticCurveTo(bx - bw / 2 + 10, bot + 4, bx - bw / 2 + 20, bot + 4); c.lineTo(bx + bw / 2 - 20, bot + 4); c.quadraticCurveTo(bx + bw / 2 - 10, bot + 4, bx + bw / 2 - 8, bot - 4); c.lineTo(bx + bw / 2, top); c.stroke();
    const sx = W * .58, sw = W * .36, sy = 40, sh = 18; for (let p = 0; p <= 14; p++) { const t = p / 14, col = p < 3 ? '#e8365d' : p < 5 ? '#d9508c' : p < 6.5 ? '#9a4fa8' : p < 8 ? '#7b4fa0' : p < 9 ? '#3f7fb3' : p < 11 ? '#3fa18a' : '#b8c93a'; c.fillStyle = col; c.fillRect(sx + t * sw, sy, sw / 14 + 1, sh); }
    c.font = fnt(400, 12, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; [0, 7, 14].forEach(p => c.fillText('pH ' + p, sx + p / 14 * sw, sy + sh + 16)); const px = sx + ph / 14 * sw; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(px, sy - 2); c.lineTo(px - 6, sy - 12); c.lineTo(px + 6, sy - 12); c.fill();
    c.font = fnt(400, 24, F.hand); c.fillStyle = C.ink; c.textAlign = 'left'; c.fillText(nm, sx, sy + 70); c.font = fnt(400, 14, F.mono); c.fillStyle = C.y; c.fillText('pH ≈ ' + ph, sx, sy + 94);
    rd.innerHTML = ph < 6 ? `<b>${nm}</b> is acidic, so the purple indicator turns <b>pink or red</b>.` : ph < 7.5 ? `<b>${nm}</b> is roughly neutral, so the indicator stays <b>purple</b>. Use this for the "safe" glasses.` : `<b>${nm}</b> is alkaline, so the indicator turns <b>blue, green or yellow</b>. Spike the victim's glass with a pinch of baking soda, and the "poison test" turns green.`;
  };
  o.draw();
})();

/* ════ mechanics list ════ */
(() => {
  const M = [['The blackout', 'Lights out for 30 seconds at the start of an act. When they come back, something has changed: an object moved, a new body, a note on the table. Tell the culprit (or a traitor) in their packet what to do in the dark.', 'Easy'], ['The second body', 'Midway through, a second character "dies." Their player becomes a ghost who can answer yes/no questions, truthfully, but only three per act.', 'Medium'], ['The evidence auction', 'Key evidence is auctioned for "favour tokens" each player earns through goals. Teams must decide what\'s worth paying for.', 'Medium'], ['The rumour mill', 'Every player gets three rumours to spread: two true, one false. Gossip becomes a puzzle.', 'Easy'], ['Photos from tonight', 'Take a staged "group photo" during arrival. Print it in Act Two. Something in the background (a clock, a glass, who\'s missing) is a clue.', 'Easy'], ['The traitor', 'One innocent player is secretly helping the killer, with their own win condition. Adds paranoia without changing the solution.', 'Hard'], ['Timed envelopes', 'Sealed letters marked "open at 10:15 pm." Characters receive new memories and orders at exactly the right moment.', 'Easy'], ['The phone that rings', 'A friend outside calls or messages a character\'s phone at a scheduled time: a "witness," a blackmailer, a lawyer.', 'Easy'], ['The confession booth', 'A room with a voice recorder or a box for notes. Anyone can leave an anonymous tip. The host plays them aloud between acts.', 'Medium'], ['The rewind', 'At a dramatic moment, the host calls "rewind": everyone must stand where they were ten minutes ago. Positions themselves become testimony.', 'Medium'], ['Interrogation tokens', 'Each player gets one token that forces any other player to answer one question with the complete truth.', 'Easy'], ['Limited searches', 'Rooms hold evidence envelopes, but each team can search only three rooms per act. Choosing where to look becomes strategy.', 'Medium'], ['The dead man\'s email', 'The victim "scheduled" an email that arrives at 10 pm, sent to everyone\'s phones. It names someone, but not the killer.', 'Medium'], ['The UV room', 'One room is lit only by UV torches. Hidden writing glows on the walls, the mirror and the victim\'s hand.', 'Medium'], ['Alibi pairs', 'Players are secretly paired and must corroborate each other\'s story. One pair is lying together.', 'Medium'], ['The will reading', 'A non-playing friend arrives as the lawyer in Act Two and reads a codicil that turns every motive upside down.', 'Easy'], ['The voicemail', 'A recording with a background sound (a temple bell, a train horn, a pressure cooker whistle) that reveals where the caller really was.', 'Easy'], ['The final ballot', 'Everyone votes secretly. The killer wins if an innocent gets the most votes. Turns the finale into a showdown.', 'Easy'], ['The menu clue', 'The courses are part of the case: the poisoned dish, the allergy, the missing dessert spoon.', 'Medium'], ['The case wall', 'A shared corkboard with string, photos and index cards where players build theories in public. Everyone loves pinning a string.', 'Easy']];
  const box = $('#mech'); box.innerHTML = M.map(([t, d, lv], i) => `<button type="button" class="mc"><span class="no">#${String(i + 1).padStart(2, '0')}</span><h5>${esc(t)}</h5><p>${esc(d)}</p><span class="lv">Effort: ${lv}</span></button>`).join('');
  $$('.mc', box).forEach(b => b.addEventListener('click', () => b.classList.toggle('open')));
})();

/* ════ EXHIBIT 13: pacing ════ */
(() => {
  const o = mk('pace', { mh: 300 }), ctl = $('#pace-ctl'), rd = $('#pace-read'), SEG = [['Arrival', 40, 10, 120], ['Act One', 45, 15, 120], ['Act Two', 45, 15, 120], ['Act Three', 35, 10, 120], ['Reveal', 25, 10, 60]];
  ctl.innerHTML = SEG.map(([n_, v, a, b], i) => `<div class="ctrl col"><label for="pc${i}">${n_}</label><input type="range" id="pc${i}" min="${a}" max="${b}" step="5" value="${v}"><output id="po${i}"></output></div>`).join('');
  const ins = SEG.map((_, i) => $('#pc' + i));
  o.draw = () => {
    const { c, W, H, sm } = o, d = ins.map(i => +i.value); d.forEach((v, i) => $('#po' + i).textContent = v + ' min'); const T = d.reduce((a, b) => a + b, 0);
    const E = [], spikes = [[0, .55], [d[0], 1], [d[0] + d[1], .9], [d[0] + d[1] + d[2], .85], [T - d[4], 1]]; let e = .3, low = 0, lowRun = 0, worst = 0;
    for (let m = 0; m <= T; m++) { spikes.forEach(([at, v]) => { if (m === at) e = Math.max(e, v); }); const inArr = m < d[0]; e *= inArr ? .996 : .978; e = Math.max(e, inArr ? .35 : .12); E.push(e); if (e < .3 && m < T - d[4]) { lowRun++; worst = Math.max(worst, lowRun); } else lowRun = 0; }
    c.clearRect(0, 0, W, H); const X0 = sm ? 14 : 30, X1 = W - 16, Y0 = H - 46, Y1 = 20, sx = m => X0 + m / T * (X1 - X0), sy = v => Y0 - v * (Y0 - Y1);
    let acc = 0; d.forEach((v, i) => { const x0 = sx(acc), x1 = sx(acc + v); c.fillStyle = i % 2 ? 'rgba(239,230,212,.04)' : 'rgba(239,230,212,.08)'; c.fillRect(x0, Y1, x1 - x0, Y0 - Y1); c.font = fnt(400, sm ? 15 : 20, F.hand); c.fillStyle = C.ax; c.textAlign = 'center'; c.fillText(SEG[i][0], (x0 + x1) / 2, Y0 + 22); acc += v; });
    c.fillStyle = 'rgba(229,103,91,.22)'; c.fillRect(X0, sy(.3), X1 - X0, Y0 - sy(.3));
    c.lineWidth = 3; for (let m = 1; m <= T; m++) { c.strokeStyle = E[m] < .3 ? C.r : C.y; c.beginPath(); c.moveTo(sx(m - 1), sy(E[m - 1])); c.lineTo(sx(m), sy(E[m])); c.stroke(); }
    spikes.slice(1).forEach(([at]) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(sx(at), sy(E[Math.min(at, T)]), 4.5, 0, TAU); c.fill(); });
    const h = Math.floor(T / 60), mm = T % 60;
    rd.innerHTML = `Total: <b>${h} h ${mm} min</b>. ${worst > 12 ? `<span class="r">There's a stretch of about ${worst} minutes where energy sags.</span> Shorten that act, or add an event in the middle of it (a phone call, a blackout, a new envelope).` : '<span class="g">No long dead zones.</span> Each act opens with news before energy runs out.'} ${T > 270 ? 'That\'s a long night; consider trimming.' : ''}`;
  };
  ins.forEach(i => i.addEventListener('input', o.draw)); o.draw();
})();

/* ════ EXHIBIT 14: difficulty ════ */
(() => {
  const o = mk('diff', { mh: 300 }), I = ['sus', 'ded', 'red', 'red2', 'exp', 'hint'].map(k => $('#r-' + k)), rd = $('#diff-read');
  o.draw = () => {
    const { c, W, H, sm } = o, [su, de, re, rr, ex, hi] = I.map(i => +i.value); I.forEach((el, i) => $('#o-' + ['sus', 'ded', 'red', 'red2', 'exp', 'hint'][i]).textContent = el.value);
    const D = .22 * su + .55 * de + .3 * re - .8 * (rr - 1) - .45 * ex - .35 * hi; const pSolve = 1 / (1 + Math.exp(D - 1.6)), tMid = clamp(40 + 18 * D + 8 * de, 20, 220);
    const T = 150, curve = m => pSolve / (1 + Math.exp(-(m - tMid) / 12));
    c.clearRect(0, 0, W, H); const X0 = sm ? 40 : 60, X1 = W - 16, Y0 = H - 40, Y1 = 18, sx = m => X0 + m / T * (X1 - X0), sy = v => Y0 - v * (Y0 - Y1);
    c.fillStyle = 'rgba(127,200,169,.12)'; c.fillRect(sx(95), Y1, sx(140) - sx(95), Y0 - Y1); c.font = fnt(400, sm ? 15 : 19, F.hand); c.fillStyle = C.g; c.textAlign = 'center'; c.fillText('the green zone', sx(117), Y1 + 18);
    grid(c, X0, X1, [0, .25, .5, .75, 1], sy, v => Math.round(v * 100) + '%');
    c.fillStyle = C.ax; c.font = fnt(400, 12, F.mono); [0, 30, 60, 90, 120, 150].forEach(m => xt(c, m + ' min', sx(m), X0, X1, Y0 + 18));
    c.strokeStyle = C.y; c.lineWidth = 3.5; c.beginPath(); for (let m = 0; m <= T; m++) { m ? c.lineTo(sx(m), sy(curve(m))) : c.moveTo(sx(m), sy(curve(m))); } c.stroke();
    const ok = pSolve > .55 && tMid > 90 && tMid < 140;
    rd.innerHTML = `Estimated chance the group solves it unaided: <b>${Math.round(pSolve * 100)}%</b>, with the breakthrough typically around <b>${Math.round(tMid)} minutes</b> into the investigation. ${ok ? '<span class="g">That\'s the green zone: solvable, but only near the end.</span>' : pSolve <= .55 ? '<span class="r">Too hard.</span> Add clues per deduction, cut a deduction, or plan more hints.' : tMid <= 90 ? '<span class="r">Too easy: they\'ll crack it early.</span> Add a deduction, a red herring or a later twist.' : 'Slow: the answer arrives too late. Trim a step or release key evidence earlier.'} (A rough model, not a law of nature: playtest!)`;
  };
  I.forEach(i => i.addEventListener('input', o.draw)); o.draw();
})();

/* ════ EXHIBIT 15: party planner ════ */
(() => {
  const I = ['g', 'h', 'start'].map(k => $('#r-' + k)), out = $('#plan-out'); let style = 'mix';
  segs('pl-style', v => { style = v; draw(); });
  const tm = x => { const mins = Math.round(x * 12) * 5, h = Math.floor(mins / 60) % 24, m = mins % 60; const h12 = ((h + 11) % 12) + 1; return `${h12}:${String(m).padStart(2, '0')}${h < 12 ? ' am' : ' pm'}`; };
  let sheet = '';
  function draw() {
    const [g, hrs, st] = I.map(i => +i.value); $('#o-g').textContent = g; $('#o-h').textContent = hrs + ' h'; $('#o-start').textContent = tm(st);
    const sus = Math.min(g, 8), extra = g - sus, ded = clamp(Math.round(hrs + .5), 3, 6), clues = ded * 3, red = Math.ceil(ded * .8), env = g * (hrs >= 3 ? 2 : 1) + (hrs >= 3 ? 3 : 2), locks = style === 'pz' ? 3 : style === 'rp' ? 1 : 2;
    const sh = style === 'rp' ? [.18, .26, .26, .16, .14] : style === 'pz' ? [.12, .28, .28, .2, .12] : [.15, .27, .26, .18, .14];
    const N = ['Arrival and introductions', 'Act One: the crime', 'Act Two: the turn', 'Act Three: the endgame', 'Accusations and reveal'], DO = ['Hand out packets, staged group photo, easy goals', 'Blackout or scream; release scene evidence; open Act One envelopes', 'Second event; open Act Two envelopes; new evidence', 'Unlock the box; final envelopes; teams build their case', 'Accusation cards, then the true story'];
    let t = st; const rows = sh.map((f, i) => { const r = [tm(t), N[i], DO[i]]; t += f * hrs; return r; }); rows.push([tm(st + hrs), 'Wrap-up', 'Photos, awards: best detective, best liar, best costume']);
    out.innerHTML = `<div class="box"><h5>The cast and the case</h5><ul><li><b>${sus}</b> suspect characters${extra ? `, plus <b>${extra}</b> detective or witness roles` : ''}</li><li>One victim (a non-player or the host)</li><li><b>${ded}</b> key deductions</li><li>About <b>${clues}</b> real clues and <b>${red}</b> red herrings</li><li><b>${env}</b> sealed envelopes</li><li><b>${locks}</b> lock${locks > 1 ? 's' : ''} or physical puzzle${locks > 1 ? 's' : ''}</li><li>${style === 'rp' ? 'Long character packets with personal goals' : style === 'pz' ? 'Short packets; more ciphers, locks and documents' : 'One-page packets, two goals each, a couple of puzzles'}</li></ul></div><div class="box"><h5>Run sheet</h5><table>${rows.map(r => `<tr><td>${r[0]}</td><td><b>${esc(r[1])}</b><br>${esc(r[2])}</td></tr>`).join('')}</table></div>`;
    sheet = `<h1>Mystery night run sheet</h1><p>${g} guests · ${hrs} hours</p><table>${rows.map(r => `<tr><td style="padding:6px 12px;font-family:monospace">${r[0]}</td><td style="padding:6px 12px"><b>${esc(r[1])}</b><br>${esc(r[2])}</td></tr>`).join('')}</table>`;
  }
  I.forEach(i => i.addEventListener('input', draw));
  $('#plan-print').addEventListener('click', () => { const w = window.open('', '_blank'); if (!w) return; w.document.write(`<!doctype html><title>Run sheet</title><body style="font-family:Georgia,serif;max-width:700px;margin:40px auto">${sheet}</body>`); w.document.close(); w.focus(); w.print(); });
  draw();
})();

/* ════ the accusation ════ */
(() => {
  const box = $('#accuse'), S = [['Rhea', 'the editor'], ['Kabir', 'the illustrator'], ['Tanvi', 'the proofreader'], ['Arjun', 'the intern']]; let who = -1, pick = new Set(), verdict = '';
  window.renderAccuse = () => {
    const ev = got.slice().sort((a, b) => labelOf(a).localeCompare(labelOf(b), undefined, { numeric: true }));
    box.innerHTML = `<h4>The Stolen Ending</h4><p class="sub2">You've bagged ${got.length} of 10 pieces of evidence. Choose a suspect, then up to three pieces of evidence that prove your case.</p><div class="sus">${S.map(([n_, r], i) => `<button type="button" data-w="${i}" class="${i === who ? 'on' : ''}"><b>${n_}</b><small>${r}</small></button>`).join('')}</div><div class="evpick">${ev.length ? ev.map(id => `<button type="button" data-p="${id}" class="${pick.has(id) ? 'on' : ''}"><b>${esc(labelOf(id))} · ${esc(EV[id][0])}</b>${esc(EV[id][1]).replace(/\n/g, ' ')}</button>`).join('') : '<p class="none">No evidence bagged yet. Scroll back through the chapters and tap the yellow tags.</p>'}</div><div class="btns"><button type="button" class="btn" id="acc-go"${who < 0 ? ' disabled' : ''}>Make the accusation</button></div><div class="verdict ${verdict ? 'show' : ''}">${verdict}</div>`;
    $$('[data-w]', box).forEach(b => b.addEventListener('click', () => { who = +b.dataset.w; verdict = ''; window.renderAccuse(); }));
    $$('[data-p]', box).forEach(b => b.addEventListener('click', () => { const id = +b.dataset.p; if (pick.has(id)) pick.delete(id); else if (pick.size < 3) pick.add(id); verdict = ''; window.renderAccuse(); }));
    $('#acc-go', box).addEventListener('click', judge);
  };
  function judge() {
    const P = pick, card = P.has(4) && (P.has(3) || P.has(2)), extra = P.has(7) || P.has(8);
    const story = 'The full story: Kabir\'s own keycard had been deactivated, so at 6:20 pm he borrowed Arjun\'s. Arjun left for chai at 9:22. At 9:36, while Arjun was paying at the tea stall ten minutes away (receipt: 9:37), the door log shows "Arjun" entering: that was Kabir, using the borrowed card. The writer was on the terrace from 9:30 to 9:45. Kabir took the pen drive, left a smudge of his green ink on the desk, and had a buyer waiting: The Scoop had offered him ₹50,000. Rhea was in a taxi from 9:12; Tanvi was on a video call at home. Rhea\'s and Arjun\'s motives were red herrings, each with an innocent explanation.';
    if (who === 1 && card) verdict = `<h5>Case closed.</h5>You caught the contradiction: "Arjun" swiped in at 9:36, but Arjun was paying for chai ten minutes away at 9:37, so someone else was holding his card, and Kabir had borrowed it. ${extra ? 'And you backed it with motive or physical evidence. Textbook.' : 'Add the motive (the email) or the green ink and it\'s airtight.'}<br><br>${story}`;
    else if (who === 1) verdict = `<h5>Right suspect, thin case.</h5>Kabir did it, but a jury would want more. The key is a contradiction between two pieces of evidence: who really swiped in as "Arjun" at 9:36? ${got.length < 10 ? 'You may not have bagged everything yet.' : 'Look again at the door log, the receipt and the WhatsApp message.'}`;
    else { const why = ['Rhea\'s taxi picked her up outside the studio at 9:12 and dropped her across town at 9:41. She was gone before the pen drive went missing at 9:30–9:45. Her Slack message was just an editor\'s opinion.', '', 'Tanvi never entered the studio: no door swipes, a home VPN connection all evening, and a client who was on a video call with her from 9:20 to 10:05.', 'The door log does show "Arjun" entering at 9:36. But Arjun paid for chai ten minutes away at 9:37. He couldn\'t be in two places at once. So who had his card?'][who]; verdict = `<h5>Not guilty.</h5>${why} ${got.length < 10 ? `You've found ${got.length} of 10 pieces of evidence; the rest might help.` : 'Try again.'}`; }
    window.renderAccuse();
  }
  renderBag();
})();
})();
