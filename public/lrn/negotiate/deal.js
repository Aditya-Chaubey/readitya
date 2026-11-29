/* lrn · No.24 · Across the Table */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const lakh = n => n >= 100 ? '₹' + (n / 100).toFixed(2) + ' crore' : '₹' + (Math.round(n * 10) / 10).toLocaleString('en-IN') + ' lakh';
function mk(id) {
  const cv = document.getElementById(id); const W = +cv.getAttribute('width'), H = +cv.getAttribute('height');
  const dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { cv, c, W, H, pt: e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; } };
}
const F = { ui: 'Outfit, sans-serif', mono: '"DM Mono", monospace', disp: 'Merriweather, serif' };
const COL = { felt: '#14382c', ivory: '#f6f1e6', brass: '#c9a24a', ox: '#8e2a2a', ink: '#1b1f1c', ink2: '#424a44', mute: '#7f857f', green: '#2f7d55', sea: '#2d6a8f', red: '#b8392b', rule: '#dcd2bc' };

/* ════ chrome ════ */
const mast = $('#mast'), hero = $('#hero'), prog = $('#progress');
const tocItems = $$('section[data-ch], .part');
const toc = $('#toc'), tocBtn = $('#toc-btn');
let n = 0;
toc.innerHTML = tocItems.map(s => s.classList.contains('part') ? `<a href="#${s.id}" class="tpart">${esc($('span', s).textContent)} · ${esc($('h2', s).textContent)}</a>` : `<a href="#${s.id}"><small>${s.id === 'ch-open' ? '00' : s.id === 'ch-end' ? '—' : String(++n).padStart(2, '0')}</small>${esc(s.dataset.ch)}</a>`).join('');
const tocLinks = $$('a', toc);
const closeToc = () => { toc.hidden = true; tocBtn.setAttribute('aria-expanded', 'false'); };
tocBtn.addEventListener('click', () => { const o = toc.hidden; toc.hidden = !o; tocBtn.setAttribute('aria-expanded', String(o)); });
tocLinks.forEach(a => a.addEventListener('click', closeToc));
document.addEventListener('click', e => { if (!toc.hidden && !toc.contains(e.target) && !tocBtn.contains(e.target)) closeToc(); });
let lastY = 0;
function onScroll() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight;
  prog.style.width = (h > 0 ? y / h * 100 : 0) + '%';
  mast.classList.toggle('solid', y > hh - 80);
  if (y > hh && y > lastY + 4) mast.classList.add('hide'); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y;
  const mid = innerHeight * .45; let ci = -1; tocItems.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) ci = i; });
  tocLinks.forEach((a, i) => a.classList.toggle('cur', i === ci));
}
addEventListener('scroll', onScroll, { passive: true });
$$('.prose > p, .prose > h3, .prose > ul, .prose > ol, .photo, .pcard, .fig, .tools > div, .gallery-2').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .04 });
$$('.rv').forEach(el => io.observe(el));
const lb = $('#lightbox');
$$('.zoomable img').forEach(img => img.addEventListener('click', () => { $('img', lb).src = img.src; $('p', lb).textContent = (img.closest('figure').querySelector('figcaption')?.textContent || '').replace('Tap to enlarge', '').trim(); lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true);

/* ════ playbook ════ */
const CARDS = [
  ['Interests, not positions', 'Ask "why?" and "what would that get you?" until you find what each side really needs.'],
  ['Know your walk-away', 'Decide your BATNA before you start, and improve it if you can. Then think about theirs.'],
  ['Grow the pie', 'Put several issues on the table at once. Trade what matters less to you for what matters more.'],
  ['Anchor with a reason', 'If you know the value, go first: ambitious, precise, justified. Never counter an absurd anchor.'],
  ['Fairness is a currency', 'People reject deals that feel insulting. Give reasons for your numbers.'],
  ['Listen like the FBI', 'Mirror, label, ask "how" and "what". Aim for "That\'s right."'],
  ['Shrink your steps', 'Smaller concessions signal your limit. Don\'t split the difference. Plan 65–85–95–100.'],
  ['Be ready to walk', 'The same thing three stalls away is your power. Walk away slowly, and kindly.'],
  ['Let them save face', 'Give the other side a story they can tell at home.'],
  ['Name the trick', 'Recognise pressure tactics and calmly say them out loud.'],
  ['Ask, warmly', 'Enthusiasm first, then a researched number, then silence. Negotiate the whole package.'],
  ['Stay curious', 'The most curious person in the room usually gets the best deal.']
];
const KEY = 'lrn-deal-cards'; let got = new Set(); try { got = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { }
const cardHTML = (i, locked) => `<div class="tcard${locked ? ' locked' : ''}"><span class="no">${i + 1}</span><h4>${locked ? 'Locked' : esc(CARDS[i][0])}</h4><p>${locked ? 'Keep reading to unlock this card.' : esc(CARDS[i][1])}</p></div>`;
const pbList = $('#pb-list'), pbCount = $('#pb-count'), pbBtn = $('#pb-btn'), pb = $('#playbook'), toast = $('#toast');
function renderPB() { pbCount.textContent = got.size + '/12'; pbList.innerHTML = CARDS.map((_, i) => cardHTML(i, !got.has(i))).join(''); $('#pb-final').innerHTML = CARDS.map((_, i) => cardHTML(i, !got.has(i))).join(''); }
let toastT; function award(i) { if (got.has(i)) return; got.add(i); try { localStorage.setItem(KEY, JSON.stringify([...got])); } catch (e) { } renderPB(); pbBtn.classList.remove('bump'); void pbBtn.offsetWidth; pbBtn.classList.add('bump'); toast.innerHTML = `<i>CARD ${i + 1}/12</i> ${esc(CARDS[i][0])} added to your playbook`; toast.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('show'), 2600); }
$$('.card-slot').forEach(s => { const i = +s.dataset.card - 1; s.innerHTML = cardHTML(i, false); });
const cio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const s = e.target; s.classList.add('got'); award(+s.dataset.card - 1); cio.unobserve(s); } }), { threshold: .6 });
$$('.card-slot').forEach(s => cio.observe(s));
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { award(11); o.disconnect(); } }, { threshold: .2 }).observe($('#pb-final'));
pbBtn.addEventListener('click', () => { pb.hidden = false; });
$('#pb-close').addEventListener('click', () => pb.hidden = true);
addEventListener('keydown', e => { if (e.key === 'Escape') { lb.hidden = true; pb.hidden = true; closeToc(); } });
renderPB();

/* ════ hero: offers converge ════ */
(() => {
  const A = $('#ha'), B = $('#hb'), gap = $('#hgap'), deal = $('#hdeal');
  const sa = [50000, 46500, 44200, 43000, 42400], sb = [30000, 35000, 38500, 40600, 41750];
  const show = (el, v) => { el.textContent = inr(v); el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); };
  let step = 0, side = 0;
  function tick() {
    if (step >= sa.length) { A.textContent = B.textContent = inr(42150); deal.textContent = 'Deal'; deal.classList.add('deal'); gap.style.transform = 'scaleX(0.05)'; setTimeout(() => { step = 0; side = 0; deal.classList.remove('deal'); deal.textContent = '…'; show(A, sa[0]); show(B, sb[0]); gap.style.transform = 'scaleX(1)'; setTimeout(tick, 1400); }, 3200); return; }
    if (side === 0) { show(A, sa[step]); side = 1; } else { show(B, sb[step]); side = 0; step++; }
    const a = parseInt(A.textContent.replace(/\D/g, '')), b = parseInt(B.textContent.replace(/\D/g, ''));
    gap.style.transform = `scaleX(${clamp((a - b) / 20000, .05, 1)})`; gap.style.transition = 'transform .6s';
    deal.textContent = inr(a - b) + ' apart';
    setTimeout(tick, 1100);
  }
  if (!RM) setTimeout(tick, 1200);
})();

