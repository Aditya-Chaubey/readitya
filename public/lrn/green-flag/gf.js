/* lrn · No.48 · Green Forest
 * gf.js: helpers (shared on window.GF), chrome, the "your forest" widget, hero, part effects,
 * video facades, spoilers, and figures 1–8. gffigs.js has figures 9–17 and the quiz.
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
function seeded(s) { s = s % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const store = {
  get(k, d) { try { const v = localStorage.getItem('lrn-green-flag-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('lrn-green-flag-' + k, JSON.stringify(v)); } catch (e) {} }
};
// figure colours come from the themed section the element sits in
function pal(el) { const cs = getComputedStyle(el); const g = n => cs.getPropertyValue(n).trim(); return { bg: g('--fig'), ink: g('--figink'), mute: g('--figmute'), a: g('--fa'), b: g('--fb'), c: g('--fc'), d: g('--fd'), grid: 'rgba(255,255,255,.08)', grid2: 'rgba(255,255,255,.2)' }; }
const F = { ui: 'Onest, system-ui, sans-serif', mono: '"Victor Mono", ui-monospace, monospace', disp: 'Fraunces, Georgia, serif', hand: '"Nothing You Could Do", cursive' };
const fnt = (w, s, f = F.ui) => `${w} ${s}px ${f}`;
const MEN = {
  s: { name: 'Sang Yan', short: 'Sang Yan', col: '#8cc4ff', show: 'The First Frost' },
  j: { name: 'Duan Jiaxu', short: 'Jiaxu', col: '#ff8a7a', show: 'Hidden Love' },
  f: { name: 'Fu Shize', short: 'Fu Shize', col: '#ffd56b', show: 'When I Meet the Moon' },
  g: { name: 'Gwan-sik', short: 'Gwan-sik', col: '#ff9a2e', show: 'When Life Gives You Tangerines' }
};

/* ════ canvases ════ */
const figs = [];
function mk(id, opt = {}) {
  const cv = document.getElementById(id), c = cv.getContext('2d'), aw = +cv.getAttribute('width'), ah = +cv.getAttribute('height');
  const o = { cv, c, W: aw, H: ah, sm: false, draw: null, P: pal(cv) };
  o.fit = () => { const w = cv.clientWidth || aw, sm = w < 620, h = Math.round(sm ? Math.max(w * ah / aw, opt.mh || 300) : Math.max(w * ah / aw, opt.min || 0)), dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + 'px'; c.setTransform(dpr, 0, 0, dpr, 0, 0); o.W = w; o.H = h; o.sm = sm; };
  o.fit(); figs.push(o); return o;
}
let rzW = innerWidth, rzT; addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { if (Math.abs(innerWidth - rzW) < 2) return; rzW = innerWidth; figs.forEach(o => { o.fit(); o.draw && o.draw(); }); }, 160); });

/* ════ animation ════ */
const loops = []; const vio = new IntersectionObserver(es => es.forEach(e => { const o = e.target._loop; if (o) o.vis = e.isIntersecting; }), { rootMargin: '100px 0px' });
function loop(el, fn) { const o = { fn, vis: false }; el._loop = o; loops.push(o); vio.observe(el); }
let lastT = performance.now(); (function fr(now) { const dt = Math.min(.05, Math.max(0, (now - lastT) / 1000)); lastT = now; loops.forEach(o => o.vis && o.fn(now / 1000, dt)); requestAnimationFrame(fr); })(lastT);
function once(el, fn, th = .4) { new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th }).observe(el); }
function tween(ms, fn, done) { if (RM) { fn(1); done && done(); return; } const t0 = performance.now(); (function f(now) { const t = clamp((now - t0) / ms, 0, 1); fn(t); if (t < 1) requestAnimationFrame(f); else done && done(); })(t0); }
function label(c, txt, x, y, col, align = 'left', bg = 'rgba(10,14,20,.85)') { c.font = fnt(600, 12); const w = c.measureText(txt).width; const lx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; c.fillStyle = bg; c.beginPath(); c.roundRect ? c.roundRect(lx - 6, y - 13, w + 12, 20, 6) : c.rect(lx - 6, y - 13, w + 12, 20); c.fill(); c.fillStyle = col; c.textAlign = 'left'; c.fillText(txt, lx, y + 1); }
function segs(id, fn) { const el = $('#' + id); const bs = $$('button', el); bs.forEach(b => b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); })); return () => $('button.on', el)?.dataset.v; }

