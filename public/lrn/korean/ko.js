/* lrn · No.43 · From Hangeul to Hoesik
 * ko.js: helpers, chrome, Hangeul engine (compose / romanise / speak), the word notebook,
 * the hero, and figs 1–9. kofigs.js holds figs 10–18 and the quiz (helpers via window.__ko).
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
function shuffle(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ════ theme ════ */
const C = { bg: '#163029', grid: 'rgba(255,255,255,.08)', grid2: 'rgba(255,255,255,.22)', ax: '#9fbab0', ink: '#f6f1e3', mute: '#6f8f85', j: '#5fe0b3', p: '#ff9466', y: '#ffd76a', s: '#8cc8ff', k: '#ff9cc2', line: '#2a4a41', night: '#0e1f1d', paper: '#fbf6ea' };
const F = { ui: '"IBM Plex Sans KR", system-ui, sans-serif', mono: '"Nanum Gothic Coding", ui-monospace, monospace', disp: '"Black Han Sans", "IBM Plex Sans KR", sans-serif', hand: 'Gaegu, cursive' };
const fnt = (w, s, f = F.ui) => `${w} ${s}px ${f}`;

/* ════ responsive canvases ════ */
const figs = [];
function mk(id, opt = {}) {
  const cv = document.getElementById(id), c = cv.getContext('2d'), aw = +cv.getAttribute('width'), ah = +cv.getAttribute('height');
  const o = { cv, c, W: aw, H: ah, sm: false, draw: null };
  o.fit = () => { const w = cv.clientWidth || aw, sm = w < 620, h = Math.round(sm ? Math.max(w * ah / aw, opt.mh || 300) : Math.max(w * ah / aw, opt.min || 0)), dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + 'px'; c.setTransform(dpr, 0, 0, dpr, 0, 0); o.W = w; o.H = h; o.sm = sm; };
  o.fit(); figs.push(o); return o;
}
let rzW = innerWidth, rzT; addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { if (Math.abs(innerWidth - rzW) < 2) return; rzW = innerWidth; figs.forEach(o => { o.fit(); o.draw && o.draw(); }); }, 160); });
// fonts arrive late (Korean webfonts are big): redraw canvases once they're in
if (document.fonts) document.fonts.ready.then(() => figs.forEach(o => o.draw && o.draw()));

/* ════ animation ════ */
const loops = []; const vio = new IntersectionObserver(es => es.forEach(e => { const o = e.target._loop; if (o) o.vis = e.isIntersecting; }), { rootMargin: '100px 0px' });
function loop(el, fn) { const o = { fn, vis: false }; el._loop = o; loops.push(o); vio.observe(el); }
let lastT = performance.now(); (function fr(now) { const dt = Math.min(.05, Math.max(0, (now - lastT) / 1000)); lastT = now; loops.forEach(o => o.vis && o.fn(now / 1000, dt)); requestAnimationFrame(fr); })(lastT);
function once(el, fn, th = .45) { new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th }).observe(el); }
function tween(ms, fn, done) { if (RM) { fn(1); done && done(); return; } const t0 = performance.now(); (function f(now) { const t = clamp((now - t0) / ms, 0, 1); fn(t); if (t < 1) requestAnimationFrame(f); else done && done(); })(t0); }

/* ════ drawing helpers ════ */
function label(c, txt, x, y, col, align = 'left', bg = 'rgba(14,31,29,.92)', size = 12) { c.font = fnt(600, size); const w = c.measureText(txt).width; let lx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; c.fillStyle = bg; c.beginPath(); c.roundRect ? c.roundRect(lx - 6, y - size - 2, w + 12, size + 9, 6) : c.rect(lx - 6, y - size - 2, w + 12, size + 9); c.fill(); c.fillStyle = col; c.textAlign = 'left'; c.fillText(txt, lx, y + 1); }
function segs(id, fn) { const el = $('#' + id); const bs_ = $$('button', el); bs_.forEach(b => b.addEventListener('click', () => { bs_.forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); })); return () => $('button.on', el)?.dataset.v; }

/* ════ Hangeul engine ════ */
const L = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'.split('');
const V = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'.split('');
const T = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const LR = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
const VR = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
const TR = ['', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'p', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't'];
// liaison: [what stays as the final, index of the initial that moves to the next block (-1 = drops)]
const LIA = { 1: ['', 0], 2: ['', 1], 3: ['k', 9], 4: ['', 2], 5: ['n', 12], 6: ['', 2], 7: ['', 3], 8: ['', 5], 9: ['l', 0], 10: ['l', 6], 11: ['l', 7], 12: ['l', 9], 13: ['l', 16], 14: ['l', 17], 15: ['', 5], 16: ['', 6], 17: ['', 7], 18: ['p', 9], 19: ['', 9], 20: ['', 10], 22: ['', 12], 23: ['', 14], 24: ['', 15], 25: ['', 16], 26: ['', 17], 27: ['', -1] };
const isH = ch => { const c = ch.charCodeAt(0); return c >= 0xAC00 && c <= 0xD7A3; };
const dec = ch => { const c = ch.charCodeAt(0) - 0xAC00; return [Math.floor(c / 588), Math.floor((c % 588) / 28), c % 28]; };
const comp = (l, v, t = 0) => String.fromCharCode(0xAC00 + (l * 21 + v) * 28 + t);
const hasBat = w => { const ch = w.trim().slice(-1); return isH(ch) && dec(ch)[2] !== 0; };
function rom(str) {
  const ch = [...str], syl = ch.map(c => isH(c) ? dec(c) : null), out = [];
  const init = syl.map(x => x ? LR[x[0]] : null), fin = syl.map(x => x ? TR[x[2]] : null);
  for (let i = 0; i < ch.length; i++) {
    const x = syl[i], n = syl[i + 1]; if (!x || !n || !x[2]) continue;
    const t = x[2], nl = n[0];
    if (nl === 11 && t !== 21) { if (t === 27) { fin[i] = ''; } else { fin[i] = LIA[t][0]; init[i + 1] = LIA[t][1] < 0 ? '' : LR[LIA[t][1]]; if (init[i + 1] === 'r' && fin[i] === 'l') init[i + 1] = 'r'; } }
    else if (nl === 2 || nl === 6) { const k = fin[i]; if (k === 'k') fin[i] = 'ng'; else if (k === 't') fin[i] = 'n'; else if (k === 'p') fin[i] = 'm'; else if (k === 'l' && nl === 2) init[i + 1] = 'l'; }
    else if (nl === 5) { if (t === 4) { fin[i] = 'l'; init[i + 1] = 'l'; } else if (fin[i] === 'l') init[i + 1] = 'l'; }
    else if (nl === 18 && t !== 27 && ['k', 't', 'p'].includes(fin[i])) { init[i + 1] = fin[i]; fin[i] = ''; }
    else if (t === 27 && [0, 3, 12].includes(nl)) { fin[i] = ''; init[i + 1] = { 0: 'k', 3: 't', 12: 'ch' }[nl]; }
  }
  for (let i = 0; i < ch.length; i++) out.push(syl[i] ? init[i] + VR[syl[i][1]] + fin[i] : ch[i]);
  return out.join('');
}

/* speech: the device's own Korean voice, if it has one */
let koVoice = null, voiceTried = false;
function pickVoice() { if (!('speechSynthesis' in window)) return; const vs = speechSynthesis.getVoices(); voiceTried = vs.length > 0; koVoice = vs.find(v => /^ko(-|_|$)/i.test(v.lang)) || null; }
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.addEventListener?.('voiceschanged', pickVoice); }
function say(text, rate = .82) {
  if (!('speechSynthesis' in window)) { toast('Your browser has no speech engine, so read the romanisation instead.'); return false; }
  pickVoice(); speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'ko-KR'; if (koVoice) u.voice = koVoice; u.rate = rate; speechSynthesis.speak(u);
  if (!koVoice && voiceTried && !say.warned) { say.warned = true; toast('No Korean voice found on this device. Add one in your system’s speech settings, or use Naver Dictionary’s audio.'); }
  return true;
}
let toastT; function toast(msg) { const p = $('#pop'); p.innerHTML = `<span class="pe">${esc(msg)}</span>`; p.hidden = false; p.style.left = '50%'; p.style.top = 'auto'; p.style.bottom = '90px'; p.style.transform = 'translateX(-50%)'; clearTimeout(toastT); toastT = setTimeout(() => { p.hidden = true; p.style.transform = ''; }, 3200); }