/* ════ FIG 1: price of not asking ════ */
(() => {
  const { c, W, H } = mk('ask'); const rs = $('#r-sal'), rb = $('#r-bump'), rr = $('#r-raise'), rd = $('#ask-read');
  function draw() {
    const S = +rs.value, b = +rb.value / 100, r = +rr.value / 100, Y = 30;
    $('#o-sal').textContent = lakh(S); $('#o-bump').textContent = (b * 100).toFixed(1).replace('.0', '') + '%'; $('#o-raise').textContent = (r * 100).toFixed(1).replace('.0', '') + '%';
    const a = [], k = []; let cum = 0; for (let y = 0; y <= Y; y++) { const sa = S * Math.pow(1 + r, y), sk = sa * (1 + b); a.push(sa); k.push(sk); if (y < Y) cum += sk - sa; }
    const mx = k[Y] * 1.08, X0 = 70, X1 = W - 30, Y0 = H - 40, Y1 = 20; const sx = y => X0 + y / Y * (X1 - X0), sy = v => Y0 - v / mx * (Y0 - Y1);
    c.clearRect(0, 0, W, H);
    c.strokeStyle = '#ece4d3'; c.lineWidth = 1; c.font = `500 12px ${F.mono}`; c.fillStyle = COL.mute; c.textAlign = 'right';
    for (let i = 0; i <= 4; i++) { const v = mx * i / 4, yy = sy(v); c.beginPath(); c.moveTo(X0, yy); c.lineTo(X1, yy); c.stroke(); c.fillText(lakh(v).replace('₹', ''), X0 - 8, yy + 4); }
    c.textAlign = 'center'; for (let y = 0; y <= Y; y += 5) c.fillText('year ' + y, sx(y), Y0 + 22);
    c.fillStyle = 'rgba(47,125,85,.16)'; c.beginPath(); k.forEach((v, y) => y ? c.lineTo(sx(y), sy(v)) : c.moveTo(sx(y), sy(v))); for (let y = Y; y >= 0; y--) c.lineTo(sx(y), sy(a[y])); c.closePath(); c.fill();
    const line = (arr, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); arr.forEach((v, y) => y ? c.lineTo(sx(y), sy(v)) : c.moveTo(sx(y), sy(v))); c.stroke(); };
    line(a, COL.mute, 3); line(k, COL.green, 3.5);
    c.textAlign = 'left'; c.font = `600 14px ${F.ui}`; c.fillStyle = COL.green; c.fillText('Asked', sx(Y) - 60, sy(k[Y]) - 10); c.fillStyle = COL.mute; c.fillText('Accepted', sx(Y) - 74, sy(a[Y]) + 22);
    rd.innerHTML = `After 30 years, the person who asked is earning <b>${lakh(k[Y] - a[Y])}</b> more per year, and has earned <b>${lakh(cum)}</b> more in total, from one conversation at the start. (Before tax, ignoring promotions; it only gets bigger if they invest it.)`;
  }
  [rs, rb, rr].forEach(i => i.addEventListener('input', draw)); draw();
})();

/* ════ FIG 2: ask why ════ */
(() => {
  const D = [
    [['The other reader', 'Open the window.', 'He wants <b>fresh air</b> in the room.'], ['Follett', 'Shut the window.', 'She doesn\'t want <b>a cold draught</b> blowing on her.'], 'Open the window <b>in the next room</b>. He gets fresh air; she stays out of the wind. Neither had to give anything up.'],
    [['Israel', 'Keep part of Sinai.', 'It wants <b>security</b>: no Egyptian tanks massed on its border.'], ['Egypt', 'Return all of Sinai.', 'It wants <b>sovereignty</b> and dignity: the land has been Egypt\'s for millennia.'], 'Return <b>all</b> of Sinai to Egypt, but <b>demilitarise</b> much of it, with international observers. Egypt gets its land; Israel gets its buffer.'],
    [['Your landlord', 'The rent goes up 15%.', 'His <b>costs</b> went up, and he dreads <b>an empty flat</b> and the hassle of finding a new tenant.'], ['You', 'I can\'t pay more than 5%.', 'You want to <b>stay put</b>, and to keep your monthly budget <b>predictable</b>.'], 'A <b>7% rise with a two-year lease</b>, and you handle small repairs yourself. He gets security and lower costs; you get stability.'],
    [['Sister one', 'I want the orange.', 'She wants <b>the juice</b>, to drink.'], ['Sister two', 'No, I want the orange.', 'She wants <b>the peel</b>, to bake a cake.'], 'Cut it in half and each gets half of what she needs. Ask why, and each gets <b>all</b> of it: one takes the juice, the other the peel. (An old parable, but it happens at work every week.)']
  ];
  const box = $('#why'); let st = [false, false];
  function draw(i) { const [a, b, sol] = D[i]; st = [false, false];
    box.innerHTML = [a, b].map((s, k) => `<div class="side2"><span class="who2">${s[0]} · position</span><p class="pos">"${s[1]}"</p><button type="button" class="btn ghost" data-k="${k}">Why?</button><p class="int" id="int${k}">${s[2]}</p></div>`).join('') + `<div class="solve" id="solve"><b>Interests revealed →</b> ${sol}</div>`;
    $$('button[data-k]', box).forEach(btn => btn.addEventListener('click', () => { const k = +btn.dataset.k; st[k] = true; $('#int' + k).classList.add('open'); btn.disabled = true; if (st[0] && st[1]) $('#solve').classList.add('open'); }));
  }
  $$('#fig-why .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-why .seg').forEach(x => x.classList.toggle('on', x === b)); draw(+b.dataset.d); }));
  draw(0);
})();

/* ════ FIG 3: BATNA ════ */
(() => {
  const O = [['quit', 'Nothing else: I\'ve already quit my old job', 0, 'BATNA ≈ ₹0'], ['stay', 'Keep my current job', 8.5, '₹8.5 lakh'], ['free', 'A freelance contract (less security)', 9, '≈ ₹9 lakh'], ['rival', 'A written offer from a rival firm', 11, '₹11 lakh']];
  const box = $('#batna'); const on = new Set(['stay']);
  box.innerHTML = `<div class="bt-opts">${O.map(([k, t, v, s]) => `<label data-k="${k}"><input type="checkbox" value="${k}" ${on.has(k) ? 'checked' : ''}><span>${t}<small>${s}</small></span></label>`).join('')}</div><div><div class="bt-gauge" id="bt-g"></div><p class="read" id="bt-read"></p></div>`;
  function draw() {
    $$('label', box).forEach(l => l.classList.toggle('on', on.has(l.dataset.k)));
    const vals = O.filter(o => on.has(o[0])).map(o => o[2]); const best = vals.length ? Math.max(...vals) : 0; const offer = 10;
    const X0 = 30, X1 = 530, sx = v => X0 + v / 14 * (X1 - X0);
    let g = `<svg viewBox="0 0 560 190"><line x1="${X0}" x2="${X1}" y1="110" y2="110" stroke="#dcd2bc" stroke-width="10" stroke-linecap="round"/>`;
    for (let v = 0; v <= 14; v += 2) g += `<text x="${sx(v)}" y="140" text-anchor="middle" font-family="DM Mono" font-size="11" fill="#7f857f">${v}L</text>`;
    g += `<rect x="${sx(0)}" y="105" width="${sx(best) - sx(0)}" height="10" rx="5" fill="${best > offer ? '#2f7d55' : best >= 8 ? '#c9a24a' : '#b8392b'}"/>`;
    g += `<line x1="${sx(best)}" x2="${sx(best)}" y1="70" y2="125" stroke="#1b1f1c" stroke-width="2.5"/><text x="${sx(best)}" y="62" text-anchor="middle" font-family="Outfit" font-weight="600" font-size="13" fill="#1b1f1c">your walk-away ${best ? '₹' + best + 'L' : '₹0'}</text>`;
    g += `<path d="M${sx(offer)} 125 l-7 14 h14z" fill="#8e2a2a"/><text x="${sx(offer)}" y="168" text-anchor="middle" font-family="Outfit" font-weight="600" font-size="13" fill="#8e2a2a">offer ₹10L</text>`;
    const ask = best > offer ? Math.max(best * 1.08, 12) : best >= 8 ? 11.4 : 10.5;
    g += `<circle cx="${sx(ask)}" cy="110" r="7" fill="#2d6a8f"/><text x="${sx(ask)}" y="30" text-anchor="middle" font-family="Outfit" font-weight="600" font-size="13" fill="#2d6a8f">a confident ask ≈ ₹${ask.toFixed(1)}L</text><line x1="${sx(ask)}" x2="${sx(ask)}" y1="36" y2="103" stroke="#2d6a8f" stroke-dasharray="3 3"/></svg>`;
    $('#bt-g').innerHTML = g;
    $('#bt-read').innerHTML = best === 0 ? '<b>Weak position.</b> With no alternative, any offer beats nothing, and the other side can probably sense it. Before negotiating, try to create an alternative: even one more interview changes how you feel and sound.' : best > offer ? `<b>Strong position.</b> Your best alternative (₹${best} lakh) already beats the offer. You can calmly ask for more than ₹${best} lakh, and if they won't move, walking away is the rational choice.` : `<b>Reasonable position.</b> Your walk-away is ₹${best} lakh. You'd accept ₹10 lakh if you must, but you have room to ask for more without fear, because losing this offer wouldn't be a disaster.`;
  }
  $$('input', box).forEach(i => i.addEventListener('change', () => { if (i.checked) on.add(i.value); else on.delete(i.value); draw(); }));
  draw();
})();