/* ════ chrome ════ */
const mast = $('#mast'), hero = $('#hero'), prog = $('#progress');
const tocItems = $$('section[data-ch], .part'), toc = $('#toc'), tocBtn = $('#toc-btn'); let n = 0;
toc.innerHTML = tocItems.map(s => s.classList.contains('part') ? `<a href="#${s.id}" class="tpart">${esc($('span', s).textContent)}</a>` : `<a href="#${s.id}"><small>${s.id === 'ch-open' ? '00' : s.id === 'ch-end' ? '—' : String(++n).padStart(2, '0')}</small>${esc(s.dataset.ch)}</a>`).join('');
const tocLinks = $$('a', toc); const closeToc = () => { toc.hidden = true; tocBtn.setAttribute('aria-expanded', 'false'); };
tocBtn.addEventListener('click', () => { const o = toc.hidden; toc.hidden = !o; tocBtn.setAttribute('aria-expanded', String(o)); });
tocLinks.forEach(a => a.addEventListener('click', closeToc));
document.addEventListener('click', e => { if (!toc.hidden && !toc.contains(e.target) && !tocBtn.contains(e.target)) closeToc(); });
const parts = $$('.part');
let lastY = 0;
function onScroll() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight;
  prog.style.width = (h > 0 ? y / h * 100 : 0) + '%';
  mast.classList.toggle('solid', y > hh - 80);
  if (y > hh && y > lastY + 4) mast.classList.add('hide'); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y;
  const mid = innerHeight * .45; let ci = -1; tocItems.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) ci = i; }); tocLinks.forEach((a, i) => a.classList.toggle('cur', i === ci));
  if (!RM) parts.forEach(p => { const r = p.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) { const bg = $('.part-bg', p); bg.style.transform = `translateY(${(r.top / innerHeight) * -40}px) scale(1.04)`; } });
  grove.check();
}
$$('.prose > p, .prose > h3, .photo, .pcard, .fig, .terms > div, .order li, .callout, .man, .formula, .vid, .versus').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .04 });
$$('.rv').forEach(el => io.observe(el));
const lb = $('#lightbox');
$$('.zoomable img').forEach(img => img.addEventListener('click', () => { $('img', lb).src = img.src; $('img', lb).alt = img.alt; $('p', lb).textContent = (img.closest('figure,.photo').querySelector('figcaption')?.textContent || '').replace('Tap to enlarge', '').trim(); lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true);
addEventListener('keydown', e => { if (e.key === 'Escape') { lb.hidden = true; closeToc(); $('#grove-big').hidden = true; } });

// video facades: nothing loads from YouTube until a click
$$('.yt[data-yt]').forEach(b => {
  const id = b.dataset.yt; b.style.backgroundImage = `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)`;
  b.addEventListener('click', () => { const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.title = (b.querySelector('.cap')?.firstChild?.textContent || 'Video').trim(); const holder = document.createElement('div'); holder.className = 'yt'; holder.appendChild(f); b.replaceWith(holder); });
});
// spoilers
$$('.spoil').forEach(s => s.addEventListener('click', () => s.classList.add('open')));

/* ════ signature: your forest ════ */
const grove = (() => {
  const box = $('#grove'), svg = $('#grove-svg'), big = $('#grove-big'), bigSvg = $('#grove-big-svg'), nEl = $('#grove-n'), toast = $('#grove-toast');
  const st = { ch: store.get('ch', []), days: store.get('days', []), pledge: store.get('pledge', false) };
  const chapters = $$('section[data-ch]');
  function trees() {
    const out = []; const r = seeded(4242);
    st.ch.forEach(() => out.push({ k: 'ch', h: .38 + r() * .14 }));
    st.days.forEach(() => out.push({ k: 'day', h: .6 + r() * .2 }));
    if (st.pledge) for (let i = 0; i < 3; i++) out.push({ k: 'pl', h: .95 + r() * .05 });
    // deterministic shuffle so colours mix
    const r2 = seeded(99); return out.map(t => [r2(), t]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  }
  const COL = { ch: '#5f9e6e', day: '#9be15d', pl: '#ffd166' };
  function tree(x, base, h, col, sc) {
    const w = h * .42;
    return `<g transform="translate(${x.toFixed(1)},${base})"><rect x="${(-sc * .9).toFixed(1)}" y="${(-h * .18).toFixed(1)}" width="${(sc * 1.8).toFixed(1)}" height="${(h * .2).toFixed(1)}" fill="#5a3d26"/><path d="M0 ${-h} L${w / 2} ${-h * .55} L${w * .3} ${-h * .55} L${w * .62} ${-h * .18} L${-w * .62} ${-h * .18} L${-w * .3} ${-h * .55} L${-w / 2} ${-h * .55}Z" fill="${col}"/></g>`;
  }
  function render(el, W, H, sc) {
    const ts = trees(), r = seeded(7);
    let s = `<rect width="${W}" height="${H}" fill="#0b1a12"/>`;
    for (let i = 0; i < (W > 300 ? 60 : 14); i++) s += `<circle cx="${(r() * W).toFixed(1)}" cy="${(r() * H * .5).toFixed(1)}" r="${(r() * 1.2 + .3).toFixed(2)}" fill="#ffffff" opacity="${(r() * .5 + .2).toFixed(2)}"/>`;
    s += `<path d="M0 ${H * .86} Q ${W * .25} ${H * .78} ${W * .5} ${H * .84} T ${W} ${H * .8} V ${H} H 0Z" fill="#163222"/>`;
    const N = ts.length;
    if (!N) s += `<text x="${W / 2}" y="${H * .5}" fill="#9fb7a5" font-family="Onest,sans-serif" font-size="${W > 300 ? 18 : 10}" text-anchor="middle">bare ground, for now</text>`;
    ts.forEach((t, i) => { const x = N === 1 ? W / 2 : W * .05 + (W * .9) * (i / Math.max(1, N - 1)) + (r() - .5) * (W * .9 / Math.max(N, 8)) * .6; const base = H * .9 - r() * H * .06; s += tree(x, base.toFixed(1), H * .78 * t.h, COL[t.k], sc); });
    el.innerHTML = s;
  }
  function count() { return st.ch.length + st.days.length + (st.pledge ? 3 : 0); }
  function draw() { render(svg, 250, 74, 1.4); nEl.textContent = count() + (count() === 1 ? ' tree' : ' trees'); }
  let tt; function say(t) { toast.textContent = t; toast.classList.add('on'); box.classList.add('peek'); clearTimeout(tt); tt = setTimeout(() => { toast.classList.remove('on'); box.classList.remove('peek'); }, 2600); }
  function save() { store.set('ch', st.ch); store.set('days', st.days); store.set('pledge', st.pledge); draw(); }
  function openBig() { render(bigSvg, 1000, 300, 3); $('#grove-big-n').textContent = `${count()} trees: ${st.ch.length} chapters read, ${st.days.length} practice days, ${st.pledge ? 'card signed' : 'card not signed yet'}.`; big.hidden = false; }
  box.addEventListener('click', openBig); box.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBig(); } });
  $('#grove-close').addEventListener('click', () => big.hidden = true);
  big.addEventListener('click', e => { if (e.target === big) big.hidden = true; });
  $('#grove-reset').addEventListener('click', () => { if (!confirm('Clear your forest on this device? Practice ticks will be cleared too.')) return; st.ch = []; st.days = []; st.pledge = false; save(); openBig(); document.dispatchEvent(new CustomEvent('grove-reset')); });
  draw();
  return {
    check() {
      box.classList.toggle('off', scrollY < hero.offsetHeight * .8);
      chapters.forEach(s => { if (st.ch.includes(s.id)) return; const r = s.getBoundingClientRect(); if (r.top < 0 && r.bottom < innerHeight * .7 && r.bottom > -200) { st.ch.push(s.id); save(); say('+1 sapling: ' + s.dataset.ch); } });
    },
    setDays(d) { const before = st.days.length; st.days = d.slice(); save(); if (d.length > before) say('a tree grows: day ' + d[d.length - 1]); },
    pledge() { if (st.pledge) { say('already signed'); return; } st.pledge = true; save(); say('three tall trees planted'); },
    days: () => st.days.slice()
  };
})();
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ════ hero: a field of green flags in the wind ════ */
(() => {
  const cv = $('#herocanvas'); if (!cv) return; const c = cv.getContext('2d'); let W = 0, H = 0, flags = [], fl = [];
  const ptr = { x: .7, y: .6, vx: 0, on: false }; let wind = 0;
  function build() {
    const r = seeded(31); flags = [];
    const N = Math.round(clamp(W * H / 9000, 60, 190));
    for (let i = 0; i < N; i++) {
      const z = Math.pow(r(), 1.6); // 0 far … 1 near
      const x = r() * (W + 80) - 40;
      const hillY = H * (.52 + z * .4) + Math.sin(x / W * 5 + z * 7) * H * .03;
      flags.push({ x, y: hillY, z, h: (36 + z * 120) * (.8 + r() * .4), ph: r() * TAU, hue: r(), grow: 1 });
    }
    flags.sort((a, b) => a.z - b.z);
    fl = []; for (let i = 0; i < 46; i++) fl.push({ x: r() * W, y: H * (.35 + r() * .6), p: r() * TAU, s: .3 + r() * .7 });
  }
  function size() { const dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); build(); }
  size(); addEventListener('resize', () => { if (Math.abs(cv.clientWidth - W) > 2) size(); });
  const greens = ['#9be15d', '#6fcf7a', '#c6f08a', '#4fb878', '#e3f7a8'];
  function hill(z, col) { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, H * (.52 + z * .4) + Math.sin(x / W * 5 + z * 7) * H * .03 + 6); c.lineTo(W, H); c.fill(); }
  function draw(t) {
    c.clearRect(0, 0, W, H);
    // moon glow
    const g = c.createRadialGradient(W * .82, H * .2, 0, W * .82, H * .2, H * .5); g.addColorStop(0, '#ffe9a633'); g.addColorStop(1, '#ffe9a600'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(W * .82, H * .2, Math.min(W, H) * .045, 0, TAU); c.fill();
    wind = lerp(wind, clamp(ptr.vx * 30, -2.5, 2.5) + (RM ? 0 : Math.sin(t * .3) * .5 + .6), .04); ptr.vx *= .92;
    let li = 0; const layers = [[.15, '#11291c'], [.45, '#0f2519'], [.75, '#0c1f15'], [1.01, '#091a11']];
    flags.forEach(f => {
      while (li < layers.length && f.z > layers[li][0] - .15) { hill(layers[li][0] - .15, layers[li][1]); li++; }
      const near = Math.exp(-Math.pow((f.x - ptr.x * W) / (W * .18), 2)) * (ptr.on ? 1 : .3);
      const lean = (wind * .06 + near * wind * .08) * (0.4 + f.z);
      const h = f.h * f.grow, top = { x: f.x + Math.sin(lean) * h, y: f.y - Math.cos(lean) * h };
      c.strokeStyle = `rgba(220,235,215,${.25 + f.z * .55})`; c.lineWidth = .6 + f.z * 1.6; c.beginPath(); c.moveTo(f.x, f.y); c.quadraticCurveTo(f.x + Math.sin(lean) * h * .3, f.y - h * .5, top.x, top.y); c.stroke();
      const fw = (12 + f.z * 40) * f.grow, fh = fw * .62, dir = wind >= 0 ? 1 : -1, sp = RM ? 0 : t * (3 + Math.abs(wind) * 2 + near * 4) + f.ph, amp = fh * (.12 + Math.min(.25, Math.abs(wind) * .06 + near * .15));
      const col = greens[Math.floor(f.hue * greens.length)];
      c.fillStyle = col; c.globalAlpha = .35 + f.z * .65; c.beginPath(); c.moveTo(top.x, top.y);
      const seg = 8; for (let i = 1; i <= seg; i++) { const u = i / seg; c.lineTo(top.x + dir * fw * u, top.y + Math.sin(sp - u * 3) * amp * u); }
      for (let i = seg; i >= 0; i--) { const u = i / seg; c.lineTo(top.x + dir * fw * u, top.y + fh + Math.sin(sp - u * 3) * amp * u - u * fh * .08); }
      c.closePath(); c.fill(); c.globalAlpha = 1;
      if (f.grow < 1) f.grow = Math.min(1, f.grow + .02);
    });
    while (li < layers.length) { hill(layers[li][0] - .15, layers[li][1]); li++; }
    // fireflies
    fl.forEach(p => { const x = p.x + Math.sin(t * p.s + p.p) * 30, y = p.y + Math.cos(t * p.s * .8 + p.p) * 18, a = .3 + .7 * Math.max(0, Math.sin(t * 2 * p.s + p.p)); c.fillStyle = `rgba(255,209,102,${a * .9})`; c.beginPath(); c.arc(x, y, 1.6, 0, TAU); c.fill(); c.fillStyle = `rgba(255,209,102,${a * .15})`; c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill(); });
  }
  let px = null;
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width; if (px != null) ptr.vx += (x - px); px = x; ptr.x = x; ptr.y = (e.clientY - r.top) / r.height; ptr.on = true; });
  cv.addEventListener('pointerleave', () => { ptr.on = false; px = null; });
  cv.addEventListener('pointerdown', e => {
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (y < H * .5) return;
    const z = clamp((y / H - .52) / .4, 0, 1); flags.push({ x, y, z, h: (36 + z * 120), ph: Math.random() * TAU, hue: Math.random(), grow: 0 }); flags.sort((a, b) => a.z - b.z); if (flags.length > 320) flags.shift();
  });
  loop(hero, t => draw(t)); draw(0);
})();

