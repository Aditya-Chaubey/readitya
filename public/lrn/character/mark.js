/* lrn · No.18 · The Mark — interactions */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200); }

/* sparks at a screen point */
function sparks(x, y, n = 18, spread = 1) {
  if (RM) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i');
    s.className = 'spark';
    s.style.left = x + 'px'; s.style.top = y + 'px';
    document.body.appendChild(s);
    const a = Math.random() * Math.PI * 2, v = (40 + Math.random() * 110) * spread;
    const dx = Math.cos(a) * v, dy = Math.sin(a) * v - 40;
    s.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${dx}px,${dy + 90}px) scale(.2)`, opacity: 0 }
    ], { duration: 600 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => s.remove();
  }
}
function sparksAt(el, n, spread) { const r = el.getBoundingClientRect(); sparks(r.left + r.width / 2, r.top + r.height / 2, n, spread); }

/* ═════ COIN BUILDER (SVG, viewBox 400) ═════ */
let coinId = 0;
function laurel(r = 118, n = 11) {
  let g = '';
  for (const side of [-1, 1]) {
    const a0 = side < 0 ? 100 : 80, a1 = side < 0 ? 252 : -72;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = (a0 + (a1 - a0) * t) * Math.PI / 180;
      pts.push([200 + r * Math.cos(a), 200 + r * Math.sin(a), a]);
    }
    g += `<path d="M${pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L')}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`;
    pts.forEach(([x, y, a], i) => {
      if (i === 0) return;
      const tang = a * 180 / Math.PI + (side < 0 ? -90 : 90) + 180;
      const sz = 1 - i / (n * 2.2);
      for (const k of [-1, 1]) {
        const off = 9 * k;
        const lx = x + Math.cos(a) * off, ly = y + Math.sin(a) * off;
        g += `<ellipse cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" rx="${(15 * sz).toFixed(1)}" ry="${(6 * sz).toFixed(1)}" transform="rotate(${(tang + k * 32 * side).toFixed(1)} ${lx.toFixed(1)} ${ly.toFixed(1)})" fill="currentColor"/>`;
      }
      if (i % 3 === 1) g += `<circle cx="${(x + Math.cos(a) * 16).toFixed(1)}" cy="${(y + Math.sin(a) * 16).toFixed(1)}" r="3.4" fill="currentColor"/>`;
    });
  }
  return g;
}
function coinSVG({ legend = '', center = '', tone = 'bronze', beads = 80, legendSize = 21, legendHTML = null } = {}) {
  const u = 'c' + (++coinId);
  const T = tone === 'silver'
    ? ['#f4f1ea', '#c9c3b6', '#8f887a', '#5a544a', '#3b362f']
    : tone === 'dark'
      ? ['#8a6a44', '#5e4428', '#3f2c18', '#2a1c0e', '#1c120a']
      : ['#ffe7b0', '#e2a95a', '#b97a36', '#7c4c1d', '#4a2c10'];
  const relief = tone === 'silver' ? '#4a443b' : '#5a3712';
  return `<svg viewBox="0 0 400 400" xmlns="${NS}">
  <defs>
    <radialGradient id="${u}f" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="${T[0]}"/><stop offset=".45" stop-color="${T[1]}"/><stop offset=".85" stop-color="${T[2]}"/><stop offset="1" stop-color="${T[3]}"/></radialGradient>
    <linearGradient id="${u}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${T[0]}"/><stop offset=".5" stop-color="${T[2]}"/><stop offset="1" stop-color="${T[4]}"/></linearGradient>
    <filter id="${u}e" x="-10%" y="-10%" width="120%" height="120%">
      <feOffset in="SourceAlpha" dx="1.6" dy="2.2" result="o1"/><feFlood flood-color="#2a1606" flood-opacity=".75"/><feComposite in2="o1" operator="in" result="sh"/>
      <feOffset in="SourceAlpha" dx="-1.2" dy="-1.2" result="o2"/><feFlood flood-color="#fff4d2" flood-opacity=".7"/><feComposite in2="o2" operator="in" result="hi"/>
      <feMerge><feMergeNode in="sh"/><feMergeNode in="hi"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <path id="${u}p" d="M 38,200 A 162,162 0 1,1 362,200 A 162,162 0 1,1 38,200"/>
  </defs>
  <circle cx="200" cy="200" r="198" fill="url(#${u}r)"/>
  <circle cx="200" cy="200" r="186" fill="url(#${u}f)"/>
  <circle cx="200" cy="200" r="186" fill="none" stroke="${T[4]}" stroke-opacity=".5" stroke-width="2"/>
  <g filter="url(#${u}e)" color="${relief}" fill="${relief}">
    ${Array.from({ length: beads }, (_, i) => { const a = i / beads * Math.PI * 2; return `<circle cx="${(200 + 178 * Math.cos(a)).toFixed(1)}" cy="${(200 + 178 * Math.sin(a)).toFixed(1)}" r="2.6"/>`; }).join('')}
    <circle cx="200" cy="200" r="142" fill="none" stroke="${relief}" stroke-width="1.6" stroke-dasharray="2 4"/>
    <text font-family="Cinzel, serif" font-weight="700" font-size="${legendSize}" letter-spacing="2"><textPath href="#${u}p" textLength="1000" lengthAdjust="spacing">${legendHTML ?? esc(legend)}</textPath></text>
    ${center}
  </g>
</svg>`;
}

/* ═════ masthead, progress, purse ═════ */
const mast = $('#mast'), prog = $('#progress'), purse = $('#purse');
const chapters = $$('section[data-ch]');
chapters.forEach(s => {
  const a = document.createElement('a');
  a.href = '#' + s.id; a.textContent = s.dataset.num;
  a.innerHTML = `${esc(s.dataset.num)}<span>${esc(s.dataset.ch)}</span>`;
  a.setAttribute('aria-label', s.dataset.ch);
  purse.appendChild(a);
});
const purseLinks = $$('a', purse);
const struck = new Set();
let lastY = scrollY;
function onScroll() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
  prog.style.width = (y / h * 100).toFixed(2) + '%';
  const heroH = $('#hero').offsetHeight;
  mast.classList.toggle('solid', y > heroH * .7);
  mast.classList.toggle('hide', y > heroH && y > lastY + 4 && !document.body.classList.contains('invisible'));
  if (y < lastY - 4) mast.classList.remove('hide');
  lastY = y;
  purse.classList.toggle('show', y > heroH * .6);
  const mid = innerHeight * .45;
  let cur = -1;
  chapters.forEach((s, i) => {
    const r = s.getBoundingClientRect();
    if (r.top < mid) {
      if (!struck.has(i)) { struck.add(i); purseLinks[i].classList.add('struck', 'pop'); }
      if (r.bottom > mid) cur = i;
    }
  });
  purseLinks.forEach((a, i) => a.classList.toggle('cur', i === cur));
  const under = chapters.find(s => { const r = s.getBoundingClientRect(); return r.top <= 30 && r.bottom >= 30; });
  mast.classList.toggle('on-paper', !!(under && under.classList.contains('paper')) && mast.classList.contains('solid'));
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);

/* reveals */
const revealSel = '.prose > p, .prose > h3, .prose > .howto, .fig, .code-card, .photo-fig, .coins-fig, .stat-band > div, .mark-index a, .pull, .big-def';
$$(revealSel).forEach(el => { if (!el.closest('.hero')) el.classList.add('rv'); });
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target;
  el.classList.add('in');
  if (el.classList.contains('ch-head')) { el.classList.add('stamp'); setTimeout(() => sparksAt($('.ch-num', el), 22, 1.4), 260); }
  if (el.classList.contains('mark-head')) { el.classList.add('stamp'); setTimeout(() => sparksAt($('.mark-n', el), 14), 300); }
  if (el.dataset.count) countUp(el);
  io.unobserve(el);
}), { rootMargin: '0px 0px -12% 0px', threshold: .08 });
$$('.rv, .ch-head, .mark-head, .engraved, .testimony, [data-count]').forEach(el => io.observe(el));
// stagger siblings
$$('.codes, .mark-index, .stat-band').forEach(g => $$(':scope > *', g).forEach((c, i) => c.style.transitionDelay = (i * 0.08) + 's'));

function countUp(el) {
  const to = +el.dataset.count, suf = el.dataset.suffix || '';
  if (RM) { el.textContent = to + suf; return; }
  const t0 = performance.now(), d = 1400;
  (function f(t) { const k = clamp((t - t0) / d, 0, 1), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e) + suf; if (k < 1) requestAnimationFrame(f); })(t0);
}