/* ════ FIG 4: ZOPA ════ */
(() => {
  const { c, W, H } = mk('zopa'); const rs = $('#r-smin'), rb = $('#r-bmax'), rd = $('#zopa-read');
  function draw() {
    const s = +rs.value, b = +rb.value; $('#o-smin').textContent = inr(s * 1000); $('#o-bmax').textContent = inr(b * 1000);
    const X0 = 50, X1 = W - 50, sx = v => X0 + (v - 15) / 75 * (X1 - X0), y = 160;
    c.clearRect(0, 0, W, H);
    c.fillStyle = '#ece4d3'; c.fillRect(X0, y - 10, X1 - X0, 20);
    c.font = `500 12px ${F.mono}`; c.fillStyle = COL.mute; c.textAlign = 'center'; for (let v = 20; v <= 90; v += 10) c.fillText('₹' + v + 'k', sx(v), y + 26);
    if (b >= s) { c.fillStyle = 'rgba(47,125,85,.85)'; c.fillRect(sx(s), y - 14, sx(b) - sx(s), 28); c.fillStyle = '#fff'; c.font = `700 15px ${F.ui}`; if (sx(b) - sx(s) > 60) c.fillText('ZOPA', (sx(s) + sx(b)) / 2, y + 5); }
    else { c.fillStyle = 'rgba(184,57,43,.25)'; c.fillRect(sx(b), y - 14, sx(s) - sx(b), 28); c.fillStyle = COL.red; c.font = `700 14px ${F.ui}`; c.fillText('no overlap', (sx(s) + sx(b)) / 2, y + 5); }
    const flag = (v, col, txt, h) => { const up = h > 0, y2 = y + (up ? -1 : 1) * (14 + Math.abs(h)); c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); c.moveTo(sx(v), y + (up ? -14 : 14)); c.lineTo(sx(v), y2); c.stroke(); c.fillStyle = col; c.font = `600 13px ${F.ui}`; c.fillText(txt, sx(v), up ? y2 - 8 : y2 + 16); };
    const ask = Math.min(88, s * 1.45), off = Math.max(17, b * .65);
    flag(s, COL.ox, 'seller minimum (secret)', 30); flag(b, COL.sea, 'your maximum (secret)', -30);
    c.setLineDash([4, 4]); flag(ask, '#a87a1c', 'seller asks ₹' + Math.round(ask) + 'k', 78); flag(off, '#3f7a5a', 'you offer ₹' + Math.round(off) + 'k', -78); c.setLineDash([]);
    rd.innerHTML = b >= s ? `Any price between <b>${inr(s * 1000)}</b> and <b>${inr(b * 1000)}</b> beats walking away, for both of you: a zone of <b>${inr((b - s) * 1000)}</b>. The seller opens high, you open low, and the fight is over where in the green band you'll land. Neither of you knows where the band is, so each tries to find out without revealing their own end.` : `<b>No ZOPA.</b> The seller won't go below ${inr(s * 1000)}, and you won't go above ${inr(b * 1000)}. No amount of clever haggling can produce a deal here, unless one of you discovers something that changes your walk-away. Walking away is the right result.`;
  }
  [rs, rb].forEach(i => i.addEventListener('input', draw)); draw();
})();

/* ════ FIG 5: grow the pie ════ */
(() => {
  const I = [['Salary', ['₹10L', '₹11L', '₹12L', '₹13L'], [0, 15, 30, 45], [45, 30, 15, 0]], ['Remote days a week', ['0', '1', '2', '3'], [0, 12, 24, 36], [16, 12, 8, 0]], ['Start date', ['2 weeks', '4 weeks', '6 weeks', '8 weeks'], [0, 3, 6, 9], [36, 24, 12, 0]]];
  const sel = [1, 1, 1]; const { c, W, H } = mk('pie'); const box = $('#pie-issues'), rd = $('#pie-read');
  box.innerHTML = I.map(([n, o, y, t], i) => `<div class="pie-issue"><h5>${n}</h5><div class="pie-opts">${o.map((x, k) => `<button type="button" data-i="${i}" data-k="${k}">${x}<small><span class="y">you ${y[k]}</span> · <span class="t">them ${t[k]}</span></small></button>`).join('')}</div></div>`).join('') + `<div class="pie-tot"><span>You <b id="pt-y"></b></span><span>Employer <b id="pt-t"></b></span></div>`;
  const all = []; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) for (let d = 0; d < 4; d++) all.push([a, b, d, I[0][2][a] + I[1][2][b] + I[2][2][d], I[0][3][a] + I[1][3][b] + I[2][3][d]]);
  const front = all.filter(p => !all.some(q => q[3] >= p[3] && q[4] >= p[4] && (q[3] > p[3] || q[4] > p[4]))).sort((p, q) => p[3] - q[3]);
  const split = [I.reduce((s, x) => s + (x[2][1] + x[2][2]) / 2, 0), I.reduce((s, x) => s + (x[3][1] + x[3][2]) / 2, 0)];
  function draw() {
    $$('button', box).forEach(b => b.classList.toggle('on', sel[+b.dataset.i] === +b.dataset.k));
    const y = I.reduce((s, x, i) => s + x[2][sel[i]], 0), t = I.reduce((s, x, i) => s + x[3][sel[i]], 0); $('#pt-y').textContent = y; $('#pt-t').textContent = t;
    const X0 = 50, X1 = W - 20, Y0 = H - 46, Y1 = 20, sx = v => X0 + v / 92 * (X1 - X0), sy = v => Y0 - v / 100 * (Y0 - Y1);
    c.clearRect(0, 0, W, H);
    c.strokeStyle = COL.rule; c.lineWidth = 1; c.beginPath(); c.moveTo(X0, Y1); c.lineTo(X0, Y0); c.lineTo(X1, Y0); c.stroke();
    c.fillStyle = COL.mute; c.font = `600 12px ${F.ui}`; c.textAlign = 'center'; c.fillText('your points →', (X0 + X1) / 2, Y0 + 34); c.save(); c.translate(16, (Y0 + Y1) / 2); c.rotate(-Math.PI / 2); c.fillText('employer\'s points →', 0, 0); c.restore();
    c.fillStyle = 'rgba(127,133,127,.28)'; for (const p of all) { c.beginPath(); c.arc(sx(p[3]), sy(p[4]), 3, 0, TAU); c.fill(); }
    c.strokeStyle = COL.green; c.lineWidth = 2; c.setLineDash([5, 4]); c.beginPath(); front.forEach((p, i) => i ? c.lineTo(sx(p[3]), sy(p[4])) : c.moveTo(sx(p[3]), sy(p[4]))); c.stroke(); c.setLineDash([]);
    c.fillStyle = COL.green; c.font = `600 12px ${F.ui}`; c.textAlign = 'left'; const fp = front[Math.floor(front.length * .6)]; c.fillText('best possible deals', sx(fp[3]) + 8, sy(fp[4]) - 10);
    c.fillStyle = COL.brass; c.save(); c.translate(sx(split[0]), sy(split[1])); c.rotate(Math.PI / 4); c.fillRect(-7, -7, 14, 14); c.restore(); c.fillStyle = '#8a6d24'; c.fillText('split everything', sx(split[0]) + 12, sy(split[1]) + 18);
    c.fillStyle = COL.ox; c.beginPath(); c.arc(sx(y), sy(t), 9, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
    const onF = front.some(p => p[3] === y && p[4] === t), both = y > split[0] && t > split[1];
    rd.innerHTML = `Your deal: <b>you ${y}</b>, <b>employer ${t}</b> (the split-everything compromise gives about ${split[0]} and ${split[1]}). ${both ? '<b>Both of you beat the compromise.</b> ' : ''}${onF ? 'This deal is on the frontier: no other package makes one side better off without making the other worse off.' : 'There are packages that would make you <em>both</em> better off. Hint: you care most about salary and remote days; they care most about salary and an early start.'}`;
  }
  $$('button', box).forEach(b => b.addEventListener('click', () => { sel[+b.dataset.i] = +b.dataset.k; draw(); }));
  draw();
})();