/* ════ part effects: snow, petals, stars, sea glints, fireflies ════ */
$$('canvas.fx').forEach(cv => {
  const kind = cv.dataset.fx, c = cv.getContext('2d'), part = cv.closest('.part'); let W = 0, H = 0, ps = [];
  function size() { const dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); const r = seeded(kind.length * 97); const N = kind === 'stars' ? 140 : kind === 'sea' ? 60 : 70; ps = []; for (let i = 0; i < N; i++) ps.push({ x: r() * W, y: r() * H, s: r(), p: r() * TAU }); }
  size(); addEventListener('resize', size);
  if (RM) return;
  loop(part, (t, dt) => {
    c.clearRect(0, 0, W, H);
    ps.forEach(p => {
      if (kind === 'snow') { p.y += (14 + p.s * 30) * dt; p.x += Math.sin(t + p.p) * 10 * dt; if (p.y > H) { p.y = -5; } c.fillStyle = `rgba(255,255,255,${.4 + p.s * .5})`; c.beginPath(); c.arc(p.x, p.y, 1 + p.s * 2.2, 0, TAU); c.fill(); }
      else if (kind === 'petals') { p.y += (16 + p.s * 24) * dt; p.x += (12 + Math.sin(t * .8 + p.p) * 18) * dt; if (p.y > H) p.y = -10; if (p.x > W) p.x = -10; c.save(); c.translate(p.x, p.y); c.rotate(t * (p.s - .5) * 2 + p.p); c.fillStyle = `rgba(255,${170 + p.s * 50 | 0},${160 + p.s * 40 | 0},.8)`; c.beginPath(); c.ellipse(0, 0, 4 + p.s * 4, 2 + p.s * 2, 0, 0, TAU); c.fill(); c.restore(); }
      else if (kind === 'stars') { if (p.y > H * .7) return; const a = .3 + .7 * Math.abs(Math.sin(t * (.5 + p.s) + p.p)); c.fillStyle = `rgba(255,250,230,${a * .9})`; c.fillRect(p.x, p.y, 1 + p.s * 1.4, 1 + p.s * 1.4); }
      else if (kind === 'sea') { const y = H * .55 + p.y * .45; const a = Math.max(0, Math.sin(t * 2 * (.5 + p.s) + p.p)); c.fillStyle = `rgba(255,220,150,${a * .55})`; c.fillRect(p.x, y, 6 + p.s * 10, 1.5); }
      else { const x = p.x + Math.sin(t * p.s + p.p) * 40, y = H * .3 + p.y * .7 + Math.cos(t * .7 * p.s + p.p) * 20, a = Math.max(0, Math.sin(t * 2 * p.s + p.p)); c.fillStyle = `rgba(220,255,140,${a})`; c.beginPath(); c.arc(x, y, 1.8, 0, TAU); c.fill(); c.fillStyle = `rgba(220,255,140,${a * .15})`; c.beginPath(); c.arc(x, y, 8, 0, TAU); c.fill(); }
    });
  });
});