/* ════ chrome ════ */
const mast = $('#mast'), hero = $('#hero'), prog = $('#progress');
const tocItems = $$('section[data-ch], .part'), toc = $('#toc'), tocBtn = $('#toc-btn'); let n = 0;
toc.innerHTML = tocItems.map(s => s.classList.contains('part') ? `<a href="#${s.id}" class="tpart">${esc($('span', s).textContent)} · ${esc($('h2', s).textContent)}</a>` : `<a href="#${s.id}"><small>${s.id === 'ch-open' ? '00' : s.id === 'ch-end' ? '—' : String(++n).padStart(2, '0')}</small>${esc(s.dataset.ch)}</a>`).join('');
const tocLinks = $$('a', toc); const closeToc = () => { toc.hidden = true; tocBtn.setAttribute('aria-expanded', 'false'); };
tocBtn.addEventListener('click', () => { const o = toc.hidden; toc.hidden = !o; tocBtn.setAttribute('aria-expanded', String(o)); });
tocLinks.forEach(a => a.addEventListener('click', closeToc));
document.addEventListener('click', e => { if (!toc.hidden && !toc.contains(e.target) && !tocBtn.contains(e.target)) closeToc(); });

/* ════ the word notebook (signature) ════ */
const NBKEY = 'lrn-korean-words';
const VOCAB = new Map(); // ko -> {r, e}
$$('.kw').forEach(el => { const ko = el.textContent.trim(); if (!VOCAB.has(ko)) VOCAB.set(ko, { r: el.dataset.r, e: el.dataset.e }); });
// words met inside the figures (phrasebook, office) also count
const EXTRA = [['진짜', 'jinjja', 'really?'], ['대박', 'daebak', 'awesome! / jackpot'], ['아이고', 'aigo', 'oh dear / ugh'], ['잠깐만', 'jamkkanman', 'wait a sec'], ['미안해', 'mianhae', 'sorry (casual)'], ['가자', 'gaja', "let's go!"], ['어떡해', 'eotteokae', 'what do I do?!'], ['배고파', 'baegopa', "I'm hungry"], ['보고 싶어', 'bogo sipeo', 'I miss you'], ['뭐야', 'mwoya', 'what is it? / what the…'], ['네, 알겠습니다', 'ne, algetseumnida', 'yes, understood (formal)'], ['먼저 가보겠습니다', 'meonjeo gabogetseumnida', "I'll head off first (leaving before seniors)"]];
EXTRA.forEach(([k, r, e]) => { if (!VOCAB.has(k)) VOCAB.set(k, { r, e }); });
let got; try { got = new Set(JSON.parse(localStorage.getItem(NBKEY) || '[]')); } catch (e) { got = new Set(); }
const nb = $('#nb'), nbN = $('#nb-n'), nbList = $('#nb-list');
$('#nb-of').textContent = VOCAB.size;
function nbSave() { try { localStorage.setItem(NBKEY, JSON.stringify([...got])); } catch (e) {} }
function nbRender(bump) {
  nbN.textContent = got.size;
  if (bump) { nbN.classList.remove('bump'); void nbN.offsetWidth; nbN.classList.add('bump'); }
  $$('.kw').forEach(el => el.classList.toggle('got', got.has(el.textContent.trim())));
  if (!nbList.hidden) nbListDraw();
  document.dispatchEvent(new CustomEvent('ko-words'));
}
function nbListDraw() {
  nbList.innerHTML = `<p>${got.size ? 'Tap a word to hear it again.' : 'Nothing yet: tap an underlined Korean word in the text.'} Faded words are still out there in the article.</p>` + [...VOCAB].map(([k, v]) => `<button type="button" class="${got.has(k) ? '' : 'no'}" data-k="${esc(k)}"><b>${esc(k)}</b>${got.has(k) ? esc(v.e) : '?'}</button>`).join('');
}
nbList.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b && got.has(b.dataset.k)) say(b.dataset.k); });
$('#nb-open').addEventListener('click', () => { nbList.hidden = !nbList.hidden; $('#nb-open').setAttribute('aria-expanded', String(!nbList.hidden)); nb.classList.toggle('open', !nbList.hidden); if (!nbList.hidden) nbListDraw(); nbScroll(); });
let flashT;
function collect(ko, quiet) {
  const v = VOCAB.get(ko); if (!v) return;
  const fresh = !got.has(ko); got.add(ko); nbSave(); nbRender(fresh);
  if (fresh && !quiet) { $('#nb-last').innerHTML = `New: <b>${esc(ko)}</b> · ${esc(v.e)}`; nb.classList.add('flash'); clearTimeout(flashT); flashT = setTimeout(() => nb.classList.remove('flash'), 2600); }
}
function popAt(el, ko, r, e) {
  const p = $('#pop'), rc = el.getBoundingClientRect();
  p.innerHTML = `<b>${esc(ko)}</b><span class="pr">${esc(r)}</span><span class="pe">${esc(e)}</span>`; p.hidden = false; p.style.transform = ''; p.style.bottom = 'auto';
  const pw = Math.min(260, p.offsetWidth || 220); p.style.left = clamp(rc.left + rc.width / 2 - pw / 2, 10, innerWidth - pw - 10) + 'px';
  p.style.top = (rc.top > 120 ? rc.top - p.offsetHeight - 10 : rc.bottom + 10) + 'px';
  clearTimeout(toastT); toastT = setTimeout(() => { p.hidden = true; }, 2600);
}
$$('.kw').forEach(el => {
  el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('title', `${el.dataset.r}: ${el.dataset.e}`);
  const go = () => { const ko = el.textContent.trim(); say(ko); popAt(el, ko, el.dataset.r, el.dataset.e); collect(ko); };
  el.addEventListener('click', go); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
});
addEventListener('scroll', () => { if (!$('#pop').hidden && !$('#pop').style.bottom.includes('px')) $('#pop').hidden = true; }, { passive: true });
nbRender();
// day counter from sections, and dim the notebook over figures so it never covers controls
const days = $$('section[data-day]');
function nbScroll() {
  const mid = innerHeight * .5; let d = 1; days.forEach(s => { if (s.getBoundingClientRect().top < mid) d = +s.dataset.day; });
  const lbl = d >= 365 ? `Riya · Year ${d >= 700 ? 2 : 1}${d >= 700 ? ', month 10' : ''}` : `Riya · Day ${d}`;
  const nd = $('#nb-day'); if (nd.textContent !== lbl) nd.textContent = lbl;
  const past = scrollY > hero.offsetHeight * .8; nb.hidden = !past;
  let over = false; if (innerWidth > 760) { const r = nb.getBoundingClientRect(); $$('.fig, .tbl-wrap, .quiz-wrap, .story-card, .split, .photo.wide, .terms, .order, .callout').forEach(f => { const q = f.getBoundingClientRect(); if (q.top < r.bottom && q.bottom > r.top && q.right > r.left) over = true; }); }
  nb.classList.toggle('dim', over && nbList.hidden);
}