/* ════ FIG 6: anchoring wheel ════ */
(() => {
  const { c, W, H } = mk('wheel'); const q = $('#wheel-q');
  let rot = 0, val = null, spinning = false;
  const N = 20; const nums = Array.from({ length: N }, (_, i) => i * 5);
  function drawWheel() {
    const cx = W / 2, cy = H / 2, R = 190; c.clearRect(0, 0, W, H);
    for (let i = 0; i < N; i++) { const a0 = rot + i / N * TAU - Math.PI / 2 - TAU / N / 2, a1 = a0 + TAU / N; c.fillStyle = i % 2 ? '#14382c' : '#1d4a3b'; if (nums[i] === 10 || nums[i] === 65) c.fillStyle = i % 2 ? '#14382c' : '#1d4a3b'; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R, a0, a1); c.closePath(); c.fill(); c.strokeStyle = '#c9a24a'; c.lineWidth = 1; c.stroke();
      c.save(); c.translate(cx, cy); c.rotate((a0 + a1) / 2); c.fillStyle = '#f0d9a8'; c.font = `600 15px ${F.mono}`; c.textAlign = 'right'; c.fillText(nums[i], R - 12, 5); c.restore(); }
    c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(cx, cy, 22, 0, TAU); c.fill(); c.fillStyle = '#0e2a21'; c.beginPath(); c.arc(cx, cy, 8, 0, TAU); c.fill();
    c.fillStyle = '#8e2a2a'; c.beginPath(); c.moveTo(cx, cy - R - 2); c.lineTo(cx - 14, cy - R - 26); c.lineTo(cx + 14, cy - R - 26); c.closePath(); c.fill();
  }
  function stage0() { q.innerHTML = `<p class="big">Spin the wheel of fortune.</p><p>It will land on a number. Then you'll answer a question that has nothing to do with it.</p><button type="button" class="btn" id="w-spin">Spin</button>`; $('#w-spin').onclick = spin; }
  function spin() {
    if (spinning) return; spinning = true; val = Math.random() < .5 ? 10 : 65; const idx = nums.indexOf(val);
    const target = -(idx / N * TAU); const start = rot, end = target - TAU * 5 - ((start % TAU) + TAU) % TAU * 0; const T0 = performance.now(), dur = RM ? 1 : 3200; const from = start, to = target - TAU * 5 + Math.round((start - target) / TAU) * TAU;
    q.innerHTML = '<p class="big">Spinning…</p>';
    (function an(now) { const t = clamp((now - T0) / dur, 0, 1), e = 1 - Math.pow(1 - t, 3); rot = lerp(from, to, e); drawWheel(); if (t < 1) requestAnimationFrame(an); else { rot = target; drawWheel(); spinning = false; stage1(); } })(T0);
  }
  function stage1() { q.innerHTML = `<p class="big">The wheel landed on <b>${val}</b>.</p><p>Is the percentage of African countries among all members of the United Nations <b>higher or lower than ${val}%</b>?</p><div class="row"><button type="button" class="btn ghost" data-a="h">Higher</button><button type="button" class="btn ghost" data-a="l">Lower</button></div>`; $$('button[data-a]', q).forEach(b => b.onclick = stage2); }
  function stage2() { q.innerHTML = `<p class="big">Now your best guess.</p><p>What percentage of UN member countries are in Africa?</p><div class="row"><input type="number" id="w-g" min="0" max="100" placeholder="%" aria-label="Your guess in percent"><button type="button" class="btn" id="w-go">Reveal</button></div>`; $('#w-go').onclick = () => { const g = clamp(+$('#w-g').value || 0, 0, 100); stage3(g); }; }
  function stage3(g) {
    const bars = [['Wheel showed 10 (study median)', 25, '#2d6a8f'], ['Wheel showed 65 (study median)', 45, '#8e2a2a'], [`Your guess (wheel: ${val})`, g, '#c9a24a'], ['Actual today: 54 of 193', 28, '#2f7d55']];
    q.innerHTML = `<p class="big">Here's what Tversky and Kahneman found.</p><div class="wbars">${bars.map(([l, v, cl]) => `<div class="wbar"><span>${l}</span><div class="bar"><i style="background:${cl}" data-w="${v}"></i></div><b>${v}%</b></div>`).join('')}</div><p style="margin-top:12px">${Math.abs(g - (val === 10 ? 25 : 45)) < Math.abs(g - (val === 10 ? 45 : 25)) ? 'Your guess landed nearer the group that saw your number. The anchor may have pulled you too.' : 'Your guess resisted the anchor this time. Most people\'s don\'t.'} The point isn't the answer; it's how much a random number moved people's guesses.</p><button type="button" class="btn ghost" id="w-again">Spin again</button>`;
    requestAnimationFrame(() => $$('.wbar i', q).forEach(i => i.style.width = i.dataset.w + '%'));
    $('#w-again').onclick = stage0;
  }
  drawWheel(); stage0();
})();