/* ════ FIG 1: which one are you already? ════ */
(() => {
  const el = $('#persona'), rd = $('#persona-read'); if (!el) return;
  const Q = [
    ['A close friend gets dumped and turns up at your door.', [['s', 'Roast the ex until she laughs, then order her favourite food without asking.'], ['j', 'Make tea, sit with her, crack small jokes, walk her home after.'], ['f', 'Listen quietly, then help sort the practical mess: shared stuff, accounts, plans.'], ['g', 'Cook for her, and tell her she can stay as long as she likes.']]],
    ['A free Saturday with nothing planned.', [['s', 'Out with the friends: hosting, or at the place your crew always goes.'], ['j', 'An extra gig or side project in the morning, basketball in the evening.'], ['f', 'Six happy hours alone on a hard project.'], ['g', 'Fixing the leaking tap at your parents\' and staying for dinner.']]],
    ['Someone you like hasn\'t replied in a day.', [['s', 'Act unbothered. Check your phone forty times.'], ['j', 'Send something light so they have an easy way back in.'], ['f', 'Assume they\'re busy and go back to work.'], ['g', 'Ask one simple, direct question: are you okay?']]],
    ['Your biggest strength at work, honestly.', [['s', 'I lead people and make the team fun to be on.'], ['j', 'I\'m reliable under pressure. I don\'t drop balls.'], ['f', 'I solve the hard problem nobody else can.'], ['g', 'I outwork everyone and never complain.']]],
    ['How you show love.', [['s', 'Teasing, plus doing things before I\'m asked.'], ['j', 'Turning up on time, every time.'], ['f', 'Building or fixing something for them.'], ['g', 'Food, care, taking on the chores.']]],
    ['Your weak spot, honestly.', [['s', 'Pride. I won\'t say what I feel.'], ['j', 'I hide my struggles and think I\'m not good enough.'], ['f', 'I shut people out.'], ['g', 'I give until there\'s nothing left of me.']]],
    ['At a family wedding, you\'re the one who…', [['s', 'Runs the roast at the sangeet.'], ['j', 'Helps the caterers and charms every aunty.'], ['f', 'Finds the quiet corner and the one cousin who\'s into tech.'], ['g', 'Makes sure the grandparents have eaten.']]],
    ['Success at 35 looks like…', [['s', 'A thriving business with my best friends.'], ['j', 'Family secure, debts gone, doing my dream job.'], ['f', 'Known as one of the best in my field.'], ['g', 'A home full of people who know they\'re loved.']]]
  ];
  const DESC = {
    s: ['Frost', 'You\'re the Sang Yan type: sharp, funny, loyal underneath. Your growth edge is letting the warmth show in words sometimes, not only in actions.'],
    j: ['Summer', 'You\'re the Duan Jiaxu type: reliable, warm, carrying more than people know. Your growth edge is letting one or two people help carry it.'],
    f: ['Moon', 'You\'re the Fu Shize type: deeply competent, private, calm. Your growth edge is being findable: opening up in phases, and answering the door.'],
    g: ['Tangerine', 'You\'re the Gwan-sik type: devoted, practical, generous. Your growth edge is your own life: a craft and ambitions that are yours, so your giving comes from a full cup.']
  };
  let ans = store.get('persona', []), qi = ans.length;
  function result() {
    const sc = { s: 0, j: 0, f: 0, g: 0 }; ans.forEach(k => sc[k]++);
    const order = Object.keys(sc).sort((a, b) => sc[b] - sc[a]), top = order[0], low = order[3];
    el.innerHTML = `<div class="p-res"><canvas id="radar" width="320" height="320" style="width:100%;max-width:320px"></canvas><div><h4>${MEN[top].name} · ${DESC[top][0]}</h4><p>${DESC[top][1]}</p><p>Borrow most from <b style="color:${MEN[low].col}">${MEN[low].name}</b>: ${{ s: 'say the kind thing with a grin; tease more, lighten up.', j: 'keep small promises relentlessly and keep your manners under pressure.', f: 'pick one craft and give it a deep block every day.', g: 'show love in verbs: feed, fetch, remember, turn up.' }[low]}</p><button type="button" class="btn" id="p-again">Take it again</button></div></div>`;
    $('#p-again').addEventListener('click', () => { ans = []; qi = 0; store.set('persona', ans); ask(); });
    const cv = $('#radar'), c = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1); cv.width = 320 * dpr; cv.height = 320 * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const P = pal(cv), cx = 160, cy = 160, R = 110, keys = ['s', 'j', 'g', 'f'];
    tween(900, t => {
      c.clearRect(0, 0, 320, 320);
      for (let k = 1; k <= 4; k++) { c.strokeStyle = 'rgba(255,255,255,.1)'; c.beginPath(); keys.forEach((m, i) => { const a = -Math.PI / 2 + i * TAU / 4, rr = R * k / 4; i ? c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : c.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }); c.closePath(); c.stroke(); }
      c.fillStyle = P.a + '44'; c.strokeStyle = P.a; c.lineWidth = 2; c.beginPath();
      keys.forEach((m, i) => { const a = -Math.PI / 2 + i * TAU / 4, rr = R * (.12 + .88 * sc[m] / 8) * ease(t); const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr; i ? c.lineTo(x, y) : c.moveTo(x, y); });
      c.closePath(); c.fill(); c.stroke();
      keys.forEach((m, i) => { const a = -Math.PI / 2 + i * TAU / 4; const x = cx + Math.cos(a) * (R + 24), y = cy + Math.sin(a) * (R + 24) + 4; c.font = fnt(700, 13); c.textAlign = 'center'; c.fillStyle = MEN[m].col; c.fillText(MEN[m].short + ' ' + sc[m], x, y); });
    });
    rd.innerHTML = `You scored closest to <b>${MEN[top].name}</b> (${sc[top]} of 8) and furthest from <b>${MEN[low].name}</b> (${sc[low]} of 8). Most readers are a blend; the far corner is your homework.`;
  }
  function ask() {
    if (qi >= Q.length) { result(); return; }
    const [q, opts] = Q[qi]; const r = seeded(qi * 13 + 5); const sh = opts.map(o => [r(), o]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    el.innerHTML = `<p class="pq"><small>Question ${qi + 1} of ${Q.length}</small>${esc(q)}</p><div class="pa">${sh.map(o => `<button type="button" data-k="${o[0]}">${esc(o[1])}</button>`).join('')}</div>`;
    $$('button', el).forEach(b => b.addEventListener('click', () => { ans.push(b.dataset.k); qi++; store.set('persona', ans); ask(); }));
    rd.textContent = qi ? `${qi} answered, ${Q.length - qi} to go.` : 'Answer all eight to see your shape.';
  }
  ask();
})();