let lastY = 0;
function onScroll() { const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight; prog.style.width = (h > 0 ? y / h * 100 : 0) + '%'; mast.classList.toggle('solid', y > hh - 80); if (y > hh && y > lastY + 4) mast.classList.add('hide'); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y; const mid = innerHeight * .45; let ci = -1; tocItems.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) ci = i; }); tocLinks.forEach((a, i) => a.classList.toggle('cur', i === ci)); nbScroll(); }
addEventListener('scroll', onScroll, { passive: true }); onScroll();
$$('.prose > p, .prose > h3, .photo, .pcard, .fig, .terms > div, .order li, .callout, .story-card, .tbl-wrap, .formula').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .04 });
$$('.rv').forEach(el => io.observe(el));
const lb = $('#lightbox');
$$('.zoomable img').forEach(img => img.addEventListener('click', () => { $('img', lb).src = img.src; $('p', lb).textContent = (img.closest('figure').querySelector('figcaption')?.textContent || '').replace('Tap to enlarge', '').trim(); lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true);
addEventListener('keydown', e => { if (e.key === 'Escape') { lb.hidden = true; closeToc(); } });

/* ════ hero: jamo fly in and click together into syllable blocks ════ */
(() => {
  const cv = $('#herocanvas'); if (!cv) return; const c = cv.getContext('2d'); let W = 0, H = 0;
  const WORDS = [['안녕하세요', 'annyeonghaseyo · hello'], ['한국어', 'hangugeo · Korean'], ['괜찮아', 'gwaenchana · it’s okay'], ['화이팅', 'hwaiting · you can do it'], ['대박', 'daebak · awesome'], ['회식', 'hoesik · team dinner']];
  const VERT = new Set([0, 1, 2, 3, 4, 5, 6, 7, 20]);
  const r = seeded(43); let parts = [], wi = 0, phase = 0, pt = 0, sz = 80, blocks = [], mx = -999, my = -999;
  const dust = Array.from({ length: 40 }, () => ({ x: r(), y: r(), g: (r() < .5 ? L : V)[Math.floor(r() * 14)], s: .5 + r(), v: .004 + r() * .01 }));
  function size() { const dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); build(); }
  function build() {
    const [w] = WORDS[wi], sm = W < 760, chars = [...w];
    const hin = $('.hero-in'), room = hin ? hin.offsetTop - 70 - 50 : H * .3; // space above the title block
    let x0, y0;
    if (!sm && room < 80) { // no room on top: use the empty band right of the deck
      const deck = $('.hero .deck'), dr = deck ? deck.offsetLeft + deck.offsetWidth + (hin ? hin.offsetLeft : 0) + 30 : W * .55;
      sz = clamp((W * .97 - dr) / chars.length, 40, 104); x0 = W * .97 - sz * chars.length;
      y0 = (hin ? hin.offsetTop + (deck ? deck.offsetTop : H * .5) : H * .55) - 10;
    } else {
      sz = sm ? Math.min(W * .9 / chars.length, 74) : Math.min(W * .48 / chars.length, 118);
      sz = Math.max(34, Math.min(sz, room));
      x0 = sm ? (W - sz * chars.length) / 2 : W * .97 - sz * chars.length; y0 = Math.max(70, Math.min(sm ? H * .14 : H * .16, 70 + (room - sz) * .5));
    }
    blocks = chars.map((ch, i) => ({ ch, x: x0 + i * sz, y: y0 }));
    parts = [];
    blocks.forEach((b, i) => {
      const [l, v, t] = dec(b.ch), vert = VERT.has(v), s = sz;
      const pos = [];
      if (vert) { pos.push([L[l], b.x + s * .3, b.y + (t ? s * .32 : s * .5), s * .52]); pos.push([V[v], b.x + s * .72, b.y + (t ? s * .32 : s * .5), s * .52]); }
      else { pos.push([L[l], b.x + s * .5, b.y + (t ? s * .24 : s * .32), s * .46]); pos.push([V[v], b.x + s * .5, b.y + (t ? s * .5 : s * .66), s * .5]); }
      if (t) pos.push([T[t], b.x + s * .5, b.y + s * .78, s * .38]);
      pos.forEach(([g, tx, ty, fs], k) => { const a = r() * TAU, d = Math.max(W, H) * (.35 + r() * .4); parts.push({ g, tx, ty, fs, x: tx + Math.cos(a) * d, y: ty + Math.sin(a) * d, sx: 0, sy: 0, delay: i * .18 + k * .06, col: k === 0 ? C.p : k === 1 ? C.j : C.y }); });
      parts.forEach(p => { p.sx = p.x; p.sy = p.y; });
    });
    phase = 0; pt = 0;
  }
  cv.parentElement.addEventListener('pointermove', e => { const rc = cv.getBoundingClientRect(); mx = e.clientX - rc.left; my = e.clientY - rc.top; });
  cv.parentElement.addEventListener('pointerleave', () => { mx = my = -999; });
  function draw(t, dt) {
    c.clearRect(0, 0, W, H);
    // wongoji grid, faint
    const g = Math.max(30, sz * .5); c.strokeStyle = 'rgba(255,148,102,.07)'; c.lineWidth = 1; c.beginPath();
    for (let x = (W % g) / 2; x < W; x += g) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = 0; y < H; y += g) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
    // drifting dust jamo
    c.textAlign = 'center'; c.textBaseline = 'middle';
    dust.forEach(d => { d.y -= d.v * dt * 3; if (d.y < -.05) { d.y = 1.05; d.x = Math.random(); } c.font = fnt(500, 16 + d.s * 22); c.fillStyle = 'rgba(159,186,176,.12)'; c.fillText(d.g, d.x * W, d.y * H); });
    pt += dt; const T0 = 1.6 + blocks.length * .18;
    if (phase === 0 && pt > T0 + 2.6) { phase = 1; pt = 0; parts.forEach(p => { const a = Math.random() * TAU; p.vx = Math.cos(a) * (200 + Math.random() * 300); p.vy = Math.sin(a) * (200 + Math.random() * 300) - 80; }); }
    if (phase === 1 && pt > 1.1) { wi = (wi + 1) % WORDS.length; build(); }
    // block outlines
    const asm = phase === 0 ? clamp((pt - T0 + .4) / .6, 0, 1) : 1 - clamp(pt / .4, 0, 1);
    blocks.forEach(b => { c.strokeStyle = `rgba(255,148,102,${.18 + .25 * asm})`; c.lineWidth = 1.5; c.strokeRect(b.x + 3, b.y + 3, sz - 6, sz - 6); });
    // the jamo
    parts.forEach(p => {
      if (phase === 0) {
        const k = clamp((pt - p.delay) / 1.2, 0, 1), e = ease(k);
        p.x = lerp(p.sx, p.tx, e); p.y = lerp(p.sy, p.ty, e);
        if (mx > -900 && k >= 1) { const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy); if (d < 90) { const f = (90 - d) / 90 * 22; p.x += dx / (d || 1) * f; p.y += dy / (d || 1) * f; } }
      } else { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; }
      const al = phase === 0 ? 1 - asm * .85 : clamp(1 - pt, 0, 1);
      c.globalAlpha = al; c.font = fnt(700, p.fs); c.fillStyle = p.col; c.fillText(p.g, p.x, p.y); c.globalAlpha = 1;
    });
    // the finished syllables
    if (asm > 0) { c.globalAlpha = asm; c.font = fnt(700, sz * .84); c.fillStyle = C.ink; blocks.forEach(b => c.fillText(b.ch, b.x + sz / 2, b.y + sz * .54)); c.globalAlpha = 1;
      const last = blocks[blocks.length - 1]; c.globalAlpha = asm; c.font = fnt(700, Math.max(15, sz * .2), F.hand); c.fillStyle = C.k; c.textAlign = 'right'; c.fillText(WORDS[wi][1], last.x + sz - 4, last.y + sz + Math.max(18, sz * .24)); c.textAlign = 'center'; c.globalAlpha = 1; }
    c.textBaseline = 'alphabetic';
  }
  size(); addEventListener('resize', size); if (document.fonts) document.fonts.ready.then(size);
  if (RM) { phase = 0; pt = 99; draw(0, 0); return; }
  loop(hero, (t, dt) => { if (W !== cv.clientWidth || H !== cv.clientHeight) size(); draw(t, dt); });
  draw(0, 0);
})();