/* ════ FIG 7: anchor's pull ════ */
(() => {
  const { c, W, H } = mk('first'); const r = $('#r-open'), out = $('#o-open'), rd = $('#first-read');
  let who = 's'; const LMIN = 28, TMAX = 36, MID = 32;
  $$('#fig-first .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-first .seg').forEach(x => x.classList.toggle('on', x === b)); who = b.dataset.o; r.value = who === 's' ? 70 : 30; draw(); }));
  function draw() {
    const v = +r.value / 100; const open = who === 's' ? lerp(30, 52, v) : lerp(18, 34, v);
    out.textContent = inr(open * 1000) + '/month';
    const absurd = who === 's' ? open > 46 : open < 22;
    const settle = clamp(MID + (open - MID) * .38, LMIN + .3, TMAX - .3);
    const X0 = 50, X1 = W - 50, sx = x => X0 + (x - 16) / 38 * (X1 - X0), y = 140;
    c.clearRect(0, 0, W, H);
    c.fillStyle = '#ece4d3'; c.fillRect(X0, y - 8, X1 - X0, 16); c.fillStyle = 'rgba(47,125,85,.75)'; c.fillRect(sx(LMIN), y - 12, sx(TMAX) - sx(LMIN), 24);
    c.font = `500 12px ${F.mono}`; c.fillStyle = COL.mute; c.textAlign = 'center'; for (let k = 18; k <= 52; k += 4) c.fillText('₹' + k + 'k', sx(k), y + 38);
    c.fillStyle = '#fff'; c.font = `600 12px ${F.ui}`; c.fillText('ZOPA ₹28k–36k', (sx(LMIN) + sx(TMAX)) / 2, y + 4);
    const col = who === 's' ? COL.ox : COL.sea;
    c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(sx(open), y - 14); c.lineTo(sx(open), y - 64); c.stroke(); c.fillStyle = col; c.font = `600 13px ${F.ui}`; c.fillText((who === 's' ? 'landlord opens ' : 'you open ') + inr(open * 1000), sx(open), y - 72);
    if (!absurd) { c.strokeStyle = COL.ink; c.lineWidth = 2; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(sx(MID), y - 30); c.quadraticCurveTo((sx(MID) + sx(settle)) / 2, y - 50, sx(settle), y - 16); c.stroke(); c.setLineDash([]); c.fillStyle = COL.ink; c.beginPath(); c.arc(sx(settle), y, 9, 0, TAU); c.fill(); c.fillStyle = COL.ink; c.font = `600 13px ${F.ui}`; c.fillText('likely deal ≈ ' + inr(Math.round(settle * 10) * 100), sx(settle), y + 64); }
    c.fillStyle = COL.mute; c.font = `500 12px ${F.ui}`; c.fillText('fair midpoint', sx(MID), y - 34 - (Math.abs(open - MID) < 3 ? 46 : 0));
    rd.innerHTML = absurd ? `<b>Too far.</b> An opening of ${inr(open * 1000)} is so far outside the zone that it looks like bad faith. The other side is likely to stop talking, or to respond with an equally absurd number. Ambitious works; insulting doesn't.` : `Same flat, same limits, but the opening number drags the likely deal ${settle > MID ? 'up' : 'down'} to about <b>${inr(Math.round(settle * 10) * 100)}</b>, ${inr(Math.abs(settle - MID) * 1000)} a month ${settle > MID ? 'above' : 'below'} the midpoint. Over a year that's ${inr(Math.abs(settle - MID) * 12000)}, decided in the first ten seconds.`;
  }
  r.addEventListener('input', draw); draw();
})();

/* ════ FIG 8: ultimatum ════ */
(() => {
  const r = $('#r-ult'), out = $('#o-ult'), board = $('#ult-board'), rd = $('#ult-read');
  const P = [[0, .02], [10, .3], [20, .5], [30, .75], [40, .92], [50, .97], [100, .99]];
  const p = o => { for (let i = 1; i < P.length; i++) if (o <= P[i][0]) { const [x0, y0] = P[i - 1], [x1, y1] = P[i]; return y0 + (y1 - y0) * (o - x0) / (x1 - x0); } return .99; };
  const face = mood => `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8.5" cy="10" r="1.3" fill="currentColor"/><circle cx="15.5" cy="10" r="1.3" fill="currentColor"/>${mood === 1 ? '<path d="M7.5 14.5q4.5 4 9 0" stroke="currentColor" stroke-width="2" fill="none"/>' : mood === -1 ? '<path d="M7.5 17q4.5-4 9 0" stroke="currentColor" stroke-width="2" fill="none"/>' : '<path d="M8 15.5h8" stroke="currentColor" stroke-width="2"/>'}</svg>`;
  board.innerHTML = Array.from({ length: 20 }, () => `<div>${face(0)}</div>`).join('');
  r.addEventListener('input', () => out.textContent = '₹' + r.value);
  $('#ult-go').addEventListener('click', () => {
    const o = +r.value; let acc = 0; const cells = $$('div', board);
    cells.forEach(d => { d.className = ''; d.innerHTML = face(0); });
    cells.forEach((d, i) => setTimeout(() => { const ok = Math.random() < p(o); if (ok) acc++; d.className = ok ? 'yes' : 'no'; d.innerHTML = face(ok ? 1 : -1) + `<span>${ok ? '+₹' + (100 - o) : '✗'}</span>`; if (i === 19) fin(o, acc); }, RM ? 0 : i * 70));
  });
  function fin(o, acc) {
    const best = [10, 20, 30, 40, 50].map(x => [x, (100 - x) * p(x)]).sort((a, b) => b[1] - a[1])[0];
    rd.innerHTML = `<b>${acc} of 20</b> accepted your offer of ₹${o}. You kept <b>₹${acc * (100 - o)}</b> of a possible ₹2,000. ${o <= 20 ? 'Many strangers chose to get nothing rather than accept what felt like an insult.' : o >= 50 ? 'Everyone was happy, but you gave away a lot.' : 'A sensible balance.'} With these typical acceptance rates, the offer that earns most on average is around <b>₹${best[0]}</b>: generous enough to feel fair, not so generous that you give it all away.`;
  }
})();