/* ════ FIG 2: the two ledgers ════ */
(() => {
  const o = mk('quadcv', { mh: 380 }), rd = $('#quad-read'); if (!o.cv) return;
  let you = store.get('quad', { x: .42, y: .66 }), drag = false;
  const ref = [['s', .84, .8], ['j', .74, .86], ['f', .9, .62], ['g', .68, .94]];
  const Q = { tl: ['People-pleaser', 'Lots of care, little life of your own. Kind, but often from fear of disappointing people, and it leaks into resentment. The fix is not caring less; it is building your own side.'], tr: ['Green forest', 'A full life and real care. This is where all four men live. Keep both ledgers growing, and watch that one doesn\'t quietly eat the other.'], bl: ['Drifter', 'Neither ledger is getting much. Usually a sign of exhaustion or a rough season, not character. Start with the smallest habit on either axis.'], br: ['Hustler', 'A strong life, thin care. Success that leaves people behind. One hour a week of deliberate care (a call, a favour, full attention) moves you up fast.'] };
  o.draw = () => {
    const { c, W, H, sm } = o, P = o.P = pal(o.cv); c.clearRect(0, 0, W, H);
    const X0 = sm ? 34 : 54, X1 = W - 16, Y0 = H - (sm ? 40 : 46), Y1 = 16, sx = v => X0 + v * (X1 - X0), sy = v => Y0 - v * (Y0 - Y1);
    // quadrant fills
    [['bl', 0, 0], ['br', .5, 0], ['tl', 0, .5], ['tr', .5, .5]].forEach(([k, x, y]) => { c.fillStyle = k === 'tr' ? 'rgba(155,225,93,.1)' : 'rgba(255,255,255,.025)'; c.fillRect(sx(x), sy(y + .5), sx(x + .5) - sx(x), sy(y) - sy(y + .5)); c.font = fnt(800, sm ? 13 : 16, F.disp); c.fillStyle = k === 'tr' ? P.a : P.mute; c.textAlign = x ? 'right' : 'left'; c.fillText(Q[k][0], x ? sx(1) - 12 : sx(0) + 12, y ? sy(1) + 24 : sy(0) - 12); });
    c.strokeStyle = P.grid2; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(sx(.5), Y0); c.lineTo(sx(.5), Y1); c.moveTo(X0, sy(.5)); c.lineTo(X1, sy(.5)); c.stroke(); c.setLineDash([]);
    c.strokeStyle = P.grid2; c.beginPath(); c.moveTo(X0, Y1); c.lineTo(X0, Y0); c.lineTo(X1, Y0); c.stroke();
    c.font = fnt(600, 12); c.fillStyle = P.mute; c.textAlign = 'center'; c.fillText(sm ? 'Your own life →' : 'Investment in your own life (work, skill, health, money, interests) →', (X0 + X1) / 2, H - 12);
    c.save(); c.translate(sm ? 14 : 20, (Y0 + Y1) / 2); c.rotate(-Math.PI / 2); c.fillText(sm ? 'Care for others →' : 'Real care for others (time, attention, follow-through) →', 0, 0); c.restore();
    ref.forEach(([k, x, y]) => { c.fillStyle = MEN[k].col; c.beginPath(); c.arc(sx(x), sy(y), 6, 0, TAU); c.fill(); c.font = fnt(600, 11.5); c.fillStyle = MEN[k].col; c.textAlign = x > .85 ? 'right' : 'left'; c.fillText(MEN[k].short, sx(x) + (x > .85 ? -10 : 10), sy(y) + 4); });
    const yx = sx(you.x), yy = sy(you.y); c.fillStyle = '#fff'; c.beginPath(); c.arc(yx, yy, 11, 0, TAU); c.fill(); c.strokeStyle = P.a; c.lineWidth = 4; c.stroke(); c.lineWidth = 1;
    label(c, 'You (drag me)', clamp(yx, X0 + 60, X1 - 60), yy - 20, '#fff', 'center');
    const k = (you.y >= .5 ? 't' : 'b') + (you.x >= .5 ? 'r' : 'l');
    const gap = k === 'tr' ? '' : you.x < .5 && you.y < .5 ? ' Your nearest step: whichever axis is lower.' : you.x < you.y ? ` Your lower ledger is <b>your own life</b> (${Math.round(you.x * 100)}).` : ` Your lower ledger is <b>care</b> (${Math.round(you.y * 100)}).`;
    rd.innerHTML = `<b>${Q[k][0]}.</b> ${Q[k][1]}${gap}`;
    o._m = { X0, X1, Y0, Y1 };
  };
  function pt(e) { const r = o.cv.getBoundingClientRect(), m = o._m; you.x = clamp((e.clientX - r.left - m.X0) / (m.X1 - m.X0), 0, 1); you.y = clamp((m.Y0 - (e.clientY - r.top)) / (m.Y0 - m.Y1), 0, 1); store.set('quad', you); o.draw(); }
  o.cv.style.touchAction = 'none';
  o.cv.addEventListener('pointerdown', e => { drag = true; o.cv.setPointerCapture(e.pointerId); pt(e); });
  o.cv.addEventListener('pointermove', e => drag && pt(e));
  o.cv.addEventListener('pointerup', () => drag = false);
  o.draw();
})();

/* ════ sorter helper (figs 3 and 5) ════ */
function sorter(id, readId, items, opts, sumFn) {
  const el = $('#' + id), rd = $('#' + readId); if (!el) return;
  let right = 0, done = 0;
  el.innerHTML = items.map((it, i) => `<div class="s-item" data-i="${i}"><p class="q">${esc(it[0])}</p><div class="row">${opts.map(o => `<button type="button" class="btn" data-v="${o[0]}">${o[1]}</button>`).join('')}</div><p class="ans"><span class="verdict"></span>${it[2]}</p></div>`).join('');
  $$('.s-item', el).forEach(box => $$('button', box).forEach(b => b.addEventListener('click', () => {
    if (box.classList.contains('done')) return; const it = items[+box.dataset.i], ok = b.dataset.v === it[1];
    box.classList.add('done', ok ? 'ok' : 'bad'); b.classList.add('on'); done++; if (ok) right++;
    $('.verdict', box).textContent = (ok ? 'Yes · ' : 'Not quite · ') + opts.find(o => o[0] === it[1])[1] + '. ';
    rd.innerHTML = sumFn(right, done, items.length);
  })));
  rd.innerHTML = sumFn(0, 0, items.length);
}