/* ════ FIG 1 · hours timeline ════ */
(() => {
  const o = mk('hourscv', { mh: 460 }), rm = $('#r-min'), rd = $('#r-dw'), rk = $('#r-kd'), out = $('#hours-read'); if (!rm) return;
  const MS = [[10, 'Read Hangeul', 'Hangeul'], [200, 'TOPIK 1 · café Korean', 'TOPIK 1'], [400, 'TOPIK 2 · everyday chats', 'TOPIK 2'], [600, 'TOPIK 3 · real conversations', 'TOPIK 3'], [800, 'TOPIK 4 · working Korean', 'TOPIK 4'], [1200, 'TOPIK 5 · fluent at work', 'TOPIK 5'], [2200, 'FSI pro level', 'FSI']];
  const fy = y => y < 1 ? Math.max(1, Math.round(y * 12)) + ' mo' : y.toFixed(1) + ' yrs';
  o.draw = () => {
    const { c, W, H, sm } = o, mn = +rm.value, dw = +rd.value, kd = +rk.value;
    $('#o-min').textContent = mn + ' min'; $('#o-dw').textContent = dw + ' d'; $('#o-kd').textContent = kd + ' min';
    const wk = (mn * dw + kd * 7 * .5) / 60, yrs = h => h / wk / 52;
    c.clearRect(0, 0, W, H);
    const MAX = 6, cols = [C.s, C.j, C.j, C.y, C.p, C.k, C.k];
    if (!sm) {
      const X0 = 40, X1 = W - 40, Y = H * .52, sx = y => X0 + Math.min(y, MAX) / MAX * (X1 - X0);
      c.font = fnt(500, 11.5, F.mono); c.fillStyle = C.ax; c.textAlign = 'center';
      for (let y = 0; y <= MAX; y++) { const x = sx(y); c.strokeStyle = C.grid; c.beginPath(); c.moveTo(x, 30); c.lineTo(x, H - 34); c.stroke(); c.fillText(y === 0 ? 'today' : y + (y === 1 ? ' year' : ' years'), x, H - 14); }
      c.lineCap = 'round'; c.strokeStyle = C.line; c.lineWidth = 12; c.beginPath(); c.moveTo(X0, Y); c.lineTo(X1, Y); c.stroke();
      const reach = MS.filter(m => yrs(m[0]) <= MAX);
      const xe = sx(yrs(MS[MS.length - 1][0])); const grad = c.createLinearGradient(X0, 0, X1, 0); grad.addColorStop(0, C.j); grad.addColorStop(1, C.p);
      c.strokeStyle = grad; c.lineWidth = 12; c.beginPath(); c.moveTo(X0, Y); c.lineTo(Math.min(xe, X1), Y); c.stroke();
      let lastX = [-999, -999];
      MS.forEach((m, i) => {
        const y = yrs(m[0]), off = y > MAX, x = off ? X1 : sx(y), up = i % 2 === 0;
        if (!off) { c.fillStyle = '#fff'; c.strokeStyle = cols[i]; c.lineWidth = 4; c.beginPath(); c.arc(x, Y, 10, 0, TAU); c.fill(); c.stroke(); }
        const ly = up ? Y - 34 - (Math.abs(x - lastX[0]) < 150 ? 34 : 0) : Y + 46 + (Math.abs(x - lastX[1]) < 150 ? 34 : 0);
        if (!off) { c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, Y + (up ? -12 : 12)); c.lineTo(x, ly + (up ? 6 : -16)); c.stroke(); }
        const txt = off ? `${m[2]} → ${fy(y)}` : `${m[2]} · ${fy(y)}`;
        if (!off || i === reach.length) label(c, txt, x, ly, cols[i], x > W - 140 ? 'right' : x < 120 ? 'left' : 'center');
        if (up) lastX[0] = x; else lastX[1] = x;
      });
    } else {
      // phones: a vertical subway line
      const X = 34, Y0 = 26, Y1 = H - 20, sy = y => Y0 + Math.min(y, MAX) / MAX * (Y1 - Y0);
      c.lineCap = 'round'; c.strokeStyle = C.line; c.lineWidth = 10; c.beginPath(); c.moveTo(X, Y0); c.lineTo(X, Y1); c.stroke();
      c.font = fnt(500, 10.5, F.mono); c.fillStyle = C.ax; c.textAlign = 'right';
      for (let y = 0; y <= MAX; y++) { const yy = sy(y); c.strokeStyle = C.grid; c.lineWidth = 1; c.beginPath(); c.moveTo(X + 14, yy); c.lineTo(W - 8, yy); c.stroke(); c.textAlign = 'right'; c.fillText(y ? y + 'y' : '0', W - 8, yy - 4); }
      let lastY = -99;
      MS.forEach((m, i) => { const y = yrs(m[0]), off = y > MAX, yy = off ? Y1 : sy(y); if (!off) { c.fillStyle = '#fff'; c.strokeStyle = cols[i]; c.lineWidth = 3; c.beginPath(); c.arc(X, yy, 8, 0, TAU); c.fill(); c.stroke(); }
        let ly = Math.max(yy + 5, lastY + 24); if (off && i > 0 && yrs(MS[i - 1][0]) > MAX) return; lastY = ly;
        label(c, off ? `${m[2]} → ${fy(y)}` : `${m[1]} · ${fy(y)}`, X + 18, ly, cols[i], 'left', 'rgba(14,31,29,.92)', 11.5); });
    }
    const t3 = yrs(600), t4 = yrs(800);
    out.innerHTML = `That's <b>${wk.toFixed(1)} hours a week</b>. Real conversations (TOPIK 3, ~600 h) in about <b>${fy(t3)}</b>; working Korean (TOPIK 4, ~800 h) in about <b>${fy(t4)}</b>. ${mn < 30 ? 'Short daily sessions still beat weekend marathons, but this pace is a long road.' : wk >= 9 ? 'That’s Riya’s pace: serious, but it fits around a job.' : 'Adding even 15 minutes a day pulls these dates in by months.'}`;
  };
  [rm, rd, rk].forEach(x => x.addEventListener('input', o.draw)); rk.value = 60; o.draw();
})();

/* ════ FIG 2 · TOPIK ladder ════ */
(() => {
  const el = $('#ladder'), out = $('#ladder-read'); if (!el) return;
  const LV = [
    { t: 'Survival', p: 'TOPIK I · 80+ of 200', h: '~200 h', can: 'Greet people, introduce yourself, order food, buy things, ask prices and read simple signs. Slow, short sentences about yourself.', ko: '아메리카노 한 잔 주세요.', en: 'One americano, please.', un: 'Travel without pointing at menus; a first line on your CV.' },
    { t: 'Everyday', p: 'TOPIK I · 140+ of 200', h: '~400 h', can: 'Talk about your day, weekend and plans; use the bank, the post office and the phone for simple things; follow slow, clear speech.', ko: '주말에 친구랑 영화를 봤어요.', en: 'I watched a film with a friend at the weekend.', un: 'Real small talk with exchange partners; easy vlogs and kids’ shows.' },
    { t: 'Social', p: 'TOPIK II · 120+ of 300', h: '~600 h', can: 'Get through daily life without difficulty, keep up friendships, and follow familiar topics in conversation and in easy dramas with Korean subtitles.', ko: '자막 없이 드라마를 보려고 공부하고 있어요.', en: 'I’m studying so I can watch dramas without subtitles.', un: 'Many Korean universities ask for level 3; "Korean is a plus" jobs start calling back.' },
    { t: 'Working', p: 'TOPIK II · 150+ of 300', h: '~800 h', can: 'Handle public services and social situations, understand most news in simple form, and do general office work: meetings, emails, colleagues.', ko: '이번 캠페인의 목표는 20대 고객을 늘리는 것입니다.', en: 'This campaign’s goal is to grow our customers in their twenties.', un: 'The line most Korean-company job ads draw for roles that use Korean daily.', work: 1 },
    { t: 'Professional', p: 'TOPIK II · 190+ of 300', h: '~1,200 h', can: 'Work in your professional field, follow topics like politics and economics, and adjust tone between formal and informal with ease.', ko: '시장 조사 결과를 바탕으로 예산을 다시 검토하겠습니다.', en: 'We’ll review the budget again based on the market research.', un: 'Posts in Seoul; client-facing work in Korean.', work: 1 },
    { t: 'Near-native', p: 'TOPIK II · 230+ of 300', h: '~2,200 h', can: 'Research and work with ease, with only small slips; understand nuance, jokes and indirect speech. Roughly the FSI’s professional target.', ko: '소비자 반응이 예상보다 훨씬 긍정적이어서 고무적입니다.', en: 'It’s encouraging that consumer response was far more positive than expected.', un: 'Translator, interpreter and senior bilingual roles.', work: 1 }];
  el.innerHTML = `<div class="rungs">${LV.map((l, i) => `<button type="button" data-i="${i}" class="${l.work ? 'work' : ''}"><i>${i + 1}</i><span>${l.t}</span><small>${l.h}</small></button>`).join('')}</div><div class="rung-card" id="rung-card"></div>`;
  const show = i => { const l = LV[i]; $$('.rungs button', el).forEach(b => b.classList.toggle('on', +b.dataset.i === i));
    $('#rung-card').innerHTML = `<h4>Level ${i + 1} · ${l.t}</h4><span class="tag">${l.p}</span><span class="tag" style="background:var(--ny)">${l.h}</span><p>${l.can}</p><div class="eg"><span class="say-eg" style="cursor:pointer" title="Hear it">🔊 ${l.ko}</span><small>${rom(l.ko)}<br>${l.en}</small></div><p><b style="color:var(--np)">Unlocks:</b> ${l.un}</p>`;
    $('.say-eg', el).addEventListener('click', () => say(l.ko));
    out.innerHTML = i < 3 ? `Level ${i + 1} is about <b>${l.h.replace('~', '')}</b> of study. ${i === 2 ? 'Riya’s first big milestone: about 15 months at her pace.' : 'You reach it faster than you think.'}` : `Level ${i + 1}: <b>${l.h.replace('~', '')}</b>. ${i === 3 ? 'This is the rung most job ads ask for, and Riya’s target.' : 'Most learners only get here after living or working in Korean.'}`; };
  el.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) show(+b.dataset.i); });
  show(3);
})();