/* ════ FIG 9: rent conversation ════ */
(() => {
  const N = {
    start: ['Rent\'s going up 15% from next month. Costs are up everywhere.', [['15%? That\'s outrageous. I won\'t pay that.', 'Arguing', -20, 'angry', 'Arguing triggers defensiveness. Now he has to defend 15%, so he digs in.'], ['OK… I guess I\'ll have to pay it.', 'Caving', 0, 'e15', 'Accepting the first demand without asking anything. Maybe fine, but you\'ll never know what was possible.'], ['It sounds like your costs have really gone up this year.', 'Label', 20, 'costs', 'A label names his situation without agreeing to 15%. People who feel understood relax and explain.']]],
    angry: ['Then you\'re free to leave. Plenty of people would want this flat.', [['Sorry, I reacted badly. It sounds like this year\'s been expensive for you.', 'Label (recovery)', 15, 'costs', 'Acknowledging your own reaction and labelling his situation resets the tone.'], ['Fine. I\'ll start looking elsewhere.', 'Threat', -10, 'cold', 'Threatening your BATNA in anger usually hardens the other side. Better to know your BATNA quietly.']]],
    cold: ['Suit yourself. Let me know by the end of the month.', [['Before I do: how did you arrive at 15%?', 'Calibrated question', 15, 'vacancy', 'A "how" question invites him to explain, and to reveal his interests.'], ['OK. Goodbye.', 'Walk away', 0, 'eleave', 'Walking away is legitimate if your alternative is better. Here, you never found out what he needed.']]],
    costs: ['They have. Property tax, maintenance, society charges… it all adds up.', [['It all adds up?', 'Mirror', 10, 'vacancy', 'Repeating his last few words, gently, invites him to keep talking.'], ['Everyone\'s costs are up. Mine too.', 'Arguing', -10, 'hard', 'True, but it turns understanding into a contest. He stops sharing.'], ['How did you arrive at 15%, exactly?', 'Calibrated question', 10, 'vacancy', '"How" questions make him explain his reasoning instead of defending a number.']]],
    hard: ['Well, that\'s not really my problem, is it? Twelve percent is the lowest I\'ll go.', [['Let\'s split the difference between 12 and 5: eight and a half?', 'Split the difference', 0, 'e10', 'Splitting rewards whoever opened higher. He has no reason to accept your 5 as the other end.'], ['It seems like you\'ve had a bad experience with tenants before.', 'Label', 15, 'vacancy', 'A guess at the emotion underneath. Even if it\'s wrong, he\'ll correct you, and reveal something.']]],
    vacancy: ['Honestly? Last year this flat sat empty for two months between tenants. That cost me more than any tax rise. I can\'t go through that again.', [['So the real worry isn\'t the taxes, it\'s another empty month, and the hassle of finding someone new.', 'Summary', 15, 'right', 'Summarise his world so well he can only say one thing…'], ['Let\'s split the difference: seven and a half percent?', 'Split the difference', 0, 'e10', 'You found his real interest, then ignored it and haggled over the number.']]],
    right: ['That\'s right. That\'s exactly it.', [['What if I sign a two-year lease so you\'re covered? Could we keep the rise to 5%?', 'Interests + anchor', 10, 'two', 'You\'re offering what he values (no vacancy) in exchange for what you value (a smaller rise).'], ['Would it be a terrible idea to freeze the rent if I sign for two years?', 'Make "no" safe', 10, 'two0', 'Inviting a "no" lowers his guard, and anchors very low.']], '“That\'s right.” The words Voss listens for.'],
    two: ['Two years would be a relief, honestly. But 5 is too low. Eight?', [['How am I supposed to manage eight on my salary? I could do 6.25%, two years, and I\'ll repaint the bedroom myself.', 'Calibrated + precise + extra', 10, 'e625', 'A "how" question, a precise final number and a non-money sweetener: classic Ackerman finish.'], ['OK, eight it is.', 'Accept', 0, 'e8', 'A decent outcome, and fast. You may have left a little on the table.']]],
    two0: ['Not terrible, but I can\'t freeze it completely. I need something. Six?', [['Could we say 4.75%, two years, and I\'ll handle the small repairs myself?', 'Precise + extra', 10, 'e475', 'A precise number and a sweetener that costs you little but saves him hassle.'], ['Six is fair. Deal.', 'Accept', 0, 'e6', 'A good deal, built on his real interest.']]]
  };
  const E = { e15: [15, 'Deal at 15%. You kept the flat but paid the full rise, and never learned what he really needed.'], eleave: [null, 'No deal. You\'re moving out. Maybe your alternative is better; maybe not. He\'s back to fearing an empty flat.'], e10: [10, 'Deal at 10%. Splitting the difference got you somewhere, but it was all about the number, not about either of your real needs.'], e8: [8, 'Deal at 8% with a two-year lease. Good: he gets security, you get stability.'], e6: [6, 'Deal at 6% with a two-year lease. Built on his real interest, and nobody feels cheated.'], e625: [6.25, 'Deal at 6.25%, two years, and a freshly painted bedroom. He thinks it was his idea. Excellent.'], e475: [4.75, 'Deal at 4.75%, two years, and you handle small repairs. A superb result, and he\'s relieved too.'] };
  const box = $('#talk'); let trust;
  function start() { trust = 50; box.innerHTML = `<div><div class="chat" id="chat"></div><div class="choices" id="choices"></div></div><div class="meters"><div class="meter2"><span>Goodwill <b id="tr-v">50</b></span><div class="bar"><i id="tr-b" style="width:50%;background:#c9a24a"></i></div></div><div class="meter2"><span>Rent rise on the table <b id="rr-v">15%</b></span><div class="bar"><i id="rr-b" style="width:100%;background:#b8392b"></i></div></div><div class="talk-tip" id="tip">Pick a reply. The coach's notes will appear here.</div></div>`; go('start'); }
  const say = (cls, t) => { const m = document.createElement('div'); m.className = 'msg ' + cls; m.textContent = t; $('#chat').appendChild(m); $('#chat').scrollTop = 1e6; };
  function go(id) {
    const ch = $('#choices'); ch.innerHTML = '';
    if (E[id]) { const [p, t] = E[id]; say('note', t); $('#rr-v').textContent = p === null ? 'no deal' : p + '%'; $('#rr-b').style.width = (p === null ? 0 : p / 15 * 100) + '%'; const b = document.createElement('button'); b.textContent = '↻ Try a different conversation'; b.onclick = start; ch.appendChild(b); return; }
    const [t, opts, note] = N[id]; setTimeout(() => { say('them', t); if (note) say('note', note);
      if (id === 'two') { $('#rr-v').textContent = '8%'; $('#rr-b').style.width = (8 / 15 * 100) + '%'; } if (id === 'two0') { $('#rr-v').textContent = '6%'; $('#rr-b').style.width = '40%'; } if (id === 'hard') { $('#rr-v').textContent = '12%'; $('#rr-b').style.width = '80%'; }
      opts.forEach(([txt, tag, d, nx, tip]) => { const b = document.createElement('button'); b.textContent = txt; b.onclick = () => { say('me', txt); trust = clamp(trust + d, 0, 100); $('#tr-v').textContent = trust; $('#tr-b').style.width = trust + '%'; $('#tip').innerHTML = `<b style="color:#e3c27a">${tag}.</b> ${tip}`; ch.innerHTML = ''; setTimeout(() => go(nx), RM ? 0 : 500); }; ch.appendChild(b); }); }, RM ? 0 : 350);
  }
  start();
})();

/* ════ FIG 10: concession patterns ════ */
(() => {
  const { c, W, H } = mk('pattern'); const rd = $('#pattern-read');
  const S = [['Seller A', [100, 90, 80, 70], COL.sea, 'Equal steps of ₹10,000 each time. That signals plenty of room left: there\'s no reason to think the next step won\'t be another ₹10,000. Keep pushing.'], ['Seller B', [100, 80, 72, 69], COL.green, 'Shrinking steps: ₹20,000, then ₹8,000, then ₹3,000. This seller is telling you they\'re close to their limit. This is the one to close with.'], ['Seller C', [100, 99, 97, 85], COL.ox, 'Growing steps: ₹1,000, ₹2,000, then ₹12,000. The last big jump suggests impatience or pressure, and much more room. Slow down and wait.']];
  let pick = -1;
  function draw() {
    const X0 = 70, X1 = W - 40, Y0 = H - 40, Y1 = 30, sx = i => X0 + i / 3 * (X1 - X0) * .62, sy = v => Y0 - (v - 60) / 42 * (Y0 - Y1);
    c.clearRect(0, 0, W, H); c.font = `500 12px ${F.mono}`; c.fillStyle = COL.mute; c.textAlign = 'right';
    for (let v = 60; v <= 100; v += 10) { c.strokeStyle = '#ece4d3'; c.beginPath(); c.moveTo(X0, sy(v)); c.lineTo(X1, sy(v)); c.stroke(); c.fillText('₹' + v + 'k', X0 - 8, sy(v) + 4); }
    c.textAlign = 'center'; ['open', '1st', '2nd', '3rd'].forEach((t, i) => c.fillText(t, sx(i), Y0 + 22));
    S.forEach(([n, v, col], k) => { c.globalAlpha = pick < 0 || pick === k ? 1 : .25; c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); v.forEach((x, i) => { const xx = sx(i) + (k - 1) * 6; if (i) { c.lineTo(xx, sy(v[i - 1])); c.lineTo(xx, sy(x)); } else c.moveTo(xx, sy(x)); }); c.stroke(); v.forEach((x, i) => { c.fillStyle = col; c.beginPath(); c.arc(sx(i) + (k - 1) * 6, sy(x), 5, 0, TAU); c.fill(); }); c.fillStyle = col; c.font = `600 14px ${F.ui}`; c.textAlign = 'left'; c.fillText(n + ' → ₹' + v[3] + 'k', sx(3) + 26, sy(v[3]) + 5 + [-10, 12, 0][k]); c.globalAlpha = 1; });
  }
  $$('#fig-pattern .seg').forEach(b => b.addEventListener('click', () => { pick = +b.dataset.p; $$('#fig-pattern .seg').forEach(x => { x.classList.remove('on', 'right', 'wrong'); }); b.classList.add(pick === 1 ? 'right' : 'wrong'); rd.innerHTML = `${pick === 1 ? '<b>Right.</b> ' : '<b>Not quite.</b> '}${S[pick][3]}${pick !== 1 ? ' Try another.' : ''}`; draw(); }));
  draw();
})();

/* ════ FIG 11: Ackerman ════ */
(() => {
  const inp = $('#ack-t'), box = $('#ack');
  const SAY = ['Open low, with empathy first: "I know this is lower than you hoped. Based on what I\'ve seen elsewhere, I can offer…"', 'After they\'ve moved at least once: "How am I supposed to go much higher? The best I can do is…"', 'Slow down, a smaller step: "I\'m really stretching here. I could manage…"', 'Final, precise, with a small non-money extra: "This is genuinely my limit. I can do this, and I\'ll pay in cash today."'];
  function draw() { const t = Math.max(100, +inp.value || 0); const p = [.65, .85, .95];
    const v = p.map(x => Math.round(t * x / 100) * 100); let fin = Math.round(t * .998); if (fin % 10 === 0) fin -= 3; if (fin % 100 === 0) fin -= 7;
    v.push(fin); box.innerHTML = v.map((x, i) => `<div><span class="pct">${['65%', '85%', '95%', '100% · precise'][i]}</span><div class="amt">${inr(x)}</div><p class="say">${SAY[i]}</p><span class="bar" style="width:${[65, 85, 95, 100][i]}%"></span></div>`).join(''); }
  inp.addEventListener('input', draw); draw();
})();