/* ════ FIG 3: sort the flags ════ */
sorter('flags', 'flags-read', [
  ['He remembers small things you mentioned weeks ago, and acts on them.', 'g', 'Green. Attention is the raw material of care. It\'s the Sang Yan move: never announced, always noticed.'],
  ['He checks your phone "because he cares about you".', 'r', 'Red. Care doesn\'t need surveillance. Jealousy dressed as love is still control.'],
  ['He agrees with everything you say and has no plans of his own on weekends.', 'b', 'Beige. Not harmful, but there\'s nobody there to love. All four men have opinions and full lives.'],
  ['He\'s charming to you and rude to the waiter.', 'r', 'Red. How a man treats people who can\'t help him is how he\'ll treat you once you can\'t either.'],
  ['"I\'m too upset to talk well right now. Can we talk tomorrow at 7?" And then he does.', 'g', 'Green. Pausing a fight is healthy; the green part is that he names a time and keeps it.'],
  ['Huge public gestures, flowers at the office, but hard to reach on an ordinary Tuesday.', 'r', 'Red-ish. Performance over presence. Gwan-sik\'s love was the ordinary Tuesday.'],
  ['He disappears into a hobby for a few hours every Sunday.', 'g', 'Green. A man with his own interests brings energy back to the relationship. Fu Shize and his drones.'],
  ['He apologises for everything, even things that weren\'t his fault.', 'b', 'Beige. Looks gentle, but it\'s usually anxiety. Real apologies are specific and rare enough to mean something.'],
  ['He mocks your insecurities in front of friends, then says "chill, it\'s just banter".', 'r', 'Red. Teasing wounds is cruelty with a laugh track. Sang Yan teases pride, never pain.'],
  ['He keeps his word on boring things: the bill, the callback, the time.', 'g', 'Green, and the most underrated one. Trust is built from exactly this.']
], [['g', 'Green'], ['b', 'Beige'], ['r', 'Red']], (r, d, n) => d ? `<b>${r} of ${d}</b> called right so far${d === n ? '. The traps are the "romantic" red flags (jealousy, grand gestures) and the "nice" beige ones (no opinions, over-apologising).' : '.'}` : 'Call each one, then read the reason.');