/* ════ FIG 3 · Sejong's letter factory ════ */
(() => {
  const o = mk('faccv', { mh: 300 }), fam = $('#fac-fam'), note = $('#fac-note'), out = $('#fac-read'); if (!fam) return;
  const FAM = [
    { base: 'ㄱ', part: 'tongue back', d: 'The back of the tongue rises to touch the soft palate. Seen from the side, the tongue makes the shape ㄱ.', fam: [['ㄱ', 'g/k'], ['ㅋ', 'k (puff)'], ['ㄲ', 'kk (tight)']] },
    { base: 'ㄴ', part: 'tongue tip', d: 'The tip of the tongue touches the ridge behind the upper teeth, making the shape ㄴ.', fam: [['ㄴ', 'n'], ['ㄷ', 'd/t'], ['ㅌ', 't (puff)'], ['ㄸ', 'tt (tight)'], ['ㄹ', 'r/l']] },
    { base: 'ㅁ', part: 'lips', d: 'The closed mouth, drawn as a square. Sounds made with both lips.', fam: [['ㅁ', 'm'], ['ㅂ', 'b/p'], ['ㅍ', 'p (puff)'], ['ㅃ', 'pp (tight)']] },
    { base: 'ㅅ', part: 'teeth', d: 'A tooth. Air hisses past the teeth for s, and the family grows towards j and ch.', fam: [['ㅅ', 's'], ['ㅈ', 'j'], ['ㅊ', 'ch (puff)'], ['ㅆ', 'ss (tight)'], ['ㅉ', 'jj (tight)']] },
    { base: 'ㅇ', part: 'throat', d: 'The round, open throat. Silent at the start of a block, "ng" at the end.', fam: [['ㅇ', 'silent / ng'], ['ㅎ', 'h']] }];
  let fi = 0, si = 0;
  function show() {
    const f = FAM[fi];
    fam.innerHTML = f.fam.map((x, i) => `${i ? '<span class="arr">→</span>' : ''}<button type="button" data-i="${i}" class="${i === si ? 'on' : ''}">${x[0]}<small>${x[1]}</small></button>`).join('');
    note.textContent = f.d;
    const cur = f.fam[si];
    out.innerHTML = si === 0 ? `<b>${f.base}</b> draws the ${f.part}. Tap the next letter in the family to add a stroke.` : `<b>${cur[0]}</b> (${cur[1]}) is ${f.base} with ${cur[0] === 'ㄹ' ? 'a different stroke: Sejong’s scholars made it a variant of the same tongue-tip family' : /tight/.test(cur[1]) ? 'its shape doubled: doubled letters are the tense, tight sounds' : 'an extra stroke: more strokes mean a stronger, breathier sound'}. Same place in the mouth, ${si} step${si > 1 ? 's' : ''} from ${f.base}.`;
    o.draw();
  }
  o.draw = () => {
    const { c, W, H } = o; c.clearRect(0, 0, W, H);
    const s = Math.min(W * .62, H * 1.05), ox = W * .04, oy = (H - s * .95) / 2 + 4, P = (x, y) => [ox + x * s, oy + y * s];
    const line = (pts, col, w, fill) => { c.beginPath(); pts.forEach(([x, y], i) => { const [a, b] = P(x, y); i ? c.lineTo(a, b) : c.moveTo(a, b); }); if (fill) { c.fillStyle = fill; c.fill(); } if (col) { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } };
    const curve = (seg, col, w) => { c.beginPath(); const [a, b] = P(seg[0][0], seg[0][1]); c.moveTo(a, b); for (let i = 1; i < seg.length; i += 3) { const p1 = P(...seg[i]), p2 = P(...seg[i + 1]), p3 = P(...seg[i + 2]); c.bezierCurveTo(p1[0], p1[1], p2[0], p2[1], p3[0], p3[1]); } c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
    const dim = 'rgba(246,241,227,.35)', hot = C.p, f = FAM[fi];
    // head profile facing left
    curve([[.62, .04], [.42, .02], [.3, .1], [.3, .24], [.3, .3], [.22, .33], [.18, .4], [.22, .42], [.26, .42], [.26, .44], [.21, .47], [.2, .5], [.22, .53], [.2, .55], [.21, .58], [.23, .61], [.23, .67], [.28, .74], [.36, .74], [.4, .74], [.42, .8], [.42, .95]], dim, 2.5);
    curve([[.62, .04], [.85, .06], [.95, .3], [.88, .5], [.84, .6], [.7, .66], [.68, .95]], dim, 2.5);
    // palate
    curve([[.28, .47], [.34, .4], [.46, .38], [.56, .42], [.6, .44], [.63, .47], [.63, .51]], fi === 0 ? hot : dim, fi === 0 ? 4 : 2);
    // throat tube
    curve([[.63, .51], [.62, .62], [.63, .78], [.62, .95]], fi === 4 ? hot : dim, fi === 4 ? 4 : 2);
    curve([[.55, .66], [.55, .78], [.55, .86], [.54, .95]], dim, 2);
    // teeth
    const th = fi === 3; c.fillStyle = th ? hot : dim; let [tx, ty] = P(.255, .455); c.fillRect(tx, ty, s * .03, s * .045); [tx, ty] = P(.255, .545); c.fillRect(tx, ty, s * .03, s * .04);
    // lips
    curve([[.22, .48], [.2, .5], [.2, .52], [.215, .535]], fi === 2 ? hot : dim, fi === 2 ? 6 : 2);
    // tongue (shape depends on the family)
    const tongue = fi === 0 ? [[.29, .57], [.38, .54], [.48, .52], [.56, .45], [.6, .44], [.6, .56], [.58, .64]] : fi === 1 ? [[.3, .46], [.33, .5], [.36, .56], [.44, .57], [.5, .57], [.56, .58], [.56, .66]] : [[.29, .57], [.36, .52], [.48, .5], [.54, .53], [.58, .56], [.58, .6], [.57, .66]];
    curve(tongue, fi === 0 || fi === 1 ? hot : 'rgba(255,156,194,.6)', fi < 2 ? 6 : 4);
    if (fi === 4) { const [a, b] = P(.585, .58); c.strokeStyle = hot; c.lineWidth = 3; c.beginPath(); c.arc(a, b, s * .045, 0, TAU); c.stroke(); }
    // airflow dots for the current letter
    const cur = f.fam[si], puff = /puff/.test(cur[1]), tight = /tight/.test(cur[1]);
    if (puff) { c.fillStyle = C.s; for (let k = 0; k < 6; k++) { const [a, b] = P(.16 - k * .025, .5 + (k % 2 ? .015 : -.015)); c.beginPath(); c.arc(a, b, 3 + k * .5, 0, TAU); c.fill(); } }
    if (tight) { c.strokeStyle = C.y; c.lineWidth = 2; for (let k = 0; k < 3; k++) { const [a, b] = P(.67 + k * .03, .58); c.beginPath(); c.moveTo(a, b - 10); c.lineTo(a, b + 10); c.stroke(); } }
    // the letter itself, big
    const lx = Math.min(W - 70, ox + s * 1.0 + 40), ly = H * .5;
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = fnt(700, Math.min(150, W * .2)); c.fillStyle = hot; c.fillText(cur[0], lx, ly);
    c.font = fnt(600, 14); c.fillStyle = C.ax; c.fillText(f.part, lx, ly + Math.min(90, W * .12)); c.textBaseline = 'alphabetic';
  };
  segs('fac-tabs', v => { fi = +v; si = 0; show(); });
  fam.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (!b) return; si = +b.dataset.i; show(); say(FAM[fi].fam[si][0] === 'ㅇ' ? '아' : comp(L.indexOf(FAM[fi].fam[si][0]), 0)); });
  show();
})();