/* ═════ HERO: embers + strike ═════ */
const hero = $('#hero'), cv = $('#embers'), cx = cv.getContext('2d');
let W = 0, H = 0, DPR = Math.min(devicePixelRatio || 1, 2);
const embers = [], bursts = [];
function sizeCv() { W = hero.offsetWidth; H = hero.offsetHeight; cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0); }
sizeCv(); addEventListener('resize', sizeCv);
function newEmber(init) {
  return { x: Math.random() * W, y: init ? Math.random() * H : H + 10, r: .6 + Math.random() * 2.2, vy: .3 + Math.random() * 1.1, vx: (Math.random() - .5) * .3, ph: Math.random() * 6.28, life: 1, hue: 18 + Math.random() * 28 };
}
for (let i = 0; i < 90; i++) embers.push(newEmber(true));
let heroVisible = true;
new IntersectionObserver(e => heroVisible = e[0].isIntersecting).observe(hero);
function emberLoop(t) {
  if (heroVisible) {
    cx.clearRect(0, 0, W, H);
    cx.globalCompositeOperation = 'lighter';
    for (const p of embers) {
      p.y -= p.vy; p.x += p.vx + Math.sin(t / 900 + p.ph) * .35;
      const fl = .55 + .45 * Math.sin(t / 160 + p.ph * 3);
      const a = clamp(p.y / H, 0, 1) * fl;
      cx.beginPath(); cx.arc(p.x, p.y, p.r * 3, 0, 6.28);
      cx.fillStyle = `hsla(${p.hue},100%,60%,${a * .12})`; cx.fill();
      cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.28);
      cx.fillStyle = `hsla(${p.hue + 12},100%,${70 + fl * 15}%,${a})`; cx.fill();
      if (p.y < -10) Object.assign(p, newEmber(false));
    }
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.vy += .32; b.vx *= .985; b.x += b.vx; b.y += b.vy; b.life -= .016;
      if (b.life <= 0) { bursts.splice(i, 1); continue; }
      cx.strokeStyle = `hsla(${b.hue},100%,${65 + b.life * 25}%,${b.life})`;
      cx.lineWidth = b.w; cx.beginPath(); cx.moveTo(b.x, b.y); cx.lineTo(b.x - b.vx * 2.2, b.y - b.vy * 2.2); cx.stroke();
    }
    cx.globalCompositeOperation = 'source-over';
  }
  requestAnimationFrame(emberLoop);
}
requestAnimationFrame(emberLoop);

const coinEl = $('#hero-coin'), coinInner = $('#coin-inner'), die = $('#die'), flash = $('#flash');
const heroCenter = `<text x="200" y="252" text-anchor="middle" font-family="Playfair Display, serif" font-weight="900" font-size="168">Χ</text>${laurel(118, 11)}<text x="200" y="298" text-anchor="middle" font-family="Cinzel, serif" font-weight="700" font-size="13" letter-spacing="5">MMXXVI</text>`;
const blankCoin = coinSVG({ legend: '', center: '', beads: 0 });
const stampedCoin = coinSVG({ legend: 'ΧΑΡΑΚΤΗΡ  ✦  THE MARK OF A MAN  ✦  ', center: heroCenter });
coinInner.innerHTML = blankCoin;