/* ════ FIG 4: melt the frost ════ */
(() => {
  const box = $('#frostbox'), cv = $('#frostcv'), rd = $('#frost-read'); if (!cv) return; const c = cv.getContext('2d'); let W = 0, H = 0, dpr = 1, melted = 0, down = false, last = null;
  function frost() {
    dpr = Math.min(2, devicePixelRatio || 1); W = box.clientWidth; H = box.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.globalCompositeOperation = 'source-over';
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#dfeefa'); g.addColorStop(1, '#c4dbee'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const r = seeded(77);
    for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(255,255,255,${r() * .5})`; c.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1;
    for (let k = 0; k < 26; k++) { let x = r() * W, y = r() * H, a = r() * TAU; const len = 30 + r() * 90; for (let s = 0; s < 4; s++) { const nx = x + Math.cos(a) * len / 4, ny = y + Math.sin(a) * len / 4; c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke(); for (const side of [-1, 1]) { c.beginPath(); c.moveTo(nx, ny); c.lineTo(nx + Math.cos(a + side * .7) * len / 6, ny + Math.sin(a + side * .7) * len / 6); c.stroke(); } x = nx; y = ny; a += (r() - .5) * .5; } }
    c.font = fnt(800, W < 500 ? 20 : 28, F.disp); c.fillStyle = 'rgba(40,70,100,.55)'; c.textAlign = 'center'; c.fillText('rub to melt', W / 2, H / 2); c.font = fnt(500, 13); c.fillText('what he says is the frost · what he does is underneath', W / 2, H / 2 + 26);
    melted = 0; upd();
  }
  function rub(x, y) { c.globalCompositeOperation = 'destination-out'; const rr = W < 500 ? 34 : 46; const g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); }
  let tu = 0;
  function upd() { const now = performance.now(); if (now - tu < 250) return; tu = now; const d = c.getImageData(0, 0, cv.width, cv.height).data; let clear = 0, tot = 0; for (let i = 3; i < d.length; i += 4 * 97) { tot++; if (d[i] < 60) clear++; } melted = clear / tot; const p = Math.round(melted * 100);
    rd.innerHTML = p < 8 ? 'The glass is fully frosted. Start rubbing.' : p < 45 ? `<b>${p}% melted.</b> Notice the pattern: every cool line hides something he actually did.` : p < 80 ? `<b>${p}% melted.</b> The words are dismissive; the actions are devoted. People learn to trust the second column.` : `<b>${p}% melted.</b> That's the Sang Yan deal: you can be dry with your words only if your actions are this warm, every time. Without the bottom row, it's just frost.`; }
  function pos(e) { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  cv.addEventListener('pointerdown', e => { down = true; cv.setPointerCapture(e.pointerId); last = pos(e); rub(...last); upd(); });
  cv.addEventListener('pointermove', e => { if (!down && e.pointerType !== 'mouse') return; const p = pos(e); if (e.pointerType === 'mouse' && !down) { rub(...p); upd(); last = p; return; } if (last) { const dx = p[0] - last[0], dy = p[1] - last[1], st = Math.ceil(Math.hypot(dx, dy) / 10); for (let i = 1; i <= st; i++) rub(last[0] + dx * i / st, last[1] + dy * i / st); } last = p; upd(); });
  addEventListener('pointerup', () => { down = false; last = null; });
  frost(); new ResizeObserver(() => { if (Math.abs(box.clientWidth - W) > 4) frost(); }).observe(box);
})();

/* ════ FIG 5: warm tease or jab? ════ */
sorter('tease', 'tease-read', [
  ['"Your playlist is one sad song on loop. Honestly, I respect the commitment."', 't', 'Warm tease. It pokes at taste, it\'s affectionate, and they\'d happily retell it.'],
  ['To a friend who just got dumped: "No wonder you\'re single, bro."', 'j', 'Jab. Right topic, worst possible timing. When someone\'s hurting, the comedian leaves.'],
  ['"You got lost again? Google Maps should charge you double."', 't', 'Warm tease. Small, harmless, shared joke.'],
  ['"At least your brother got the brains in the family."', 'j', 'Jab. Comparing someone to a sibling hits a real wound in a lot of Indian homes.'],
  ['To your sister, dressed up for once: "Who are you and what have you done with my sister?"', 't', 'Warm tease, Sang Yan style. It\'s really a compliment wearing a disguise.'],
  ['At dinner: "Careful, you\'ll finish the whole biryani yourself, like always."', 'j', 'Jab. Food and body comments land on insecurities far more often than people realise.'],
  ['"You\'re the only person alive who can burn Maggi."', 't', 'Warm tease. Low stakes, about a skill, funny to both of you.'],
  ['After they look hurt: "Relax, it was a joke. Why are you so sensitive?"', 'j', 'Jab, twice over: it blames them for being hurt. The right move is "sorry, that one missed", and move on.']
], [['t', 'Warm tease'], ['j', 'Jab']], (r, d, n) => d ? `<b>${r} of ${d}</b> right${d === n ? '. The rule behind every answer: tease pride and quirks, never pain, bodies, family or timing.' : '.'}` : 'Decide each one.');

/* ════ FIG 6: the late-night text ════ */
(() => {
  const chat = $('#chat'), ch = $('#chat-choices'), nEl = $('#chat-n'), m = $('#chat-m'), tip = $('#chat-tip'), rd = $('#chat-read'); if (!chat) return;
  const T = [
    [['you up?', 'can\'t sleep again. everything feels like too much lately'], [['Yeah I\'m up. Want to talk, or want company while you don\'t?', 18, 'Asking what she needs, instead of guessing, is the single best opening.'], ['Just sleep yaar, you\'ll feel better in the morning 😅', -15, 'Brushes her off. She reached out at 1:40 for a reason.'], ['Same!! I have a monster deadline, this week is insane', -10, 'Makes it about you. Empathy first; your week can wait.']]],
    [['idk. work is a mess and my parents keep fighting and i feel stupid for being this upset'], [['You\'re not stupid. That\'s a lot at once. Which part is loudest tonight?', 18, 'Validates, then helps her focus. No fixing yet.'], ['Have you tried meditation? Or journaling? Also you should talk to your manager about…', -8, 'Solutions too early feel like "please stop feeling this".'], ['Lol mine fight too, it\'s normal', -6, 'Minimising, even kindly meant, tells her not to bring it up.']]],
    [['the parents thing i guess. i keep thinking it\'s my fault somehow'], [['It isn\'t your job to fix their marriage. Want me to call? I can talk, or just stay on the line.', 16, 'Corrects the guilt gently and offers presence, her choice how.'], ['Honestly it might be a bit your fault if you keep taking sides', -25, 'Even if there\'s truth in it, 2 a.m. is not the time. This ends the conversation.'], ['Hmm', -8, 'Silence-by-text reads as boredom.']]],
    [['…can you just stay on call for a bit? you don\'t have to say anything'], [['Of course. Calling now. And I\'ll check on you tomorrow evening.', 16, 'Presence now, follow-up later. The follow-up is what she\'ll remember.'], ['Ok but only 10 min, early meeting 😬', -6, 'Honest boundaries are fine, but lead with yes; mention the meeting later if needed.'], ['You\'ll be fine, you\'re strong 💪 gn', -12, 'Sounds supportive, actually closes the door.']]]
  ];
  let step = 0, score = 50;
  function bub(t, who) { const d = document.createElement('div'); d.className = 'bub ' + who; d.textContent = t; chat.appendChild(d); chat.scrollTop = chat.scrollHeight; }
  function meter() { nEl.textContent = score; m.style.width = clamp(score, 0, 100) + '%'; }
  function show() {
    ch.innerHTML = '';
    if (step >= T.length) {
      bub(score >= 100 ? 'She stays on the call for forty minutes and falls asleep. The next evening, you check in. That\'s it. That\'s the whole skill.' : score >= 70 ? 'She feels heard, mostly. You were there; that matters more than the perfect words.' : 'She says "nvm, gn". Not a disaster, but she probably won\'t message you first next time.', 'note');
      rd.innerHTML = `Final safety: <b>${score}</b>. The pattern that scores well: ask what she needs → validate → offer presence → follow up. Notice what didn\'t help: fixing, comparing, minimising, making it about you.`;
      return;
    }
    T[step][0].forEach((t, i) => setTimeout(() => bub(t, 'them'), RM ? 0 : i * 450));
    setTimeout(() => {
      const r = seeded(step * 7 + 3); const opts = T[step][1].map(o => [r(), o]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
      opts.forEach(o => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o[0]; b.addEventListener('click', () => { bub(o[0], 'me'); score = clamp(score + o[1], 0, 120); meter(); tip.textContent = (o[1] > 0 ? '↑ ' : '↓ ') + o[2]; step++; show(); }); ch.appendChild(b); });
    }, RM ? 0 : T[step][0].length * 450);
  }
  function start() { chat.innerHTML = ''; step = 0; score = 50; meter(); tip.textContent = ''; rd.textContent = 'Read her message and choose.'; show(); }
  $('#chat-again').addEventListener('click', start);
  once(chat, start, .2);
})();