/* ════ FIG 4 · block builder ════ */
(() => {
  const big = $('#blk-big'), romEl = $('#blk-rom'), out = $('#blk-read'); if (!big) return;
  const TF = [0, 1, 4, 7, 8, 16, 17, 19, 21, 22, 23, 24, 25, 26, 27, 2, 20];
  let l = 18, v = 0, t = 4;
  $('#blk-l').innerHTML = L.map((x, i) => `<button type="button" data-i="${i}">${x}<small>${LR[i] || '–'}</small></button>`).join('');
  $('#blk-v').innerHTML = V.map((x, i) => `<button type="button" data-i="${i}">${x}<small>${VR[i]}</small></button>`).join('');
  $('#blk-t').innerHTML = TF.map(i => `<button type="button" data-i="${i}">${i ? T[i] : '∅'}<small>${i ? TR[i] : 'none'}</small></button>`).join('');
  const VERT = new Set([0, 1, 2, 3, 4, 5, 6, 7, 20]);
  function show(sp) {
    const s = comp(l, v, t); big.textContent = s; romEl.textContent = rom(s);
    [['#blk-l', l], ['#blk-v', v], ['#blk-t', t]].forEach(([id, k]) => $$(id + ' button').forEach(b => b.classList.toggle('on', +b.dataset.i === k)));
    const where = VERT.has(v) ? 'to the <b>right</b> of the consonant (it’s a tall vowel)' : [8, 12, 13, 17, 18].includes(v) ? '<b>under</b> the consonant (it’s a flat vowel)' : 'both under and to the right (it’s a combined vowel)';
    const fin = t ? ` The final ${T[t]} sits at the bottom${TR[t] !== { 1: 'k', 4: 'n', 7: 't', 8: 'l', 16: 'm', 17: 'p', 21: 'ng' }[t] ? `, and at the end of a syllable it’s pronounced <b>${TR[t]}</b>: Korean finals only have seven sounds (k, n, t, l, m, p, ng)` : ''}.` : '';
    const known = { '밥': 'rice / meal', '물': 'water', '김': 'Kim (and seaweed!)', '한': 'one / Korea’s han', '눈': 'eye, or snow', '말': 'speech, or horse', '집': 'house', '빵': 'bread', '돈': 'money', '꿈': 'dream', '술': 'alcohol', '책': 'book', '산': 'mountain', '강': 'river', '봄': 'spring', '달': 'moon', '별': 'star', '불': 'fire', '닭': 'chicken', '삶': 'life', '차': 'tea, or car', '나': 'I (casual)', '너': 'you (casual)', '네': 'yes', '왜': 'why?', '뭐': 'what?', '밤': 'night', '맛': 'taste', '옷': 'clothes', '꽃': 'flower', '방': 'room', '문': 'door' }[s];
    out.innerHTML = `${L[l]} + ${V[v]}${t ? ' + ' + T[t] : ''} = <b>${s}</b> (${rom(s)}). The vowel goes ${where}.${fin}${known ? ` <span class="g">${s} is a real word: “${known}”.</span>` : ''}`;
    if (sp) say(s, .7);
  }
  ['#blk-l', '#blk-v', '#blk-t'].forEach((id, k) => $(id).addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (!b) return; const i = +b.dataset.i; if (k === 0) l = i; else if (k === 1) v = i; else t = i; show(); }));
  $('#blk-say').addEventListener('click', () => show(true));
  show();
})();