function impact() {
  coinInner.innerHTML = stampedCoin;
  coinEl.classList.add('landed');
  coinEl.classList.remove('struck'); void coinEl.offsetWidth; coinEl.classList.add('struck');
  flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go');
  const hr = hero.getBoundingClientRect(), cr = coinEl.getBoundingClientRect();
  const x = cr.left - hr.left + cr.width / 2, y = cr.top - hr.top + cr.height * .12;
  for (let i = 0; i < (RM ? 0 : 70); i++) {
    const a = -Math.PI * (0.05 + Math.random() * .9), v = 4 + Math.random() * 9;
    bursts.push({ x: x + (Math.random() - .5) * cr.width * .5, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .8 + Math.random() * .5, hue: 25 + Math.random() * 25, w: 1 + Math.random() * 1.6 });
  }
  if (!RM) hero.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-4px,5px)' }, { transform: 'translate(3px,-3px)' }, { transform: 'translate(0,0)' }], { duration: 260 });
}
let striking = false;
function strike(first) {
  if (striking) return; striking = true;
  if (RM) { impact(); striking = false; die.classList.add('rest'); return; }
  die.classList.remove('rest');
  die.style.animation = 'none'; void die.offsetWidth;
  die.style.animation = '';
  die.animate(first
    ? [{ transform: 'translateY(-220%)' }, { transform: 'translateY(-14%)', offset: .5, easing: 'cubic-bezier(.6,0,.9,.4)' }, { transform: 'translateY(-20%)', offset: .58 }, { transform: 'translateY(-55%)' }]
    : [{ transform: 'translateY(-55%)' }, { transform: 'translateY(-75%)', offset: .38, easing: 'cubic-bezier(.6,0,.9,.4)' }, { transform: 'translateY(-14%)', offset: .52 }, { transform: 'translateY(-20%)', offset: .58 }, { transform: 'translateY(-55%)' }],
    { duration: first ? 1300 : 1100, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' });
  setTimeout(impact, first ? 650 : 572);
  setTimeout(() => { striking = false; }, first ? 1300 : 1100);
}
die.style.transform = 'translateY(-220%)';
setTimeout(() => strike(true), 700);
die.addEventListener('click', () => strike(false));
coinEl.addEventListener('click', () => strike(false));
if (matchMedia('(pointer:fine)').matches && !RM) {
  hero.addEventListener('pointermove', e => {
    const r = coinEl.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / innerWidth, dy = (e.clientY - (r.top + r.height / 2)) / innerHeight;
    coinEl.style.transform = `rotateY(${dx * 30}deg) rotateX(${-dy * 30}deg)`;
  });
  hero.addEventListener('pointerleave', () => coinEl.style.transform = '');
}

/* ═════ FIG 1 · sorter ═════ */
(() => {
  const items = [
    ['He lights up a party the moment he walks in.', 'charisma', 'That\'s shine. Lovely to be around, and tells you nothing about what he\'ll do when it costs him.'],
    ['He returned the extra ₹2,000 the bank credited to him by mistake.', 'character', 'Metal. Nobody would have noticed. He would have.'],
    ['He\'s naturally quiet and thinks before he speaks.', 'personality', 'Shape. Temperament, not virtue. Quiet men can be brave or cowardly, just like loud ones.'],
    ['Everyone at work says he\'s a great guy.', 'reputation', 'Price. It might be accurate. Reputations are also built by men who are very good at being seen.'],
    ['He told his best friend a hard truth about his drinking.', 'character', 'Metal. Risked the friendship to protect the friend.'],
    ['He tells stories so well that the whole table goes silent.', 'charisma', 'Shine. A real gift, and not the same thing as trustworthiness.'],
    ['He visited his old teacher in hospital every week for a year.', 'character', 'Metal. Loyalty with nothing to gain and nobody keeping score.'],
    ['He\'s intense, competitive and hates losing.', 'personality', 'Shape. That drive can be pointed at good or bad ends. Character decides which.'],
    ['He has 40,000 followers who think he\'s an inspiration.', 'reputation', 'Price, quoted by strangers. Some of them may be right.'],
    ['He admitted the failed launch was his call, in front of the whole team.', 'character', 'Metal. He took the blame that he could easily have spread around.']
  ];
  let i = 0, pts = 0, busy = false;
  const card = $('#sort-card'), fb = $('#sort-fb'), pr = $('#sort-prog'), sc = $('#sort-pts');
  const bins = $$('#fig-sort .sort-bins button');
  function show() {
    if (i >= items.length) {
      card.innerHTML = `<div class="sc">${pts} of 10. ${pts >= 8 ? 'You can tell the metal from the shine.' : 'The shine fools most of us. That\'s the point.'}</div>`;
      fb.innerHTML = 'Four of the ten were character. Every one involved a cost. <button type="button" class="seg" id="sort-again" style="margin-left:8px">Again</button>';
      $('#sort-again').onclick = () => { i = 0; pts = 0; show(); fb.textContent = ''; };
      pr.textContent = 'done'; return;
    }
    card.innerHTML = `<div class="sc">“${esc(items[i][0])}”</div>`;
    pr.textContent = `${i + 1} / ${items.length}`; sc.textContent = pts ? `${pts} right` : '';
  }
  bins.forEach(b => b.addEventListener('click', () => {
    if (busy || i >= items.length) return;
    const [, ans, why] = items[i];
    const ok = b.dataset.bin === ans; busy = true;
    if (ok) { pts++; b.classList.add('right'); sparksAt(b, 10); } else { b.classList.add('wrong'); bins.find(x => x.dataset.bin === ans).classList.add('right'); }
    fb.innerHTML = `<b style="color:${ok ? 'var(--patina2)' : 'var(--ember2)'}">${ok ? 'Yes.' : 'Not quite.'}</b> ${esc(why)}`;
    const c = $('.sc', card); c && c.classList.add('out-l');
    setTimeout(() => { bins.forEach(x => x.classList.remove('right', 'wrong')); i++; busy = false; show(); }, 1700);
  }));
  show();
})();

/* ═════ FIG 2 · pairs ═════ */
(() => {
  const P = [['Is he funny?', 'Is he honest?'], ['Is he fair?', 'Is he outgoing?'], ['Is he easygoing?', 'Is he trustworthy?'], ['Does he keep his word?', 'Is he warm and friendly?']];
  const box = $('#pairs'), fb = $('#pairs-fb'); const picks = [];
  P.forEach((p, i) => {
    const row = document.createElement('div'); row.className = 'pair';
    const moralIdx = /honest|fair|trust|word/i.test(p[0]) ? 0 : 1;
    row.innerHTML = `<button type="button" class="${moralIdx === 0 ? 'moral' : ''}">${p[0]}</button><i>or</i><button type="button" class="${moralIdx === 1 ? 'moral' : ''}">${p[1]}</button>`;
    $$('button', row).forEach((b, j) => b.addEventListener('click', () => {
      $$('button', row).forEach(x => x.classList.remove('on')); b.classList.add('on');
      picks[i] = j === moralIdx; check();
    }));
    box.appendChild(row);
  });
  function check() {
    const n = picks.filter(v => v !== undefined).length;
    if (n < P.length) { fb.textContent = `${n} of ${P.length} chosen…`; return; }
    const m = picks.filter(Boolean).length;
    box.classList.add('done');
    fb.innerHTML = `You chose the moral trait <b>${m} of 4</b> times. ${m >= 3 ? 'So would most people.' : 'Interesting. Most people lean the other way.'} In Goodwin, Piazza and Rozin's studies, information about honesty, fairness and trustworthiness (marked ⚖) mattered more to people's overall impression than sociability did. We'll forgive a man for being dull long before we forgive him for being false.`;
  }
})();

/* ═════ FIG 3 · prestige / dominance room ═════ */
(() => {
  const c = $('#room'), x = c.getContext('2d');
  const cap = $('#room-cap');
  let mode = 'prestige', vis = false;
  const N = 28, people = [];
  for (let i = 0; i < N; i++) people.push({ x: 450 + (Math.random() - .5) * 700, y: 210 + (Math.random() - .5) * 340, a: Math.random() * 6.28, r: 0, ph: Math.random() * 6.28, copy: 0 });
  const hub = { x: 450, y: 210, pulse: 0 };
  const caps = { prestige: 'People drift toward him, linger and copy what he does. Nobody has to.', dominance: 'People comply and keep their distance. They watch him, but only to stay out of his way.' };
  $$('#fig-room .seg').forEach(b => b.addEventListener('click', () => {
    $$('#fig-room .seg').forEach(s => s.classList.toggle('on', s === b)); mode = b.dataset.mode;
    cap.style.opacity = 0; setTimeout(() => { cap.textContent = caps[mode]; cap.style.opacity = 1; }, 250);
  }));
  new IntersectionObserver(e => vis = e[0].isIntersecting).observe(c);
  let t = 0;
  function loop() {
    if (vis) {
      t += 1;
      hub.x = 450 + Math.sin(t / 240) * 150; hub.y = 210 + Math.sin(t / 170) * 50;
      if (t % 150 === 0) { hub.pulse = 1; people.forEach(p => p.copy = 18 + Math.random() * 40); }
      hub.pulse *= .95;
      x.clearRect(0, 0, 900, 420);
      const P = mode === 'prestige';
      // aura
      const g = x.createRadialGradient(hub.x, hub.y, 0, hub.x, hub.y, P ? 190 : 150);
      g.addColorStop(0, P ? 'rgba(236,192,110,.28)' : 'rgba(185,65,43,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g; x.beginPath(); x.arc(hub.x, hub.y, 200, 0, 6.28); x.fill();
      people.forEach((p, i) => {
        p.a += P ? .0025 : .004;
        const want = P ? 70 + (i % 4) * 26 + Math.sin(t / 60 + p.ph) * 6 : 250 + (i % 3) * 45;
        let tx = hub.x + Math.cos(p.a + i) * want, ty = hub.y + Math.sin(p.a + i) * want * .62;
        tx = clamp(tx, 20, 880); ty = clamp(ty, 20, 400);
        const k = P ? .018 : .05;
        p.x += (tx - p.x) * k; p.y += (ty - p.y) * k;
        const dx = hub.x - p.x, dy = hub.y - p.y, ang = Math.atan2(dy, dx) + (P ? 0 : Math.PI);
        if (P) { x.strokeStyle = 'rgba(236,192,110,.08)'; x.lineWidth = 1; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(hub.x, hub.y); x.stroke(); }
        if (p.copy > 0) { p.copy--; }
        const lit = P && p.copy > 0 && p.copy < 14;
        x.fillStyle = lit ? '#f7dc9f' : (P ? '#cdbb98' : '#8a7c6a');
        x.beginPath(); x.arc(p.x, p.y, 8, 0, 6.28); x.fill();
        if (lit) { x.strokeStyle = 'rgba(247,220,159,.5)'; x.beginPath(); x.arc(p.x, p.y, 13, 0, 6.28); x.stroke(); }
        x.strokeStyle = P ? '#f7dc9f' : '#5d5246'; x.lineWidth = 2.2;
        x.beginPath(); x.moveTo(p.x + Math.cos(ang) * 8, p.y + Math.sin(ang) * 8); x.lineTo(p.x + Math.cos(ang) * 14, p.y + Math.sin(ang) * 14); x.stroke();
      });
      // hub
      const R = 17 + hub.pulse * 6;
      if (!P) { x.strokeStyle = 'rgba(255,106,43,.6)'; x.lineWidth = 2; x.beginPath(); for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28 + t / 80, r1 = k % 2 ? 26 : 36; x.lineTo(hub.x + Math.cos(a) * r1, hub.y + Math.sin(a) * r1); } x.closePath(); x.stroke(); }
      const hg = x.createRadialGradient(hub.x - 5, hub.y - 6, 2, hub.x, hub.y, R);
      hg.addColorStop(0, P ? '#fff1c8' : '#ffb39a'); hg.addColorStop(1, P ? '#c48a48' : '#b9412b');
      x.fillStyle = hg; x.beginPath(); x.arc(hub.x, hub.y, R, 0, 6.28); x.fill();
      if (hub.pulse > .1 && P) { x.strokeStyle = `rgba(247,220,159,${hub.pulse})`; x.lineWidth = 2; x.beginPath(); x.arc(hub.x, hub.y, R + (1 - hub.pulse) * 60, 0, 6.28); x.stroke(); }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();

/* ═════ FIG 4 · Good Samaritan ═════ */
(() => {
  const svg = $('#sam-svg'), out = $('#sam-out');
  const H = { low: { p: 63, v: 1.5, help: [0, 1, 3, 4, 6, 8], label: 'had time to spare' }, mid: { p: 45, v: 2.5, help: [1, 4, 6, 8], label: 'were told to go now' }, high: { p: 10, v: 4.4, help: [5], label: 'were told they were late' } };
  let h = 'low', vis = false;
  svg.innerHTML = `
    <defs><linearGradient id="samsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2c1f"/><stop offset="1" stop-color="#1a1410"/></linearGradient></defs>
    <rect width="800" height="220" fill="url(#samsky)"/>
    ${Array.from({ length: 9 }, (_, i) => `<rect x="${i * 92 - 10}" y="${40 + (i % 3) * 14}" width="${70 + (i % 2) * 20}" height="140" fill="#2a2018" stroke="#3a2d22"/>`).join('')}
    <rect x="370" y="80" width="64" height="98" fill="#120d09" stroke="#5a4532" stroke-width="2"/>
    <rect x="0" y="178" width="800" height="42" fill="#15100c"/>
    <line x1="0" y1="178" x2="800" y2="178" stroke="#4a3a2a" stroke-width="2"/>
    <g id="sam-man" transform="translate(402 176)">
      <ellipse cx="0" cy="0" rx="26" ry="5" fill="#000" opacity=".4"/>
      <path d="M-22 -2 Q-18 -26 -2 -30 L10 -28 Q16 -14 18 -2 Z" fill="#6b5a48"/>
      <circle cx="-10" cy="-36" r="9" fill="#a88f74"/>
      <text x="22" y="-38" font-family="IBM Plex Mono" font-size="11" fill="#ffb067" id="sam-groan">*cough*</text>
    </g>
    <g id="sam-walkers"></g>
    <text x="20" y="28" font-family="Familjen Grotesk, sans-serif" font-weight="700" font-size="15" fill="#ecc06e" id="sam-count">0 of 0 stopped</text>`;
  const wg = $('#sam-walkers', svg), cnt = $('#sam-count', svg), groan = $('#sam-groan', svg);
  let walkers = [], spawned = 0, stopped = 0, timer = 0, frame = 0;
  function reset() { walkers = []; spawned = 0; stopped = 0; wg.innerHTML = ''; cnt.textContent = '0 of 0 stopped'; timer = 0; }
  function setOut() { const o = H[h]; out.innerHTML = `<b>${o.p}%</b> of the students who ${o.label} stopped to help.`; }
  $$('.sam-dial button').forEach(b => b.addEventListener('click', () => {
    $$('.sam-dial button').forEach(x => x.setAttribute('aria-checked', x === b)); h = b.dataset.h; reset(); setOut();
  }));
  setOut();
  new IntersectionObserver(e => vis = e[0].isIntersecting).observe(svg);
  function mk(help) {
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = `<ellipse cx="0" cy="0" rx="12" ry="3" fill="#000" opacity=".35"/><g class="b"><rect x="-7" y="-46" width="14" height="30" rx="5" fill="#8a7c6a"/><circle cx="0" cy="-54" r="8" fill="#c9b79a"/><line class="l1" x1="-3" y1="-17" x2="-6" y2="0" stroke="#8a7c6a" stroke-width="5" stroke-linecap="round"/><line class="l2" x1="3" y1="-17" x2="6" y2="0" stroke="#8a7c6a" stroke-width="5" stroke-linecap="round"/></g>`;
    wg.appendChild(g);
    return { g, x: -20, help, state: 'walk', wait: 0, b: $('.b', g), l1: $('.l1', g), l2: $('.l2', g) };
  }
  function loop() {
    if (vis) {
      frame++;
      const o = H[h];
      if (spawned < 10 && timer-- <= 0) { walkers.push(mk(o.help.includes(spawned))); spawned++; timer = Math.round(95 / o.v * 1.6) + 10; }
      walkers.forEach(w => {
        if (w.state === 'walk') {
          w.x += o.v;
          const sw = Math.sin(w.x / (6 + o.v)) * 6;
          w.l1.setAttribute('x2', -sw); w.l2.setAttribute('x2', sw);
          if (w.help && w.x >= 360 && !w.done) { w.state = 'help'; w.wait = 120; stopped++; w.b.querySelectorAll('rect,line').forEach(e => { e.setAttribute('fill', '#ecc06e'); e.getAttribute('stroke') && e.setAttribute('stroke', '#ecc06e'); }); }
        } else if (w.state === 'help') {
          w.b.setAttribute('transform', 'translate(0 10) scale(1 .82)');
          if (--w.wait <= 0) { w.state = 'walk'; w.done = true; w.b.setAttribute('transform', ''); }
        }
        w.g.setAttribute('transform', `translate(${w.x.toFixed(1)} 180)`);
      });
      const passed = walkers.filter(w => w.x > 380 || w.state === 'help').length;
      cnt.textContent = `${stopped} of ${passed} stopped`;
      groan.style.opacity = (Math.sin(frame / 25) > 0) ? 1 : .2;
      walkers = walkers.filter(w => { if (w.x > 830) { w.g.remove(); return false; } return true; });
      if (spawned >= 10 && walkers.length === 0) { if (timer-- < -90) reset(); }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();

/* ═════ FIG 5 · the curve ═════ */
(() => {
  const svg = $('#curve'), rmu = $('#r-mu'), rsd = $('#r-sd'), read = $('#curve-read');
  const X0 = 40, X1 = 620, Y0 = 210, LINE = 25;
  const sx = v => X0 + (X1 - X0) * v / 100;
  function erf(z) { const t = 1 / (1 + .3275911 * Math.abs(z)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-z * z); return z >= 0 ? y : -y; }
  const cdf = (x, m, s) => .5 * (1 + erf((x - m) / (s * Math.SQRT2)));
  function draw() {
    const mu = 30 + rmu.value * .6, sd = 24 - rsd.value * .2;
    const pdf = v => Math.exp(-((v - mu) ** 2) / (2 * sd * sd));
    let d = '', dl = '';
    for (let v = 0; v <= 100; v += .5) {
      const px = sx(v), py = Y0 - pdf(v) * 170;
      d += (v ? 'L' : 'M') + px.toFixed(1) + ' ' + py.toFixed(1);
      if (v <= LINE) dl += (v ? 'L' : 'M') + px.toFixed(1) + ' ' + py.toFixed(1);
    }
    const p = cdf(LINE, mu, sd);
    svg.innerHTML = `
      <defs><linearGradient id="cvg" x1="0" x2="1"><stop offset="0" stop-color="#7c4c1d"/><stop offset="1" stop-color="#ecc06e"/></linearGradient></defs>
      <rect x="${X0}" y="20" width="${sx(LINE) - X0}" height="${Y0 - 20}" fill="rgba(185,65,43,.08)"/>
      <path d="${d} L${X1} ${Y0} L${X0} ${Y0}Z" fill="url(#cvg)" opacity=".28"/>
      <path d="${dl} L${sx(LINE)} ${Y0} L${X0} ${Y0}Z" fill="#ff6a2b" opacity=".75"/>
      <path d="${d}" fill="none" stroke="#f7dc9f" stroke-width="3"/>
      <line x1="${sx(LINE)}" y1="16" x2="${sx(LINE)}" y2="${Y0}" stroke="#ff6a2b" stroke-width="2" stroke-dasharray="5 4"/>
      <text x="${sx(LINE) + 8}" y="32" font-family="Familjen Grotesk" font-weight="700" font-size="13" fill="#ff8a5a">the line you don't cross</text>
      <line x1="${X0}" y1="${Y0}" x2="${X1}" y2="${Y0}" stroke="#5d4a37" stroke-width="1.5"/>
      <text x="${X0}" y="${Y0 + 24}" font-family="Familjen Grotesk" font-size="13" fill="#8b7c69">worst conduct</text>
      <text x="${X1}" y="${Y0 + 24}" text-anchor="end" font-family="Familjen Grotesk" font-size="13" fill="#8b7c69">best conduct</text>
      <line x1="${sx(mu)}" y1="${Y0 - 178}" x2="${sx(mu)}" y2="${Y0}" stroke="#f7dc9f" stroke-width="1" stroke-dasharray="2 3" opacity=".6"/>
      <text x="${sx(mu)}" y="${Y0 - 184}" text-anchor="middle" font-family="Familjen Grotesk" font-size="12" fill="#ecc06e">typical day</text>
      <text x="${X0 + (X1 - X0) / 2}" y="${Y0 + 44}" text-anchor="middle" font-family="IBM Plex Mono" font-size="11" fill="#6f6252">each slice = how often you behave that way</text>`;
    const days = Math.round(p * 365);
    $('#o-mu').textContent = mu < 45 ? 'shaky' : mu < 62 ? 'decent' : mu < 78 ? 'good' : 'excellent';
    $('#o-sd').textContent = sd > 18 ? 'all over' : sd > 12 ? 'some' : sd > 7 ? 'steady' : 'rock-solid';
    read.innerHTML = days >= 1
      ? `On these settings you'd cross your own line on about <b>${days} day${days === 1 ? '' : 's'} a year</b>${days > 30 ? ', roughly every ' + Math.max(2, Math.round(365 / days)) + ' days' : ''}. ${days > 60 ? 'People will learn they can\'t count on you.' : days > 10 ? 'A good man, with bad days people remember.' : 'Rare enough to be forgiven; worth closing anyway.'}`
      : `<b>Almost never.</b> That's the man people can predict: not perfect, just reliably above the line, even on his worst day.`;
  }
  rmu.addEventListener('input', draw); rsd.addEventListener('input', draw); draw();
})();

/* ═════ FIG 6 · the code ═════ */
const CODE_KEY = 'lrn-mark-code';
(() => {
  const PR = ['My word is my bond.', 'Tell the truth, especially when it costs.', 'Treat the waiter like the CEO.', 'Never kick a man when he\'s down.', 'Defend the absent.', 'Finish what I start.', 'Be early.', 'Own my mistakes out loud.', 'Give credit, take blame.', 'Leave every place better than I found it.', 'Protect those weaker than me.', 'Never hit send in anger.', 'Show up when it\'s hard.', 'Do the right thing when no one is watching.', 'Pay my debts promptly.', 'Speak well of people or not at all.', 'Do the hard thing first.', 'Keep my body strong and my mind clear.', 'Stay teachable.', 'Be the calmest man in the room.', 'Keep confidences.', 'Look after my parents.', 'Say less, mean all of it.', 'Choose the harder right over the easier wrong.'];
  const st = store.get(CODE_KEY, { picks: [], name: '' });
  const box = $('#principles'), list = $('#tab-list'), empty = $('#tab-empty'), tab = $('#tablet'), nm = $('#tab-name');
  nm.value = st.name || '';
  nm.addEventListener('input', () => { st.name = nm.value; store.set(CODE_KEY, st); });
  function renderChips() {
    box.innerHTML = '';
    const all = [...new Set([...PR, ...st.picks])];
    all.forEach(p => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = p;
      const on = st.picks.includes(p); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      b.disabled = !on && st.picks.length >= 7;
      b.addEventListener('click', () => toggle(p, b));
      box.appendChild(b);
    });
  }
  function renderTab(newOne) {
    list.innerHTML = '';
    st.picks.forEach(p => {
      const li = document.createElement('li'); li.textContent = p; li.title = 'Click to remove';
      if (p === newOne) li.classList.add('new');
      li.addEventListener('click', () => toggle(p));
      list.appendChild(li);
    });
    empty.hidden = st.picks.length > 0;
  }
  function toggle(p, btn) {
    const i = st.picks.indexOf(p);
    if (i >= 0) st.picks.splice(i, 1);
    else {
      if (st.picks.length >= 7) { toast('Seven is plenty. A code you can remember beats one you can\'t.'); return; }
      st.picks.push(p);
      tab.classList.remove('shake'); void tab.offsetWidth; tab.classList.add('shake');
      setTimeout(() => { const li = list.lastElementChild; li && sparksAt(li, 14); }, 40);
    }
    store.set(CODE_KEY, st); renderChips(); renderTab(i < 0 ? p : null);
    document.dispatchEvent(new CustomEvent('code-change'));
  }
  $('#own-form').addEventListener('submit', e => {
    e.preventDefault(); const v = $('#own-in').value.trim();
    if (!v) return; if (st.picks.includes(v)) return;
    $('#own-in').value = ''; toggle(v.endsWith('.') ? v : v + '.');
  });
  $('#tab-copy').addEventListener('click', () => {
    const txt = `The code of ${st.name || 'a man of character'}\n\n` + st.picks.map((p, i) => `${i + 1}. ${p}`).join('\n');
    navigator.clipboard?.writeText(txt).then(() => toast('Copied. Put it somewhere you\'ll see it.'), () => toast('Couldn\'t copy on this browser.'));
  });
  $('#tab-clear').addEventListener('click', () => { st.picks = []; store.set(CODE_KEY, st); renderChips(); renderTab(); });
  renderChips(); renderTab();
})();

/* ═════ FIG 7 · crack ═════ */
(() => {
  const svg = $('#crack'), r = $('#r-lies'), bar = $('#alarm-i'), note = $('#crack-note');
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const segs = [];
  function branch(x, y, ang, len, depth, order) {
    let px = x, py = y;
    const steps = 4 + Math.floor(rnd() * 3);
    for (let i = 0; i < steps; i++) {
      ang += (rnd() - .5) * .9;
      const nx = px + Math.cos(ang) * len, ny = py + Math.sin(ang) * len;
      if (Math.hypot(nx - 200, ny - 200) > 192) break;
      segs.push({ x1: px, y1: py, x2: nx, y2: ny, o: order + i, w: Math.max(.8, 3.2 - depth * .9 - i * .25) });
      px = nx; py = ny;
      if (depth < 2 && rnd() < .45) branch(px, py, ang + (rnd() < .5 ? -1 : 1) * (.6 + rnd() * .6), len * .75, depth + 1, order + i + 1);
    }
  }
  branch(380, 150, Math.PI * 1.05, 34, 0, 0);
  branch(140, 30, Math.PI * .55, 30, 0, 5);
  branch(60, 330, -Math.PI * .2, 30, 0, 10);
  branch(300, 385, -Math.PI * .6, 28, 0, 14);
  const maxO = Math.max(...segs.map(s => s.o));
  const center = `<text x="200" y="196" text-anchor="middle" font-family="Cinzel, serif" font-weight="700" font-size="36" letter-spacing="3">ΠΙΣΤΙΣ</text><text x="200" y="236" text-anchor="middle" font-family="Cinzel, serif" font-weight="600" font-size="13" letter-spacing="5">GOOD FAITH</text>${laurel(126, 7)}`;
  svg.innerHTML = `<g id="crack-coin">${coinSVG({ legend: 'MY WORD IS MY BOND  ✦  MY WORD IS MY BOND  ✦  ', center }).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><g id="cracks"></g>`;
  const cg = $('#cracks', svg), coinG = $('#crack-coin', svg);
  cg.innerHTML = segs.map(s => `<g data-o="${s.o}" style="opacity:0;transition:opacity .35s"><line x1="${s.x1.toFixed(1)}" y1="${s.y1.toFixed(1)}" x2="${s.x2.toFixed(1)}" y2="${s.y2.toFixed(1)}" stroke="#1c0f05" stroke-width="${s.w + 1.4}" stroke-linecap="round"/><line x1="${(s.x1 - .8).toFixed(1)}" y1="${(s.y1 - .8).toFixed(1)}" x2="${(s.x2 - .8).toFixed(1)}" y2="${(s.y2 - .8).toFixed(1)}" stroke="#ffe7b0" stroke-opacity=".5" stroke-width=".8" stroke-linecap="round"/></g>`).join('');
  const notes = [[0, 'One coin. Whole.'], [1, 'One “I\'m on my way.” Hardly a scratch.'], [4, 'The alarm is quieter now. Each lie costs less to tell.'], [8, 'Cracks connect. People start to wonder which of your words are load-bearing.'], [13, 'The coin still looks like a coin. It just won\'t take any weight.'], [18, 'Nobody can tell anymore when you mean it. Including you.']];
  let last = 0;
  function upd() {
    const n = +r.value; $('#o-lies').textContent = n;
    const show = n / 20 * (maxO + 1);
    $$('g[data-o]', cg).forEach(g => g.style.opacity = (+g.dataset.o < show) ? 1 : 0);
    bar.style.width = Math.max(6, 100 * Math.exp(-n / 5.5)) + '%';
    note.textContent = notes.filter(x => n >= x[0]).pop()[1];
    coinG.style.filter = `saturate(${1 - n / 32}) brightness(${1 - n / 70})`;
    if (n > last && !RM) svg.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(2px)' }, { transform: 'translateX(0)' }], { duration: 160 });
    last = n;
  }
  r.addEventListener('input', upd); upd();
})();

/* ═════ FIG 8 · the gap ═════ */
(() => {
  const T = [
    ['Someone cuts in front of you in the queue.', '“Excuse me, I think the line starts back there.” Calm, clear, and done.'],
    ['Your boss criticises your work in front of the team.', '“Fair point. Can we go through it after the meeting?” You keep your dignity and get the detail.'],
    ['A stranger is rude to you online.', 'You close the app. A reply would cost you an evening and change nothing.'],
    ['Your partner says something that stings.', '“That hurt. Can we talk about what you meant?” Instead of a counter-attack.'],
    ['A driver swerves into your lane and honks at you.', 'You let him go. Whatever kind of day he\'s having, you don\'t have to join it.']
  ];
  let ti = 0, holding = false, t0 = 0, raf;
  const btn = $('#gap-btn'), ring = $('#g-ring'), word = $('#gap-word'), out = $('#gap-out'), trig = $('#gap-trigger');
  const C = 553, DUR = 7000;
  function step() {
    const k = (performance.now() - t0) / DUR;
    if (!holding) return;
    let fill, w;
    if (k < 4 / 14 * 1.0 * (14 / 14) && k < .43) { fill = k / .43; w = 'In'; }
    else if (k < .57) { fill = 1; w = 'Hold'; }
    else { fill = 1 - (k - .57) / .43; w = 'Out'; }
    ring.style.strokeDashoffset = C * (1 - clamp(fill, 0, 1));
    word.textContent = w;
    if (k >= 1) { done(); return; }
    raf = requestAnimationFrame(step);
  }
  function start(e) { e.preventDefault(); if (holding) return; holding = true; t0 = performance.now(); btn.classList.add('holding'); out.textContent = ''; raf = requestAnimationFrame(step); }
  function stop() {
    if (!holding) return; holding = false; cancelAnimationFrame(raf); btn.classList.remove('holding');
    ring.style.strokeDashoffset = C; word.textContent = 'Hold';
    out.innerHTML = 'Let go too soon. The gap closed and the reflex is driving. Try again: the whole breath takes seven seconds.';
  }
  function done() {
    holding = false; btn.classList.remove('holding'); word.textContent = '✓';
    sparksAt(btn, 20);
    out.innerHTML = `<b>Seven seconds.</b> The surge of adrenaline has already started to fade. Now you choose: ${esc(T[ti][1])}`;
    setTimeout(() => { ti = (ti + 1) % T.length; trig.style.opacity = 0; setTimeout(() => { trig.textContent = T[ti][0]; trig.style.opacity = 1; word.textContent = 'Hold'; ring.style.strokeDashoffset = C; }, 400); }, 5200);
  }
  btn.addEventListener('pointerdown', start);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, stop));
  btn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) start(e); });
  btn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') stop(); });
})();

/* ═════ FIG 9 · window and mirror ═════ */
(() => {
  const person = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-46" r="11" fill="${c}"/><path d="M-15 0 Q-16 -30 0 -32 Q16 -30 15 0Z" fill="${c}"/></g>`;
  function scene(target, lit) {
    // target: 'self' | 'team' ; lit: who gets spotlight
    const me = person(60, 120, lit === 'self' ? '#f7dc9f' : '#cdbb98', 1.15);
    const team = [180, 222, 264].map((x, i) => person(x, 120, lit === 'team' ? '#f7dc9f' : '#7d6f5e', .9)).join('');
    const spot = lit === 'self' ? `<ellipse cx="60" cy="122" rx="40" ry="8" fill="#ecc06e" opacity=".35"/><path d="M60 0 L20 122 L100 122Z" fill="#ecc06e" opacity=".08"/>` : `<ellipse cx="222" cy="122" rx="70" ry="9" fill="#ecc06e" opacity=".35"/><path d="M222 0 L150 122 L294 122Z" fill="#ecc06e" opacity=".08"/>`;
    const arrow = target === 'team'
      ? `<path d="M84 70 Q130 40 160 66" fill="none" stroke="#ecc06e" stroke-width="3" stroke-linecap="round" marker-end="url(#ah)"/>`
      : `<path d="M86 66 Q120 30 100 18 Q70 10 70 50" fill="none" stroke="#ff8a5a" stroke-width="3" stroke-linecap="round" marker-end="url(#ah2)"/>`;
    return `<svg viewBox="0 0 300 140"><defs><marker id="ah" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ecc06e"/></marker><marker id="ah2" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ff8a5a"/></marker></defs><line x1="0" y1="122" x2="300" y2="122" stroke="#3a2e23"/>${spot}${team}${me}${arrow}</svg>`;
  }
  const D = {
    good: { weak: [scene('self', 'self'), '“Honestly, I carried this one.” He points at himself and takes the spotlight.'], strong: [scene('team', 'team'), '“The team was outstanding. Ravi cracked the hard part.” He looks out of the window.'] },
    bad: { weak: [scene('team', 'team'), '“The brief was unclear and the team dropped the ball.” He points out of the window.'], strong: [scene('self', 'self'), '“That was my call, and I got it wrong. Here\'s what I\'ll change.” He looks in the mirror.'] }
  };
  function set(o) {
    $('#wm-weak').innerHTML = D[o].weak[0]; $('#wm-weak-t').textContent = D[o].weak[1];
    $('#wm-strong').innerHTML = D[o].strong[0]; $('#wm-strong-t').textContent = D[o].strong[1];
    $$('#wm-stage .wm-col').forEach(c => c.animate([{ opacity: .3, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'ease-out' }));
  }
  $$('#fig-mirror .seg').forEach(b => b.addEventListener('click', () => {
    $$('#fig-mirror .seg').forEach(s => { s.classList.toggle('on', s === b); s.setAttribute('aria-checked', s === b); }); set(b.dataset.o);
  }));
  set('good');
})();

/* ═════ FIG 10 · ring of Gyges ═════ */
(() => {
  const Q = [
    ['You find a wallet on an empty street at night. ₹8,000 in cash and the owner\'s ID. No cameras.', ['Keep the cash, drop the wallet in a postbox.', false], ['Keep it all. Finders keepers.', false], ['Track him down and return all of it.', true]],
    ['Your expense report is due. Nobody checks the cab receipts. You could round up by ₹3,000.', ['Round up. Everyone does it.', false], ['Claim exactly what you spent.', true], ['Add one “client dinner” that was really your friend.', false]],
    ['A friend left his phone unlocked next to you. A message from someone you\'ve wondered about lights up.', ['Read the thread. Just a glance.', false], ['Turn the phone face down.', true], ['Screenshot it for later.', false]],
    ['Reversing in an empty car park, you scrape a parked car. Nobody saw.', ['Drive off.', false], ['Leave a note with your number.', true], ['Check for damage, then leave if it\'s small.', false]],
    ['The self-checkout scans your expensive item as something cheap. You notice.', ['Say nothing. Their system, their problem.', false], ['Call the attendant and fix it.', true], ['Pay the cheap price but feel slightly bad.', false]]
  ];
  const btn = $('#ring-btn'), game = $('#ring-game'), qb = $('#ring-q'), end = $('#ring-end'), cnt = $('#ring-count'), lab = $('#ring-label');
  let i = 0, kept = [];
  function ask() {
    cnt.textContent = `${i + 1} / ${Q.length}`;
    const [q, ...opts] = Q[i];
    qb.innerHTML = `<h4>${esc(q)}</h4>` + opts.map((o, j) => `<button type="button" data-j="${j}">${esc(o[0])}</button>`).join('');
    $$('button', qb).forEach(b => b.addEventListener('click', () => { kept.push(opts[+b.dataset.j][1]); i++; i < Q.length ? ask() : finish(); }));
  }
  function finish() {
    document.body.classList.remove('invisible');
    game.hidden = true; end.hidden = false;
    const k = kept.filter(Boolean).length;
    end.innerHTML = `<h4>You take off the ring.</h4>
      <div class="ring-tally">${kept.map(v => `<span class="${v ? 'k' : 'x'}">${v ? '✓' : '·'}</span>`).join('')}</div>
      <p>You did the honest thing ${k} of ${Q.length} times while nobody could see you. ${k === 5 ? 'Glaucon loses the argument.' : k >= 3 ? 'Mostly the same man in the dark. Mostly.' : 'Glaucon is smiling somewhere.'}</p>
      <p class="mirror-line">But you were never really invisible. You were there for all five.</p>
      <button type="button" id="ring-again">Wear it again</button>`;
    sparksAt(end, 16);
    $('#ring-again').onclick = () => { end.hidden = true; btn.hidden = false; btn.classList.remove('on'); btn.setAttribute('aria-pressed', 'false'); lab.textContent = 'Put on the ring'; };
  }
  btn.addEventListener('click', () => {
    btn.classList.add('on'); btn.setAttribute('aria-pressed', 'true'); lab.textContent = 'You vanish…';
    document.body.classList.add('invisible');
    setTimeout(() => { btn.hidden = true; game.hidden = false; i = 0; kept = []; ask(); $('#fig-ring').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); }, RM ? 0 : 1000);
  });
})();

/* ═════ FIG 11 · the trial ═════ */
(() => {
  const V = { honesty: 'Honesty', courage: 'Courage', self: 'Self-command', justice: 'Justice', kindness: 'Kindness', humility: 'Humility' };
  const S = [
    { tag: 'The table', title: 'The joke', set: 'Dinner with the boys. One friend starts riffing on Karan, the quiet one, about his job, his weight, his ex. Everyone\'s laughing. Karan is smiling the smile of a man who wants to disappear.',
      o: [['Laugh along. It\'s banter; he\'s used to it.', 0, []], ['Stay quiet now, message Karan later to check he\'s okay.', 1, ['kindness']], ['“Alright, alright, leave the man alone.” Then ask Karan about his trip.', 2, ['courage', 'kindness']]],
      v: 'Courage in a small room. You don\'t need a speech. A light, firm redirect protects Karan and costs you almost nothing except the comfort of going along.' },
    { tag: 'The office', title: 'The credit', set: 'In the review, your boss praises “your” idea that saved the project. It was mostly Priya\'s, your junior. She\'s in the room, staring at her notes.',
      o: [['“Thank you.” Smile. Career capital.', 0, []], ['Thank him, then mention Priya\'s role to him privately later.', 1, ['justice']], ['“Honestly, that was Priya\'s idea. She did the heavy lifting.”', 2, ['justice', 'humility']]],
      v: 'Credit out of the window, in public, in the moment. Private corrections are better than nothing, but Priya needs the room to hear it, and the room will remember who said it.' },
    { tag: 'The promise', title: 'Saturday', set: 'You promised your friend you\'d help him move flats on Saturday. On Thursday you get invited to a rooftop party with people you\'d really like to meet.',
      o: [['Text him Friday night: “Something came up, so sorry bro.”', 0, []], ['Call him, tell him the truth, and ask if Sunday would work instead.', 1, ['honesty']], ['Show up Saturday morning as promised, then catch the end of the party if you can.', 2, ['honesty', 'kindness']]],
      v: 'A promise is a coin you already stamped. Honest renegotiation is decent; keeping your word when something shinier appears is what makes you the man people call first.' },
    { tag: 'The mistake', title: 'The number', set: 'You find an error in a report your client received yesterday. It inflates their projected savings by 12%. Nobody has noticed. Possibly nobody ever will.',
      o: [['Quietly correct it in next month\'s version.', 0, []], ['Wait and see if anyone brings it up.', 0, []], ['Tell your manager today, with the corrected numbers and a note for the client.', 2, ['honesty', 'courage']]],
      v: 'Own it fast, own it fully, bring the fix. It feels like a risk to your reputation. In practice it\'s how reputations are built: people trust the man who reports his own errors.' },
    { tag: 'The date', title: 'The spill', set: 'First date, nice restaurant. A nervous young waiter knocks a glass of red wine onto your white shirt.',
      o: [['Make it clear this is unacceptable and ask for the manager.', 0, []], ['Say nothing, stay cold, and leave no tip.', 0, []], ['“No harm done, these things happen.” Laugh it off and tip as normal.', 2, ['kindness', 'self']]],
      v: 'Watch how a man treats people who can do nothing for him. So is your date. Grace under a ruined shirt tells her more about you than anything you say all evening.' },
    { tag: 'The inbox', title: 'Reply all', set: 'A colleague sends a passive-aggressive email about your “missed deadline”, cc\'ing your boss. The deadline was actually moved, by him.',
      o: [['Reply-all immediately with the proof and some sharp words.', 0, []], ['Draft a reply, wait till morning, then go and talk to him face to face.', 2, ['self', 'courage']], ['Forward it to three colleagues with “can you believe this guy”.', 0, []]],
      v: 'Lincoln\'s hot letter. Write it, don\'t send it. The facts will still be true tomorrow, and a calm conversation (plus a short factual note to your boss) wins more than a midnight reply-all ever has.' },
    { tag: 'The friend', title: 'The confession', set: 'Late one night, your closest friend admits he\'s been drinking every day and feels like he\'s sinking. “Don\'t tell anyone,” he says.',
      o: [['Make a joke to lighten things and change the subject.', 0, []], ['Tell the group chat so everyone can rally round him.', 0, ['kindness']], ['Listen properly, keep his confidence, check in every few days and help him find real support.', 2, ['kindness', 'humility', 'honesty']]],
      v: 'Loyalty with a spine. Keep the confidence, don\'t keep the distance. And if he were ever in real danger, his safety would come before the secret; a man of character would tell him that, too.' }
  ];
  const body = $('#trial-body'), pips = $('#trial-pips'), stepT = $('#trial-step');
  let i = 0, score = 0; const tally = Object.fromEntries(Object.keys(V).map(k => [k, 0]));
  pips.innerHTML = S.map(() => '<i></i>').join('');
  function shuffle(a, s) { const b = a.map((x, j) => [x, j]); for (let k = b.length - 1; k > 0; k--) { const r = (s * 7 + k * 13) % (k + 1); [b[k], b[r]] = [b[r], b[k]]; } return b; }
  function render() {
    $$('i', pips).forEach((p, j) => { p.classList.toggle('done', j < i); p.classList.toggle('cur', j === i); });
    if (i >= S.length) return final();
    stepT.textContent = `Moment ${i + 1} of ${S.length}`;
    const s = S[i]; const opts = shuffle(s.o, i + 3);
    body.innerHTML = `<div class="t-scene"><div><span class="t-tag">${s.tag}</span><h4>${s.title}</h4><p class="t-set">${esc(s.set)}</p></div><div><div class="t-opts">${opts.map(([o]) => `<button type="button">${esc(o[0])}</button>`).join('')}</div><div id="t-v"></div></div></div>`;
    $$('.t-opts button', body).forEach((b, j) => b.addEventListener('click', () => {
      const [o] = opts[j];
      $$('.t-opts button', body).forEach((x, k) => { x.disabled = true; if (opts[k][0][1] === 2) x.classList.add('best'); if (k !== j) x.classList.add('dim'); });
      b.classList.add('pick'); b.classList.remove('dim');
      score += o[1] === 2 ? 1 : o[1] === 1 ? .5 : 0;
      o[2].forEach(v => tally[v] += o[1] === 2 ? 1 : .5);
      if (o[1] === 2) sparksAt(b, 16);
      $('#t-v', body).innerHTML = `<div class="t-verdict"><h5>${o[1] === 2 ? 'Struck clean' : o[1] === 1 ? 'Decent, not the full mark' : 'The easier wrong'}</h5><p>${esc(s.v)}</p><button type="button" class="t-next">${i < S.length - 1 ? 'Next moment →' : 'See your coin →'}</button></div>`;
      $('.t-next', body).addEventListener('click', () => { i++; render(); });
    }));
  }
  const toRoman = n => ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][n] || n;
  function final() {
    stepT.textContent = 'Your coin';
    const sc = Math.round(score);
    const top = Object.entries(tally).sort((a, b) => b[1] - a[1]);
    const title = sc >= 7 ? 'Struck clean.' : sc >= 5 ? 'A strong, clear mark.' : sc >= 3 ? 'Good metal. Blurred stamp.' : 'Back to the forge.';
    const legendHTML = Object.keys(V).map(k => `<tspan fill-opacity="${tally[k] > 0 ? 1 : .28}">${V[k].toUpperCase()}</tspan>  ✦  `).join('');
    const center = `<text x="200" y="218" text-anchor="middle" font-family="Playfair Display, serif" font-weight="900" font-size="104">${toRoman(sc)}</text><text x="200" y="258" text-anchor="middle" font-family="Cinzel, serif" font-weight="700" font-size="16" letter-spacing="6">OF VII</text>${laurel(118, 9)}`;
    body.innerHTML = `<div class="t-final"><div id="t-coin">${coinSVG({ legendHTML, center, legendSize: 17, tone: sc >= 5 ? 'bronze' : 'silver' })}</div>
      <div><h4>${title}</h4><p>${sc >= 5 ? 'You chose the harder right most of the time. That\'s what people mean when they say a man has character: not that he never fails, but that you can predict which way he\'ll lean.' : 'Most of us would score about here, and the fact that the right answers felt obvious on paper is exactly the point. The test is doing them at 11 p.m. with a ruined shirt.'} Your strongest marks: <b>${top.filter(t => t[1] > 0).slice(0, 2).map(t => V[t[0]]).join(' and ') || 'still to be struck'}</b>.</p>
      <div class="t-bars">${Object.keys(V).map(k => `<div><b>${V[k]}</b><span><i data-w="${Math.min(100, tally[k] / 3 * 100)}"></i></span></div>`).join('')}</div>
      <button type="button" class="t-next" id="t-again">Take the trial again</button></div></div>`;
    const tc = $('#t-coin'); if (!RM) tc.animate([{ transform: 'scale(1.4) rotate(-20deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    setTimeout(() => { sparksAt(tc, 30, 1.4); $$('.t-bars i', body).forEach(x => x.style.width = x.dataset.w + '%'); }, 400);
    $('#t-again').addEventListener('click', () => { i = 0; score = 0; Object.keys(tally).forEach(k => tally[k] = 0); render(); });
  }
  render();
})();

/* ═════ gallery ═════ */
(() => {
  const M = [
    ['marcus', 'Marcus Aurelius', '121–180', 'Self-command', 'The most powerful man on earth kept a private notebook of reminders to himself: be patient with difficult people, do your duty, don\'t become a tyrant. Ancient sources say that when plague and war drained the treasury, he auctioned palace treasures rather than raise taxes on the provinces.', 'Rule yourself before you rule anything else.'],
    ['washington', 'George Washington', '1732–1799', 'Humility', 'The “American Cincinnatus” handed back command of a victorious army in 1783, then, as president, walked away after two terms when he could have kept power for life. That precedent held for 150 years.', 'The strongest thing you can do with power is hand it back.'],
    ['lincoln', 'Abraham Lincoln', '1809–1865', 'Self-command', 'Famous for his “hot letters”: furious, brilliant replies he wrote and then filed away unsent. In his second inaugural, with victory in sight, he asked the nation to act “with malice toward none, with charity for all.”', 'Feel it fully. Act on it wisely.'],
    ['shastri', 'Lal Bahadur Shastri', '1904–1966', 'Justice', 'Resigned as railway minister in 1956, taking moral responsibility for a rail disaster he did not cause. As Prime Minister, he lived so simply that, the story goes, his widow paid off his car loan from her pension.', 'Own what happens on your watch.'],
    ['shackleton', 'Ernest Shackleton', '1874–1922', 'Kindness', 'When the ice crushed <em>Endurance</em>, he spent two years getting every one of his 28 men home alive. Years earlier he had pressed his only biscuit of the day on a starving companion, who never forgot it.', 'In the cold, the leader eats last.'],
    ['robinson', 'Jackie Robinson', '1919–1972', 'Courage', 'Broke baseball\'s colour line in 1947 and, as promised, took two seasons of abuse without hitting back, so the experiment couldn\'t be blamed on him. Then he spent the rest of his life speaking out, loudly.', 'Sometimes the bravest move is not to swing.'],
    ['kalam', 'A. P. J. Abdul Kalam', '1931–2015', 'Integrity', 'When about fifty relatives came to stay at Rashtrapati Bhavan, the President paid for their entire visit, reportedly around ₹3.5 lakh, out of his own pocket. He left office with little more than his books.', 'A position is a trust, not a perk.'],
    ['franklin', 'Benjamin Franklin', '1706–1790', 'Self-scrutiny', 'Tracked thirteen virtues with black dots every night for years. He admitted humility beat him: “I cannot boast of much success in acquiring the reality of this virtue, but I had a good deal with regard to the appearance of it.”', 'What you measure, you can move.']
  ];
  const g = $('#gallery');
  g.innerHTML = M.map(([img, n, y, v, story, lesson]) => `
    <button type="button" class="man rv" aria-pressed="false" aria-label="${esc(n)}: tap to read his moment">
      <span class="man-in">
        <span class="man-f"><img src="img/${img}.jpg" alt="" loading="lazy"><span class="hint" aria-hidden="true">↻</span><span class="man-cap"><span class="yr">${y}</span><h4>${n}</h4><span class="vt">${v}</span></span></span>
        <span class="man-b"><h4>${n}</h4><span class="vt">${v}</span><p>${story}</p><span class="lesson">${lesson}</span></span>
      </span>
    </button>`).join('');
  $$('.man', g).forEach((b, i) => {
    b.style.transitionDelay = (i % 4) * .08 + 's';
    io.observe(b);
    b.addEventListener('click', () => { const f = b.classList.toggle('flip'); b.setAttribute('aria-pressed', f); });
  });
  // portrait positioning tweaks
  const pos = { washington: '58% 30%', shastri: '50% 25%', marcus: '50% 30%', franklin: '50% 25%', kalam: '50% 20%' };
  $$('.man img', g).forEach(im => { const k = im.src.split('/').pop().replace('.jpg', ''); if (pos[k]) im.style.objectPosition = pos[k]; });
})();

/* ═════ FIG 12 · Franklin's book ═════ */
(() => {
  const F = [
    ['Temperance', 'Eat not to dullness; drink not to elevation.'],
    ['Silence', 'Speak not but what may benefit others or yourself; avoid trifling conversation.'],
    ['Order', 'Let all your things have their places; let each part of your business have its time.'],
    ['Resolution', 'Resolve to perform what you ought; perform without fail what you resolve.'],
    ['Frugality', 'Make no expense but to do good to others or yourself; i.e., waste nothing.'],
    ['Industry', 'Lose no time; be always employed in something useful; cut off all unnecessary actions.'],
    ['Sincerity', 'Use no hurtful deceit; think innocently and justly, and, if you speak, speak accordingly.'],
    ['Justice', 'Wrong none by doing injuries, or omitting the benefits that are your duty.'],
    ['Moderation', 'Avoid extremes; forbear resenting injuries so much as you think they deserve.'],
    ['Cleanliness', 'Tolerate no uncleanliness in body, clothes, or habitation.'],
    ['Tranquillity', 'Be not disturbed at trifles, or at accidents common or unavoidable.'],
    ['Chastity', 'Keep desire honourable: never at the cost of your health, your peace, or another\'s trust. (Franklin\'s wording was franker.)'],
    ['Humility', 'Imitate Jesus and Socrates.']
  ];
  const KEY = 'lrn-mark-franklin';
  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const st = store.get(KEY, { focus: 0, grid: {} });
  const sel = $('#fk-focus'), tbl = $('#fk');
  sel.innerHTML = F.map((f, i) => `<option value="${i}">${f[0]}</option>`).join('');
  sel.value = st.focus;
  function render() {
    $('#fk-rule').textContent = '“' + F[st.focus][1] + '”';
    tbl.innerHTML = `<thead><tr><th scope="col">Virtue</th>${days.map(d => `<th scope="col">${d}</th>`).join('')}</tr></thead><tbody>${F.map((f, r) => `<tr class="${r == st.focus ? 'focus' : ''}"><th scope="row">${f[0]}</th>${days.map((d, c) => `<td><button type="button" aria-label="${f[0]}, day ${c + 1}: ${st.grid[r + '-' + c] ? 'slip marked' : 'clean'}" class="${st.grid[r + '-' + c] ? 'dot' : ''}" data-k="${r}-${c}"><i></i></button></td>`).join('')}</tr>`).join('')}</tbody>`;
    $$('button', tbl).forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.k; st.grid[k] = !st.grid[k]; if (!st.grid[k]) delete st.grid[k];
      b.classList.toggle('dot', !!st.grid[k]); store.set(KEY, st); stat();
    }));
    stat();
  }
  function stat() {
    const fslips = days.filter((_, c) => st.grid[st.focus + '-' + c]).length;
    const all = Object.keys(st.grid).length;
    $('#fk-stat').textContent = `${fslips} slip${fslips === 1 ? '' : 's'} on ${F[st.focus][0]} this week · ${all} dot${all === 1 ? '' : 's'} in the whole book. ${fslips === 0 ? 'A clean line so far.' : ''}`;
  }
  sel.addEventListener('change', () => { st.focus = +sel.value; store.set(KEY, st); render(); });
  $('#fk-new').addEventListener('click', () => { st.grid = {}; st.focus = (st.focus + 1) % F.length; sel.value = st.focus; store.set(KEY, st); render(); toast(`New week. Focus: ${F[st.focus][0]}.`); });
  render();
})();

/* ═════ FIG 13 · if-then ═════ */
(() => {
  const IF = ['I\'m about to send an angry message', 'someone mocks a person who isn\'t there', 'I\'m tempted by a small lie to dodge awkwardness', 'I realise I\'m going to be late', 'I make a mistake at work', 'I\'m praised for work that wasn\'t mostly mine', 'I feel like bailing on something I promised', 'someone serves me (waiter, driver, guard)', 'I catch myself scrolling instead of doing what matters', 'a friend goes quiet for a few weeks'];
  const THEN = ['save it as a draft until morning', 'say “come on, that\'s not fair” and change the subject', 'tell the truth, kindly and briefly', 'message ahead with an honest arrival time', 'own it out loud within the hour', 'name who really did the work', 'do it anyway, and reward myself afterwards', 'look them in the eye and say thank you', 'put the phone in another room for an hour', 'call him, not text him'];
  const KEY = 'lrn-mark-ifthen';
  const list = store.get(KEY, []);
  const si = $('#it-if'), sth = $('#it-then'), ol = $('#it-list');
  si.innerHTML = IF.map((x, i) => `<option value="${i}">${esc(x)}</option>`).join('');
  sth.innerHTML = THEN.map((x, i) => `<option value="${i}">${esc(x)}</option>`).join('');
  si.addEventListener('change', () => { sth.value = si.value; });
  function render() {
    ol.innerHTML = list.map((p, i) => `<li>If <b>${esc(p[0])}</b>, then I will <b>${esc(p[1])}</b>.<button type="button" aria-label="Remove plan" data-i="${i}">×</button></li>`).join('');
    $$('button', ol).forEach(b => b.addEventListener('click', () => { list.splice(+b.dataset.i, 1); store.set(KEY, list); render(); }));
  }
  $('#it-add').addEventListener('click', () => {
    if (list.length >= 5) { toast('Five plans is plenty. Master these first.'); return; }
    const p = [IF[si.value], THEN[sth.value]];
    if (list.some(x => x[0] === p[0] && x[1] === p[1])) { toast('Already struck.'); return; }
    list.push(p); store.set(KEY, list); render(); sparksAt(ol.lastElementChild, 14);
  });
  render();
})();

/* ═════ FIG 14 · habit curve ═════ */
(() => {
  const svg = $('#habit'), r = $('#r-day');
  const X0 = 50, X1 = 610, Y0 = 230, Y1 = 30, MAXD = 120, MISS = 40;
  const sx = d => X0 + (X1 - X0) * d / MAXD, sy = a => Y0 - (Y0 - Y1) * a / 100;
  const A = d => { let a = 100 * (1 - Math.exp(-d / 22)); if (d > MISS) a -= 2.2 * Math.exp(-(d - MISS) / 4); return a; };
  let path = ''; for (let d = 0; d <= MAXD; d++) path += (d ? 'L' : 'M') + sx(d).toFixed(1) + ' ' + sy(A(d)).toFixed(1);
  const base = `
    <defs><linearGradient id="hbg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ecc06e" stop-opacity=".35"/><stop offset="1" stop-color="#ecc06e" stop-opacity="0"/></linearGradient><clipPath id="hclip"><rect id="hclr" x="${X0}" y="0" width="0" height="280"/></clipPath></defs>
    <rect x="${sx(66)}" y="${Y1}" width="${X1 - sx(66)}" height="${Y0 - Y1}" fill="rgba(95,156,138,.1)"/>
    <text x="${sx(66) + 10}" y="${Y0 - 12}" font-family="Familjen Grotesk" font-weight="700" font-size="12" fill="#9fd1c1">automatic zone</text>
    ${[0, 25, 50, 75, 100].map(a => `<line x1="${X0}" x2="${X1}" y1="${sy(a)}" y2="${sy(a)}" stroke="#3a2e23" stroke-width="1"/>`).join('')}
    ${[0, 30, 66, 90, 120].map(d => `<text x="${sx(d)}" y="${Y0 + 20}" text-anchor="middle" font-family="IBM Plex Mono" font-size="11" fill="#8b7c69">${d}</text>`).join('')}
    <text x="${X1}" y="${Y0 + 38}" text-anchor="end" font-family="Familjen Grotesk" font-size="12" fill="#8b7c69">days of practice</text>
    <text x="${X0 - 8}" y="${Y1 + 4}" text-anchor="end" font-family="Familjen Grotesk" font-size="11" fill="#8b7c69">auto</text>
    <line x1="${sx(66)}" x2="${sx(66)}" y1="${Y1}" y2="${Y0}" stroke="#9fd1c1" stroke-dasharray="4 4"/>
    <path d="${path} L${X1} ${Y0} L${X0} ${Y0}Z" fill="url(#hbg)" clip-path="url(#hclip)"/>
    <path d="${path}" fill="none" stroke="#3a2e23" stroke-width="3"/>
    <path d="${path}" fill="none" stroke="#f7dc9f" stroke-width="3.5" clip-path="url(#hclip)"/>
    <g id="hmiss" opacity="0"><circle cx="${sx(MISS + 1)}" cy="${sy(A(MISS + 1))}" r="5" fill="#ff6a2b"/><text x="${sx(MISS + 1) + 4}" y="${sy(A(MISS + 1)) + 34}" text-anchor="start" font-family="Familjen Grotesk" font-size="12" fill="#ff8a5a">missed a day: barely a dent</text></g>
    <g id="hdot"><circle r="9" fill="#ecc06e" opacity=".3"/><circle r="5.5" fill="#fff1c8"/></g>`;
  svg.innerHTML = base;
  const clr = $('#hclr', svg), dot = $('#hdot', svg), miss = $('#hmiss', svg);
  const out = $('#o-day');
  const cap = document.createElement('p'); cap.className = 'curve-read'; svg.after(cap);
  function upd() {
    const d = +r.value; out.textContent = d;
    clr.setAttribute('width', sx(d) - X0);
    dot.setAttribute('transform', `translate(${sx(d)} ${sy(A(d))})`);
    miss.setAttribute('opacity', d > MISS ? 1 : 0);
    cap.innerHTML = d < 15 ? '<b>The steep, hard stretch.</b> Every rep takes effort. This is where most people quit, just before it starts getting easier.'
      : d < 40 ? '<b>Gaining fast.</b> The behaviour is starting to feel like yours. Missing a day here is fine; quitting isn\'t.'
      : d < 66 ? '<b>Slowing down, settling in.</b> You\'re doing it most days without negotiating with yourself.'
      : '<b>Automatic.</b> Around here the typical habit plateaus. It\'s no longer something you do. It\'s something you are.';
  }
  r.addEventListener('input', upd); upd();
  // auto-play once when visible
  let played = false;
  new IntersectionObserver(e => {
    if (e[0].isIntersecting && !played && !RM) {
      played = true; let d = 1;
      const t = setInterval(() => { d += 2; r.value = Math.min(d, 70); upd(); if (d >= 70) clearInterval(t); }, 30);
    }
  }, { threshold: .5 }).observe(svg);
})();

/* ═════ FIG 15 · eulogy coin ═════ */
(() => {
  const KEY = 'lrn-mark-eulogy';
  const SUG = ['always kept his word', 'made everyone around him braver', 'was the same man in every room', 'showed up when it was hard', 'never kicked anyone who was down', 'left every place better than he found it'];
  const ta = $('#eu-in'), svgBox = $('#eu-coin'), sug = $('#eu-sugg');
  ta.value = store.get(KEY, '');
  sug.innerHTML = SUG.map(s => `<button type="button">${s}</button>`).join('');
  $$('button', sug).forEach(b => b.addEventListener('click', () => { ta.value = b.textContent; strike(); }));
  function wrap(t, n) { const w = t.split(/\s+/); const lines = []; let cur = ''; w.forEach(x => { if ((cur + ' ' + x).trim().length > n) { lines.push(cur.trim()); cur = x; } else cur += ' ' + x; }); if (cur.trim()) lines.push(cur.trim()); return lines; }
  function draw() {
    const t = (ta.value.trim() || 'always kept his word').toUpperCase();
    const lines = wrap(t, 14).slice(0, 5);
    const fs = lines.length > 3 ? 21 : 26, lh = fs * 1.3;
    const y0 = 200 - (lines.length - 1) * lh / 2 + fs * .35;
    const center = lines.map((l, i) => `<text x="200" y="${(y0 + i * lh).toFixed(1)}" text-anchor="middle" font-family="Cinzel, serif" font-weight="700" font-size="${fs}" letter-spacing="1.5">${esc(l)}</text>`).join('') +
      `<path d="M150 ${y0 - fs - 14} h100 M150 ${y0 + (lines.length - 1) * lh + 20} h100" stroke="currentColor" stroke-width="1.6"/>`;
    svgBox.innerHTML = coinSVG({ legend: 'HE WAS A MAN WHO  ✦  HE WAS A MAN WHO  ✦  ', center, legendSize: 19 });
  }
  function strike() {
    store.set(KEY, ta.value.trim());
    svgBox.classList.remove('spin'); void svgBox.offsetWidth; svgBox.classList.add('spin');
    setTimeout(draw, RM ? 0 : 450);
    setTimeout(() => sparksAt(svgBox, 28, 1.3), RM ? 0 : 1100);
  }
  $('#eu-strike').addEventListener('click', strike);
  draw();
})();

onScroll();
})();