/* ════ FIG 7: 168 hours ════ */
(() => {
  const grid = $('#week-grid'), ctr = $('#week-ctrls'), rd = $('#week-read'); if (!grid) return;
  const P = pal(grid);
  const CAT = [['sleep', 'Sleep (hrs/night)', 4, 10, .5, 7, '#6f7fd8', 7], ['work', 'Work, study + commute (hrs/week)', 0, 90, 1, 52, '#ff8a7a', 1], ['upkeep', 'Chores, meals, getting ready', 5, 35, 1, 16, '#b39aa6', 1], ['craft', 'Craft / side project', 0, 25, 1, 3, '#ffd36b', 1], ['body', 'Body: exercise, sport, walks', 0, 15, 1, 2, '#b9e58b', 1], ['people', 'People: family, friends, partner', 0, 30, 1, 7, '#6fd0ee', 1]];
  const PRE = { you: store.get('week', null), jx: { sleep: 6, work: 62, upkeep: 14, craft: 6, body: 3, people: 6 }, v: { sleep: 6.5, work: 64, upkeep: 13, craft: 1, body: 1, people: 4 } };
  let val = PRE.you || Object.fromEntries(CAT.map(k => [k[0], k[5]])), mode = 'you';
  for (let i = 0; i < 168; i++) grid.appendChild(document.createElement('i'));
  ctr.innerHTML = CAT.map(([k, l, a, b, s]) => `<div class="ctrl"><label for="w-${k}">${l}</label><input type="range" id="w-${k}" min="${a}" max="${b}" step="${s}"><output id="wo-${k}"></output></div>`).join('');
  function sync() { CAT.forEach(([k]) => { $('#w-' + k).value = val[k]; }); draw(); }
  function draw() {
    const hrs = CAT.map(([k, , , , , , col, mul]) => [k, val[k] * mul, col]); let used = hrs.reduce((s, h) => s + h[1], 0);
    CAT.forEach(([k, , , , , , , mul]) => $('#wo-' + k).textContent = mul > 1 ? `${val[k]}h · ${Math.round(val[k] * mul)}/wk` : `${val[k]}h`);
    const cells = $$('i', grid); let ci = 0;
    hrs.forEach(([k, h, col]) => { for (let i = 0; i < Math.round(h) && ci < 168; i++) cells[ci++].style.background = col; });
    const left = 168 - Math.round(used); for (; ci < 168; ci++) cells[ci].style.background = 'rgba(255,255,255,.07)';
    const warn = [];
    if (val.sleep < 7) warn.push('sleep is under 7 hours a night, which most adults need; tired men are short-tempered men');
    if (val.people < 5) warn.push('fewer than 5 hours for people is where "I\'ll call them this weekend" lives');
    if (val.body < 2) warn.push('almost no movement: the body keeps the score of a heavy year');
    if (val.craft < 2) warn.push('under 2 hours of craft means your own ambitions are on hold');
    rd.innerHTML = left < 0 ? `That's <b>${-left} hours more than a week has</b>. Something is quietly being stolen, usually sleep or people. ${mode === 'jx' ? 'This is roughly Duan Jiaxu\'s problem in his student years.' : ''}` : `<b>${left} hours</b> unassigned (rest, scrolling, the unexpected). ${warn.length ? 'Watch out: ' + warn.join('; ') + '.' : 'This is a week a green forest can grow in: rest, people, body and craft all have room.'}${mode === 'jx' ? ' An illustrative week for a student working to pay hospital bills; notice what gets squeezed.' : mode === 'v' ? ' Vihaan\'s week at the start of his 30 days: plenty of work, almost nothing else.' : ''}`;
  }
  CAT.forEach(([k]) => $('#w-' + k).addEventListener('input', e => { val[k] = +e.target.value; if (mode === 'you') store.set('week', val); draw(); }));
  segs('week-pre', v => { mode = v; val = v === 'you' ? (store.get('week', null) || Object.fromEntries(CAT.map(k => [k[0], k[5]]))) : { ...PRE[v] }; sync(); });
  sync();
})();

/* ════ FIG 8: the trust ledger ════ */
(() => {
  const o = mk('trustcv', { mh: 300 }), rg = $('#r-broke'), rd = $('#trust-read'); if (!rg) return;
  const SPOTS = [24, 41, 12, 52, 33, 7, 46, 18];
  function sim(nb) {
    const br = new Set(SPOTS.slice(0, nb)); let T = 30; const out = [T];
    for (let d = 1; d <= 60; d++) { if (br.has(d)) T = Math.max(0, T - 12); else T = T + 2.2 * (1 - T / 100); out.push(T); }
    return { out, br };
  }
  let anim = 1;
  o.draw = () => {
    const { c, W, H, sm } = o, P = o.P = pal(o.cv), nb = +rg.value; $('#o-broke').textContent = nb;
    c.clearRect(0, 0, W, H);
    const X0 = sm ? 36 : 50, X1 = W - 16, Y0 = H - 34, Y1 = 18, sx = d => X0 + d / 60 * (X1 - X0), sy = v => Y0 - v / 100 * (Y0 - Y1);
    c.font = fnt(500, 11, F.mono); c.textAlign = 'right'; c.textBaseline = 'middle';
    [0, 25, 50, 75, 100].forEach(v => { c.strokeStyle = v ? P.grid : P.grid2; c.beginPath(); c.moveTo(X0, sy(v)); c.lineTo(X1, sy(v)); c.stroke(); c.fillStyle = P.mute; c.fillText(v, X0 - 8, sy(v)); });
    c.textBaseline = 'alphabetic'; c.textAlign = 'center'; [0, 10, 20, 30, 40, 50, 60].forEach(d => { if (sm && d % 20) return; c.fillStyle = P.mute; c.fillText('day ' + d, clamp(sx(d), X0 + 20, X1 - 20), H - 12); });
    const base = sim(0).out, { out, br } = sim(nb), upto = Math.round(60 * anim);
    c.setLineDash([5, 5]); c.strokeStyle = P.mute; c.lineWidth = 1.5; c.beginPath(); base.forEach((v, d) => d ? c.lineTo(sx(d), sy(v)) : c.moveTo(sx(d), sy(v))); c.stroke(); c.setLineDash([]);
    c.strokeStyle = P.a; c.lineWidth = 3; c.beginPath(); out.slice(0, upto + 1).forEach((v, d) => d ? c.lineTo(sx(d), sy(v)) : c.moveTo(sx(d), sy(v))); c.stroke(); c.lineWidth = 1;
    br.forEach(d => { if (d > upto) return; c.fillStyle = '#ff6b6b'; c.beginPath(); c.arc(sx(d), sy(out[d]), 5, 0, TAU); c.fill(); });
    if (anim >= 1) { label(c, 'no promises broken: ' + Math.round(base[60]), sx(60), sy(base[60]) - 14, P.mute, 'right'); label(c, 'you: ' + Math.round(out[60]), sx(60), sy(out[60]) + (Math.abs(out[60] - base[60]) < 8 ? 18 : -14), P.a, 'right'); }
    // recovery after the first break
    let rec = '';
    if (nb) { const d0 = SPOTS.slice(0, nb).sort((a, b) => a - b)[0], before = out[d0 - 1]; let back = null; for (let d = d0; d <= 60; d++) if (out[d] >= before) { back = d - d0; break; } rec = back == null ? ` After the first broken promise on day ${d0}, trust <b>never got back</b> to where it was within the 60 days.` : ` After the first broken promise on day ${d0}, it took <b>${back} days</b> of kept promises just to get back to where you were.`; }
    rd.innerHTML = nb ? `Breaking <b>${nb}</b> small promise${nb > 1 ? 's' : ''} in 60 days leaves trust at <b>${Math.round(out[60])}</b> instead of <b>${Math.round(base[60])}</b>.${rec}` : `Keep every small promise and trust climbs from 30 to <b>${Math.round(base[60])}</b>: fast at first, slower near the top. Now try breaking one.`;
  };
  rg.addEventListener('input', () => { anim = 1; o.draw(); });
  once(o.cv, () => { anim = 0; tween(1800, t => { anim = t; o.draw(); }); });
  o.draw();
})();

window.GF = { $, $$, RM, esc, clamp, lerp, TAU, ease, seeded, store, pal, F, fnt, MEN, mk, loop, once, tween, label, segs, grove };
})();