/* ════ FIG 12: haggle ════ */
(() => {
  const box = $('#haggle');
  box.innerHTML = `<div class="shop"><svg viewBox="0 0 300 230" aria-hidden="true"><rect x="10" y="20" width="280" height="14" fill="#8e2a2a"/><path d="M10 34 h280 l-14 22 h-252z" fill="#c9a24a"/><path d="M10 34 l18 22 l18 -22 l18 22 l18 -22 l18 22 l18 -22 l18 22 l18 -22 l18 22 l18 -22 l18 22 l18 -22 l18 22 l18 -22 l18 22" fill="#e3c27a"/><rect x="18" y="56" width="6" height="170" fill="#7a5a36"/><rect x="276" y="56" width="6" height="170" fill="#7a5a36"/><path d="M60 70 h90 v120 q-45 14 -90 0z" fill="#8e2a2a"/><path d="M60 70 h90 v120 q-45 14 -90 0z" fill="url(#pt)" opacity=".7"/><defs><pattern id="pt" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="3" fill="#e3c27a"/><path d="M0 0l18 18" stroke="#c9a24a"/></pattern></defs><line x1="55" y1="70" x2="155" y2="70" stroke="#7a5a36" stroke-width="4"/><circle cx="215" cy="110" r="22" fill="#c98f62"/><path d="M193 104 q22 -26 44 0" fill="#3a2a1d"/><path d="M180 226 q2 -70 35 -76 q33 6 35 76z" fill="#2d6a8f"/><rect x="160" y="196" width="120" height="30" fill="#7a5a36"/><text x="245" y="88" font-family="Outfit" font-size="22" id="hg-mood">🙂</text></svg><div class="ask">Asking price<b id="hg-ask">₹2,800</b></div></div>
  <div><div class="hg-log" id="hg-log"></div><div class="hg-ctrl"><label for="hg-in">Your offer ₹</label><input type="number" id="hg-in" min="100" step="10" value="1000"><button type="button" class="btn" id="hg-offer">Offer</button><button type="button" class="btn ghost" id="hg-walk">Walk away</button></div><div class="hg-res" id="hg-res"></div></div>`;
  const log = $('#hg-log'), askEl = $('#hg-ask'), res = $('#hg-res'), mood = $('#hg-mood');
  let min, ask, round, walked, done, last;
  const line = (cls, t) => { const m = document.createElement('div'); m.className = 'msg ' + cls; m.textContent = t; log.appendChild(m); log.scrollTop = 1e6; };
  function reset() { min = Math.round((1350 + Math.random() * 500) / 10) * 10; ask = 2800; round = 0; walked = 0; done = false; last = 0; log.innerHTML = ''; res.innerHTML = ''; askEl.textContent = inr(ask); mood.textContent = '🙂'; $('#hg-offer').disabled = $('#hg-walk').disabled = false; line('them', 'Namaste! Pure hand embroidery, very fine work. For you, special price: ₹2,800.'); }
  function end(price) { done = true; $('#hg-offer').disabled = $('#hg-walk').disabled = true;
    if (price === null) { res.innerHTML = `No deal. His secret lowest price was <b>${inr(min)}</b>. Sometimes walking away is right; here, there was a deal to be had. <button type="button" class="btn ghost" id="hg-again">Play again</button>`; }
    else { const off = Math.round((1 - price / 2800) * 100), over = price - min; res.innerHTML = `You bought it for <b>${inr(price)}</b>, ${off}% below the asking price. His secret lowest was <b>${inr(min)}</b>, so you paid ${over <= 0 ? 'his rock-bottom price. Superb.' : inr(over) + ' above it. ' + (over < 150 ? 'Excellent haggling.' : over < 400 ? 'Good result.' : 'He did well out of this one.')} <button type="button" class="btn ghost" id="hg-again">Play again</button>`; }
    $('#hg-again').onclick = reset; }
  $('#hg-offer').addEventListener('click', () => {
    if (done) return; const o = Math.round(+$('#hg-in').value || 0); if (o <= 0) return; line('me', 'I can give ' + inr(o) + '.'); round++;
    if (o < last) { setTimeout(() => line('them', 'Arre, now you are going backwards? Be serious, please.'), 300); mood.textContent = '😠'; return; } last = o;
    if (o >= ask) { setTimeout(() => { line('them', 'Done! You have a good eye.'); end(o); }, 400); return; }
    if (o >= min && (o >= ask * .94 || round >= 7)) { setTimeout(() => { line('them', 'Achha… you drive a hard bargain. OK, ' + inr(o) + '. Done.'); mood.textContent = '🤝'; end(o); }, 450); return; }
    const insult = o < min * .55; const c = [.32, .26, .2, .15, .1, .08, .06][Math.min(round - 1, 6)] * (insult ? .4 : 1);
    ask = Math.max(min, Math.round((ask - (ask - Math.max(o, min)) * c) / 10) * 10); if (ask - o < 40 && o >= min) ask = o;
    const lines = insult ? ['Bhaiya, this is handmade! I cannot even buy the thread for that.', 'You are joking, no? The silk alone costs more.'] : ['Very good quality, look at the stitching. For you, ' + inr(ask) + '.', 'I have a family to feed. ' + inr(ask) + ', last price.', 'OK OK, because you are my first customer today: ' + inr(ask) + '.', 'Really, I am losing money now. ' + inr(ask) + '.'];
    setTimeout(() => { line('them', lines[(round - 1) % lines.length]); askEl.textContent = inr(ask); mood.textContent = insult ? '😤' : ask - min < 120 ? '😓' : '🙂'; }, 450);
  });
  $('#hg-walk').addEventListener('click', () => {
    if (done) return; line('me', '(You smile, thank him, and start walking away…)'); walked++;
    if (walked === 1 && ask > min * 1.04) { const cb = Math.max(min, Math.round((min + (ask - min) * .35) / 10) * 10); ask = cb; setTimeout(() => { line('them', 'Wait, wait! Come back. Final price, only for you: ' + inr(cb) + '.'); askEl.textContent = inr(cb); mood.textContent = '😅'; }, 700); }
    else setTimeout(() => { line('note', 'He lets you go this time.'); end(null); }, 600);
  });
  reset();
})();

/* ════ FIG 13: tricks ════ */
(() => {
  const NAMES = ['Good cop, bad cop', 'The nibble', 'Exploding offer', 'Limited authority', 'The flinch', 'Extreme anchor'];
  const T = [
    ['Two people from the company meet you. One is curt and dismissive. The other apologises for her colleague and suggests a "reasonable" compromise.', 0, 'They\'re on the same team. Judge the "reasonable" offer on its merits, not on your relief that someone is being nice. You can even say: "It feels like one of you is playing the tough one."'],
    ['You\'ve agreed the price of a car. As you\'re about to sign, the dealer adds: "Of course, the floor mats and registration are extra."', 1, 'A small last-minute grab, timed for when you\'re too invested to walk away. Ask for something in return ("Then include the first service"), or say the price was for the complete package.'],
    ['"This offer is only valid until 5 pm today."', 2, 'Ask what happens at 5:01. Real deadlines have reasons; manufactured ones are pressure. Ask for the time you need to decide well, and treat a refusal as information about the deal.'],
    ['After hours of talks, the other side says, "I\'ll just need to check with my manager," and comes back asking for more.', 3, 'Find out at the start who can actually say yes. If their agreement needs approval, say that yours does too, so the concessions don\'t only flow one way.'],
    ['You name your price. The other person winces, gasps and says, "Seriously?!"', 4, 'A theatrical reaction designed to make you back down on the spot. Pause. Don\'t concede. Ask what they were expecting, and calmly restate the reasons behind your number.'],
    ['They open with a price absurdly far from any reasonable value.', 5, 'Don\'t counter it, because that treats it as a real starting point. Say it\'s far outside the range you were expecting, and re-anchor with your own justified number.']
  ];
  const box = $('#tricks');
  box.innerHTML = T.map(([s, a, d], i) => { const opts = [a, ...[0, 1, 2, 3, 4, 5].filter(x => x !== a).sort(() => Math.random() - .5).slice(0, 2)].sort(() => Math.random() - .5); return `<div class="trick" data-i="${i}"><p class="sit">"${s.replace(/^"|"$/g, '')}"</p><div class="opts">${opts.map(o => `<button type="button" class="seg" data-o="${o}">${NAMES[o]}</button>`).join('')}</div><p class="def"><b>${NAMES[a]}.</b> ${d}</p></div>`; }).join('');
  $$('.trick', box).forEach(card => { const a = T[+card.dataset.i][1]; $$('button', card).forEach(b => b.addEventListener('click', () => { const ok = +b.dataset.o === a; b.classList.add(ok ? 'right' : 'wrong'); if (ok) { card.classList.add('done'); $$('button', card).forEach(x => x.disabled = true); } })); });
})();