/* ════ FIG 5 · café menu reading game ════ */
(() => {
  const el = $('#menu'), out = $('#menu-read'); if (!el) return;
  const W5 = [['커피', 'coffee'], ['케이크', 'cake'], ['아이스크림', 'ice cream'], ['샌드위치', 'sandwich'], ['주스', 'juice'], ['피자', 'pizza'], ['햄버거', 'hamburger'], ['치즈', 'cheese'], ['바나나', 'banana'], ['아메리카노', 'americano'], ['라테', 'latte'], ['콜라', 'cola'], ['쿠키', 'cookie'], ['와플', 'waffle'], ['토스트', 'toast'], ['도넛', 'doughnut'], ['초콜릿', 'chocolate'], ['레몬', 'lemon']];
  let r = seeded(7), deck, q, score, done;
  const letters = w => [...w].map(ch => { const [l, v, t] = dec(ch); return [L[l], V[v], t ? T[t] : ''].filter(Boolean).map(j => j + '=' + (j === 'ㅇ' && !t ? '∅' : (L.includes(j) && j !== T[t] ? (LR[L.indexOf(j)] || '∅') : V.includes(j) ? VR[V.indexOf(j)] : TR[T.indexOf(j)]))).join(' '); }).join(' | ');
  function start() { deck = shuffle(W5, r).slice(0, 10); q = 0; score = 0; ask(); }
  function ask() {
    if (q >= deck.length) { el.innerHTML = `<div class="menu-top">오늘의 메뉴 <small>today’s menu</small></div><div class="mw">${score}/10</div><div class="mw-hint">${score >= 8 ? '대박! You can read Hangeul.' : score >= 5 ? 'Good: a few more days of practice and these will be instant.' : 'Keep going: re-read Chapter 4 and try again.'}</div><div class="mrow"><button type="button" class="btn sm" id="m-again">New menu</button></div>`; $('#m-again').addEventListener('click', start); out.innerHTML = `You read <b>${score} of 10</b> loanwords. Every one of them is a word you can now spot on a Seoul menu.`; return; }
    const [ko, en] = deck[q], opts = shuffle([en, ...shuffle(W5.filter(w => w[1] !== en), r).slice(0, 3).map(w => w[1])], r); done = false;
    el.innerHTML = `<div class="menu-top">오늘의 메뉴 <small>today’s menu · ${q + 1}/10 · score ${score}</small></div><div class="mw">${ko}</div><div class="mw-hint" id="m-hint"></div><div class="mopts">${opts.map(x => `<button type="button" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div><div class="mrow"><button type="button" class="btn ghost sm" id="m-hb">Hint: letter by letter</button><button type="button" class="btn ghost sm" id="m-say">🔊</button></div>`;
    $('#m-hb').addEventListener('click', () => { $('#m-hint').textContent = letters(ko); });
    $('#m-say').addEventListener('click', () => say(ko));
    $$('.mopts button', el).forEach(b => b.addEventListener('click', () => { if (done) return; done = true; const ok = b.dataset.v === en; if (ok) score++; b.classList.add(ok ? 'right' : 'wrong'); $$('.mopts button', el).forEach(x => { x.disabled = true; if (x.dataset.v === en) x.classList.add('right'); }); $('#m-hint').textContent = rom(ko); say(ko);
      out.innerHTML = ok ? `<span class="g">맞아요!</span> ${ko} = <b>${rom(ko)}</b> = ${en}.` : `Not quite: ${ko} is <b>${rom(ko)}</b>, ${en}. ${/ㅍ|ㅋ|ㅌ/.test(letters(ko)) ? 'Remember: Korean has no f, and English sounds often get an extra “eu”.' : ''}`;
      setTimeout(() => { q++; ask(); }, 1500); }));
  }
  out.innerHTML = 'Ten words from a Korean café board. Sound them out.'; start();
})();

/* ════ FIG 6 · word order in three languages ════ */
(() => {
  const el = $('#ord'), out = $('#ord-read'); if (!el) return;
  const S = [
    { en: [['I', 'S'], ['eat', 'V'], ['rice', 'O']], hi: [['मैं', 'S'], ['चावल', 'O'], ['खाती हूँ', 'V']], ko: [['저', 'S', '는'], ['밥', 'O', '을'], ['먹어요', 'V']], hr: 'main chaawal khaati hoon', note: 'Hindi and Korean both end on the verb. English puts it in the middle.' },
    { en: [['I', 'S'], ['study', 'V'], ['Korean', 'O']], hi: [['मैं', 'S'], ['कोरियन', 'O'], ['पढ़ती हूँ', 'V']], ko: [['저', 'S', '는'], ['한국어', 'O', '를'], ['공부해요', 'V']], hr: 'main koriyan padhti hoon', note: '공부해요 is 공부 (study) + 해요 (do). Hindi does the same trick: <i>padhaai karna</i>.' },
    { en: [['I', 'S'], ['go', 'V'], ['to Seoul', 'P']], hi: [['मैं', 'S'], ['सियोल', 'P'], ['जाती हूँ', 'V']], ko: [['저', 'S', '는'], ['서울', 'P', '에'], ['가요', 'V']], hr: 'main siyol jaati hoon', note: 'English uses a preposition (<i>to</i> Seoul). Korean uses a postposition, a tag after the noun: 서울<b>에</b>.' },
    { en: [['I', 'S'], ['drink', 'V'], ['coffee', 'O'], ['at a café', 'P']], hi: [['मैं', 'S'], ['कैफ़े', 'P', 'में'], ['कॉफ़ी', 'O'], ['पीती हूँ', 'V']], ko: [['저', 'S', '는'], ['카페', 'P', '에서'], ['커피', 'O', '를'], ['마셔요', 'V']], hr: 'main kaife mein kofi peeti hoon', note: 'Box for box: कैफ़े <b>में</b> = 카페<b>에서</b>. Same order, same tag after the noun.' },
    { en: [['I', 'S'], ['gave', 'V'], ['a friend', 'I'], ['a gift', 'O']], hi: [['मैं', 'S', 'ने'], ['दोस्त', 'I', 'को'], ['तोहफ़ा', 'O'], ['दिया', 'V']], ko: [['저', 'S', '는'], ['친구', 'I', '한테'], ['선물', 'O', '을'], ['줬어요', 'V']], hr: 'maine dost ko tohfa diya', note: 'दोस्त <b>को</b> = 친구<b>한테</b>, "to a friend". Hindi speakers already think in tags.' }];
  const row = (lab, items, sub) => `<div class="ord-row"><span>${lab}</span><div class="ord-chips">${items.map((w, i) => `<span class="chip ${w[1]}" style="animation-delay:${i * 90}ms">${esc(w[0])}${w[2] ? `<sub>${w[2]}</sub>` : ''}</span>`).join('')}</div></div>${sub ? `<div class="ord-row"><span></span><div style="font:500 13.5px var(--mono);color:var(--nmute)">${sub}</div></div>` : ''}`;
  let cur = 0;
  function show(i) { cur = i; const s = S[i], ko = s.ko.map(w => w[0] + (w[2] || '')).join(' ');
    el.innerHTML = row('English', s.en) + row('हिन्दी', s.hi, s.hr) + row('한국어', s.ko, rom(ko)) + `<div class="ord-legend"><span><i style="background:var(--ns)"></i>who</span><span><i style="background:var(--ny)"></i>what</span><span><i style="background:#b9a6ff"></i>to whom</span><span><i style="background:var(--nk)"></i>where</span><span><i style="background:var(--np)"></i>the action</span><span><i style="background:#333;outline:1px solid #888"></i>dark tag = particle / postposition</span></div>`;
    
    out.innerHTML = `${s.note} Korean: <b>${ko}</b>`; }
  segs('ord-tabs', v => show(+v)); $('#ord-say').addEventListener('click', () => say(S[cur].ko.map(w => w[0] + (w[2] || '')).join(' ')));
  show(0);
})();

/* ════ FIG 7 · particle game ════ */
(() => {
  const el = $('#ptc'), out = $('#ptc-read'); if (!el) return;
  const Q = [['커피', 'o', '마셔요', 'I drink coffee'], ['밥', 'o', '먹어요', 'I eat rice'], ['한국어', 'o', '공부해요', 'I study Korean'], ['책', 'o', '읽어요', 'I read a book'], ['물', 'o', '마셔요', 'I drink water'], ['친구', 's', '와요', 'A friend is coming'], ['선생님', 's', '웃어요', 'The teacher laughs'], ['드라마', 's', '재미있어요', 'The drama is fun'], ['김치', 's', '매워요', 'The kimchi is spicy'], ['서울', 't', '커요', 'Seoul is big'], ['회사', 't', '강남에 있어요', 'The company is in Gangnam'], ['저', 't', '인도 사람이에요', 'I am Indian']];
  const P = { t: ['은', '는', 'topic'], s: ['이', '가', 'subject'], o: ['을', '를', 'object'] };
  let deck = shuffle(Q, seeded(11)).slice(0, 8), i = 0, sc = 0;
  function ask() {
    if (i >= deck.length) { el.innerHTML = `<div class="ptc-card"><div class="ptc-noun">${sc}/8</div><p class="ptc-en">${sc >= 7 ? 'You’ve got the batchim rule.' : 'Remember: consonant at the bottom → 은 / 이 / 을.'}</p><div class="btns" style="justify-content:center"><button type="button" class="btn sm" id="ptc-again">Play again</button></div></div>`; $('#ptc-again').addEventListener('click', () => { deck = shuffle(Q, seeded(Date.now())).slice(0, 8); i = 0; sc = 0; ask(); }); out.innerHTML = `<b>${sc} of 8</b>. The rule is the same for all three pairs: after a consonant, the tag starts with a vowel.`; return; }
    const [n, k, rest, en] = deck[i], p = P[k];
    el.innerHTML = `<div class="ptc-meta"><span>${i + 1} / 8 · ${p[2]} tag</span><span>score ${sc}</span></div><div class="ptc-card"><div class="ptc-noun">${esc(n)}</div><div class="ptc-s">${esc(n)}<span class="gap">?</span> ${esc(rest)}</div><div class="ptc-en">${esc(en)}</div><div class="ptc-opts"><button type="button" data-v="0">${p[0]}</button><button type="button" data-v="1">${p[1]}</button></div></div>`;
    let done = false;
    $$('.ptc-opts button', el).forEach(b => b.addEventListener('click', () => { if (done) return; done = true;
      const right = hasBat(n) ? 0 : 1, ok = +b.dataset.v === right; if (ok) sc++;
      b.classList.add(ok ? 'right' : 'wrong'); $$('.ptc-opts button', el)[right].classList.add('right');
      const last = n.slice(-1), [, , t] = dec(last); $('.ptc-noun', el).innerHTML = esc(n.slice(0, -1)) + `<span class="bt">${last}</span>`;
      const full = `${n}${p[right]} ${rest}`; $('.ptc-s', el).innerHTML = `${esc(n)}<span class="gap">${p[right]}</span> ${esc(rest)}`; say(full);
      out.innerHTML = `${ok ? '<span class="g">Right.</span>' : '<span class="r">Not this time.</span>'} ${last} ${t ? `ends in the consonant <b>${T[t]}</b>` : 'ends in a vowel'}, so it takes <b>${p[right]}</b>: ${full} (${rom(full)}).`;
      setTimeout(() => { i++; ask(); }, 1900); }));
  }
  out.innerHTML = 'Look at the last block of each noun.'; ask();
})();

/* ════ FIG 8 · politeness dial ════ */
(() => {
  const o = mk('dialcv', { mh: 330 }), out = $('#dial-read'); if (!out) return;
  const PH = [[['고마워', '고마워요', '감사합니다'], 'thank you'], [['미안해', '미안해요', '죄송합니다'], 'sorry'], [['안녕', '안녕하세요', '안녕하십니까'], 'hello'], [['알았어', '알겠어요', '알겠습니다'], 'got it / understood'], [['잘 가', '안녕히 가세요', '안녕히 가십시오'], 'bye (to someone leaving)']];
  const WHO = { friend: [0, 'your best friend', 'Close friends your age get 반말. Using 요 with them would feel oddly distant.'], kid: [0, 'your little cousin', 'Children and younger family get 반말 too.'], shop: [1, 'the café staff', 'Strangers in everyday life get the polite 요 form. Warm and safe.'], coll: [1, 'a colleague', 'Colleagues get 해요 by default, even ones you chat with daily, until someone suggests dropping formality.'], boss: [1.65, 'your team head', 'Chatting by the coffee machine, 해요 is fine. Reporting, emailing or in a meeting, switch to the formal ㅂ니다 forms.'], pitch: [2, 'a room of clients', 'Presentations, speeches and announcements use the formal ㅂ니다 style, like a news anchor.'] };
  let who = 'friend', ph = 0, ang = -Math.PI * .83, target = ang;
  const lvlAng = l => -Math.PI + (.17 + l * .33) * Math.PI;
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    const cx = sm ? W / 2 : W * .3, cy = H * (sm ? .52 : .82), R = Math.min(sm ? W * .3 : W * .24, H * (sm ? .36 : .66));
    const Z = [[C.j, '반말', 'casual'], [C.y, '해요', 'polite'], [C.p, '합니다', 'formal']];
    Z.forEach((z, i) => { const a0 = -Math.PI + i / 3 * Math.PI, a1 = -Math.PI + (i + 1) / 3 * Math.PI; c.strokeStyle = z[0]; c.globalAlpha = .9; c.lineWidth = R * .18; c.beginPath(); c.arc(cx, cy, R, a0 + .02, a1 - .02); c.stroke(); c.globalAlpha = 1;
      const am = (a0 + a1) / 2; c.fillStyle = C.ink; c.textAlign = 'center'; c.font = fnt(700, sm ? 15 : 18); c.fillText(z[1], cx + Math.cos(am) * R * 1.32, cy + Math.sin(am) * R * 1.32); c.font = fnt(500, 11, F.mono); c.fillStyle = C.ax; c.fillText(z[2], cx + Math.cos(am) * R * 1.32, cy + Math.sin(am) * R * 1.32 + 15); });
    c.strokeStyle = '#fff'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ang) * R * .86, cy + Math.sin(ang) * R * .86); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, cy, 9, 0, TAU); c.fill();
    const lvl = WHO[who][0], k = lvl >= 1.5 ? 2 : Math.round(lvl), word = PH[ph][0][k];
    const tx = sm ? W / 2 : W * .7, ty = sm ? H * .82 : H * .42;
    c.textAlign = 'center'; c.font = fnt(700, sm ? 32 : 46); c.fillStyle = [C.j, C.y, C.p][k]; c.fillText(word, tx, ty);
    c.font = fnt(600, 14, F.mono); c.fillStyle = C.ax; c.fillText(rom(word), tx, ty + (sm ? 24 : 32));
    if (!sm) { c.font = fnt(400, 13.5); c.fillStyle = C.ax; c.fillText(`“${PH[ph][1]}” to ${WHO[who][1]}`, tx, ty + 58);
      if (lvl > 1 && lvl < 2) { c.fillStyle = C.y; c.font = fnt(600, 13.5); c.fillText(`(in a casual chat: ${PH[ph][0][1]})`, tx, ty + 82); } }
  };
  function go() { target = lvlAng(WHO[who][0]); const a0 = ang; tween(600, t => { ang = lerp(a0, target, ease(t)); o.draw(); });
    const lvl = WHO[who][0], k = lvl >= 1.5 ? 2 : Math.round(lvl), w = PH[ph][0][k]; say(w);
    out.innerHTML = `To ${WHO[who][1]}: <b>${w}</b> (${rom(w)}). ${WHO[who][2]}`; }
  segs('dial-who', v => { who = v; go(); }); segs('dial-say', v => { ph = +v; go(); });
  target = ang = lvlAng(0); o.draw(); out.innerHTML = `To your best friend: <b>고마워</b> (gomawo). ${WHO.friend[2]}`;
})();

/* ════ FIG 9 · verb machine ════ */
(() => {
  const sel = $('#cj-verb'), el = $('#cj'), out = $('#cj-read'); if (!sel) return;
  // [dictionary, meaning, ending type a|eo|ha, present, past, formal, casual, contraction note]
  const VB = [['가다', 'go', 'a', '가요', '갔어요', '갑니다', '가', 'ㅏ + 아 merge into one ㅏ'], ['오다', 'come', 'a', '와요', '왔어요', '옵니다', '와', 'ㅗ + ㅏ squash into ㅘ'], ['보다', 'see / watch', 'a', '봐요', '봤어요', '봅니다', '봐', 'ㅗ + ㅏ squash into ㅘ'], ['먹다', 'eat', 'eo', '먹어요', '먹었어요', '먹습니다', '먹어', 'no squash: the stem ends in a consonant'], ['마시다', 'drink', 'eo', '마셔요', '마셨어요', '마십니다', '마셔', 'ㅣ + ㅓ squash into ㅕ'], ['배우다', 'learn', 'eo', '배워요', '배웠어요', '배웁니다', '배워', 'ㅜ + ㅓ squash into ㅝ'], ['읽다', 'read', 'eo', '읽어요', '읽었어요', '읽습니다', '읽어', 'no squash: the stem ends in a consonant'], ['만나다', 'meet', 'a', '만나요', '만났어요', '만납니다', '만나', 'ㅏ + 아 merge'], ['살다', 'live', 'a', '살아요', '살았어요', '삽니다', '살아', 'no squash; but in the formal form the ㄹ drops before ㅂ: 삽니다'], ['하다', 'do', 'ha', '해요', '했어요', '합니다', '해', '하다 is special: 하 + 여요 became 해요'], ['공부하다', 'study', 'ha', '공부해요', '공부했어요', '공부합니다', '공부해', 'any noun + 하다 behaves like 하다'], ['일하다', 'work', 'ha', '일해요', '일했어요', '일합니다', '일해', 'any noun + 하다 behaves like 하다']];
  sel.innerHTML = VB.map((v, i) => `<option value="${i}">${v[0]} · ${v[1]}</option>`).join('');
  let form = 'pres';
  function show() {
    const v = VB[+sel.value], stem = v[0].slice(0, -1), last = stem.slice(-1), [, vi, ti] = dec(last), vow = V[vi];
    const ST = [];
    ST.push(['Dictionary form', v[0], `“to ${v[1]}”`]);
    ST.push(['Chop off 다', `${stem.slice(0, -1)}<span class="hl">${last}</span>`, `stem: ${stem}`]);
    let res, glue, rule;
    if (form === 'pres' || form === 'past' || form === 'cas') {
      const end = v[2] === 'ha' ? '해' : v[2] === 'a' ? '아' : '어';
      rule = v[2] === 'ha' ? '하다 verbs → 해' : v[2] === 'a' ? `last vowel ${vow} is ㅏ/ㅗ → 아` : `last vowel ${vow} isn’t ㅏ/ㅗ → 어`;
      ST.push(['Vowel test', end, rule]);
      const tail = form === 'pres' ? '요' : form === 'past' ? 'ㅆ어요' : '';
      res = form === 'pres' ? v[3] : form === 'past' ? v[4] : v[6];
      glue = v[2] === 'ha' ? `${stem.slice(0, -1)}해${tail.replace('ㅆ', '+ㅆ')}` : `${stem} + ${end}${tail.replace('ㅆ', '+ㅆ')}`;
      ST.push([form === 'past' ? 'Glue + past ㅆ' : form === 'cas' ? 'Glue (no 요)' : 'Glue + 요', glue, form === 'past' ? 'ㅆ (ss) slips under the vowel; then 어요' : v[7]]);
    } else if (form === 'form') {
      const bat = ti !== 0; rule = bat ? 'stem ends in a consonant → 습니다' : 'stem ends in a vowel → ㅂ니다';
      ST.push(['Consonant test', bat ? '습니다' : 'ㅂ니다', rule]); res = v[5];
      ST.push(['Glue', bat ? `${stem} + 습니다` : `${stem} + ㅂ니다`, v[0] === '살다' ? 'the ㄹ drops before ㅂ: 사 + ㅂ니다' : 'ㅂ slides under the last block']);
    } else { res = stem + '고 싶어요'; ST.push(['No test needed', '고 싶어요', 'stem + 고 싶어요 = “want to …”']); }
    ST.push(['Result', res, `${rom(res)} · ${{ pres: `I ${v[1]} / you ${v[1]}?`, past: `I ${v[1] === 'see / watch' ? 'saw' : 'did: ' + v[1]} (past)`, form: `I ${v[1]} (formal)`, cas: `${v[1]} (casual, friends only)`, want: `I want to ${v[1]}${v[0] === '보다' ? ' (보고 싶어요 also means “I miss you”!)' : ''}` }[form]}`]);
    el.innerHTML = ST.map((s, i) => `<div class="cj-step ${i === ST.length - 1 ? 'final' : ''}"><small>${i + 1} · ${s[0]}</small><b>${s[1]}</b><span>${s[2]}</span></div>`).join('');
    $$('.cj-step', el).forEach((s, i) => setTimeout(() => s.classList.add('in'), RM ? 0 : i * 140));
    out.innerHTML = `<b>${v[0]} → ${res}</b> (${rom(res)}). ${form === 'pres' ? 'One ending, and it already works as a statement, a question (raise your voice) and a suggestion.' : form === 'past' ? 'Past tense uses the same vowel test as the present.' : form === 'form' ? 'This is the meeting-room and news-anchor form.' : form === 'cas' ? 'Present tense minus 요 = 반말. Only for close friends and younger people.' : '“Want to” ignores the vowel test completely: just add 고 싶어요.'}`;
  }
  sel.addEventListener('change', show); segs('cj-form', v => { form = v; show(); });
  el.addEventListener('click', e => { if (e.target.closest('.final')) say($('.final b', el).textContent); });
  show();
})();

/* expose helpers for kofigs.js */
window.__ko = { $, $$, esc, clamp, lerp, TAU, ease, seeded, shuffle, C, F, fnt, mk, loop, once, tween, label, segs, L, V, T, LR, VR, TR, dec, comp, isH, hasBat, rom, say, toast, collect, VOCAB, got: () => got, RM };
})();