/* ════ FIG 14: script ════ */
(() => {
  const box = $('#script');
  box.innerHTML = `<div class="sc-form"><label>Role<input id="sc-role" value="product designer"></label><label>Their offer (₹ lakh / year)<input type="number" id="sc-off" value="12" step="0.5"></label><label>Market rate you've researched (₹ lakh)<input type="number" id="sc-mkt" value="14" step="0.5"></label><label>Your alternative<select id="sc-bat"><option value="cur">My current job</option><option value="other">Another offer</option><option value="none">Nothing lined up yet</option></select></label><label>What else matters to you?<select id="sc-pri"><option>two remote days a week</option><option>a joining bonus</option><option>a later start date</option><option>a learning budget</option><option>a salary review after six months</option></select></label></div><div class="sc-out" id="sc-out"></div>`;
  const g = id => $('#' + id);
  function draw() {
    const role = g('sc-role').value.trim() || 'this role', off = +g('sc-off').value || 0, mkt = +g('sc-mkt').value || 0, bat = g('sc-bat').value, pri = g('sc-pri').value;
    let tgt = Math.max(mkt * 1.04, off * 1.12); tgt = Math.round(tgt * 20) / 20; if (Math.round(tgt * 10) === tgt * 10) tgt += .05; const T = tgt.toFixed(2).replace(/0$/, '');
    g('sc-out').innerHTML = `<p><span class="lab">1 · Open warmly</span><q>Thank you so much for the offer. I'm genuinely excited about the ${esc(role)} role and the team, and I'd love to make this work.</q></p>
    <p><span class="lab">2 · Anchor with a reason</span><q>I've looked at what similar ${esc(role)} roles are paying, and with my experience in [your strongest relevant skill], I was expecting something closer to ₹${T} lakh. Is there flexibility there?</q></p>
    <p><span class="lab">3 · Then stop talking</span>Let the silence work. Don't fill it with apologies or a lower number.</p>
    <p><span class="lab">4 · If they push back</span><q>I understand there are pay bands. What would need to happen to get closer to that figure?</q> or <q>How could we bridge the gap?</q></p>
    <p><span class="lab">5 · Widen the pie</span><q>If the base is fixed, could we look at ${esc(pri)}? That would make a real difference to me.</q></p>
    <p><span class="lab">Private · your walk-away</span>${bat === 'other' ? 'You have another offer: you can mention it honestly ("I have another offer at a similar level, but this role is my first choice").' : bat === 'cur' ? `Your current job is your BATNA. Decide in advance the lowest total package that beats staying put, and don't go below it.` : 'With nothing else lined up, be warm and ask anyway: polite requests very rarely cost an offer. But it\'s worth starting another conversation in parallel.'} ${off >= mkt ? 'Their offer is already at or above your market figure, so lean on the package rather than the base.' : ''}</p>`;
  }
  $$('input,select', box).forEach(i => i.addEventListener('input', draw)); draw();
})();

/* ════ quiz ════ */
(() => {
  const Q = [
    ['What is a BATNA?', ['Your opening offer', 'Your best alternative if there\'s no deal', 'The other side\'s bottom line', 'The middle of the bargaining range'], 1, 'It\'s what you\'ll do if you walk away. It sets the point below which no deal is better than this deal.'],
    ['Follett\'s library window was solved by…', ['Opening it halfway', 'Taking turns', 'Opening a window in the next room', 'Asking the librarian'], 2, 'Looking beneath positions ("open"/"shut") to interests (fresh air / no draught) revealed a solution that gave both all they needed.'],
    ['When should you usually make the first offer?', ['Never', 'When you know the value well', 'Only if they insist', 'Always, with an absurd number'], 1, 'A well-researched first offer anchors the deal in your favour. If you don\'t know the value, learn first.'],
    ['In the ultimatum game, offers of about 20% are…', ['Almost always accepted', 'Rejected about half the time', 'Never made', 'Considered generous'], 1, 'People will give up money to punish what feels unfair. Fairness is part of every deal.'],
    ['Which is a "label"?', ['"Why did you do that?"', '"It sounds like you\'re worried about delays."', '"Take it or leave it."', '"You\'re right."'], 1, 'Naming the other person\'s feeling, starting with "It sounds like…" or "It seems like…", tends to defuse it.'],
    ['Concessions that get smaller each time signal…', ['Lots of room left', 'You\'re nearing your limit', 'Impatience', 'Bad faith'], 1, 'Shrinking steps tell the other side you\'re running out of room. Equal or growing steps invite them to keep pushing.'],
    ['Why did Kennedy\'s team keep the Turkish missile deal secret?', ['It wasn\'t important', 'To let both leaders save face', 'Congress had already approved it', 'Khrushchev asked them to publish it'], 1, 'Each side needed an outcome it could explain at home without looking as though it had caved.'],
    ['Someone adds "floor mats are extra" just as you sign. This is…', ['The flinch', 'Good cop, bad cop', 'The nibble', 'An exploding offer'], 2, 'A last-minute grab when you\'re too invested to walk away. Ask for something in return.']
  ];
  const box = $('#quiz'); let i = 0, score = 0;
  function show() {
    if (i >= Q.length) { box.innerHTML = `<p class="qz-q">${score} of ${Q.length}. ${score >= 7 ? 'Talleyrand would be nervous.' : score >= 5 ? 'Solid. Practise on something small this week.' : 'Worth another look at the playbook.'}</p><button type="button" class="qz-next" id="qz-again">Try again</button>`; $('#qz-again').onclick = () => { i = 0; score = 0; show(); }; return; }
    const [q, opts, ans, why] = Q[i];
    box.innerHTML = `<div class="qz-top"><span>Question ${i + 1} of ${Q.length}</span><span>${score} right</span></div><p class="qz-q">${esc(q)}</p><div class="qz-opts">${opts.map((o, k) => `<button type="button" data-k="${k}">${esc(o)}</button>`).join('')}</div><div id="qz-why"></div>`;
    $$('.qz-opts button', box).forEach(b => b.addEventListener('click', () => {
      const k = +b.dataset.k; $$('.qz-opts button', box).forEach((x, j) => { x.disabled = true; if (j === ans) x.classList.add('right'); });
      if (k === ans) score++; else b.classList.add('wrong'); $('.qz-top span:last-child', box).textContent = score + ' right';
      $('#qz-why').innerHTML = `<p class="qz-why">${k === ans ? '✓ ' : '✗ '}${esc(why)}</p><button type="button" class="qz-next">${i < Q.length - 1 ? 'Next →' : 'See score'}</button>`;
      $('.qz-next', box).onclick = () => { i++; show(); };
    }));
  }
  show();
})();

onScroll();
})();
