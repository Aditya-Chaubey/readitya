/* lrn · No.20 · Clear Head */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2300); };
function confetti(el, n = 26) {
  if (RM) return; const r = el.getBoundingClientRect(); const cols = ['#ff4f3a', '#ffd23f', '#3ddc97', '#4cc9f0', '#7b5cff', '#ff8fb1'];
  for (let i = 0; i < n; i++) { const c = document.createElement('i'); c.className = 'confetti'; c.style.left = (r.left + r.width / 2) + 'px'; c.style.top = (r.top + 20) + 'px'; c.style.background = cols[i % cols.length]; document.body.appendChild(c);
    const a = -Math.PI / 2 + (Math.random() - .5) * 2.2, v = 120 + Math.random() * 200;
    c.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v + 260}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }], { duration: 1100 + Math.random() * 600, easing: 'cubic-bezier(.2,.6,.4,1)' }).onfinish = () => c.remove(); }
}

/* ════ Noggin ════ */
const MOODS = {
  happy: { eyes: 'M44 58 q4 -6 8 0 M68 58 q4 -6 8 0', mouth: 'M48 74 q12 12 24 0', brow: '' },
  smug: { eyes: 'M42 58 h10 M68 58 h10', mouth: 'M50 76 q14 6 22 -4', brow: 'M40 50 l12 3 M80 50 l-12 3' },
  shock: { eyes: 'O', mouth: 'O', brow: 'M40 46 q6 -5 12 0 M68 46 q6 -5 12 0' },
  sad: { eyes: 'M44 60 q4 4 8 0 M68 60 q4 4 8 0', mouth: 'M50 80 q10 -8 20 0', brow: 'M42 50 l10 -3 M78 50 l-10 -3' },
  think: { eyes: 'L', mouth: 'M52 78 h14', brow: 'M68 47 q6 -4 12 0' }
};
function nogSVG(mood = 'happy') {
  const m = MOODS[mood] || MOODS.happy;
  const eyes = m.eyes === 'O' ? '<circle cx="48" cy="58" r="6" fill="#1b1b2f"/><circle cx="72" cy="58" r="6" fill="#1b1b2f"/><circle cx="50" cy="56" r="2" fill="#fff"/><circle cx="74" cy="56" r="2" fill="#fff"/>' : m.eyes === 'L' ? '<circle cx="50" cy="56" r="4.5" fill="#1b1b2f"/><circle cx="74" cy="56" r="4.5" fill="#1b1b2f"/>' : `<path d="${m.eyes}" stroke="#1b1b2f" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const mouth = m.mouth === 'O' ? '<ellipse cx="60" cy="80" rx="7" ry="9" fill="#1b1b2f"/>' : `<path d="${m.mouth}" stroke="#1b1b2f" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 120 120"><g class="n-body"><path d="M22 66c-10-6-8-24 4-28-2-14 12-24 24-18 6-10 24-10 30 0 12-4 26 6 22 20 12 4 14 22 4 28 4 14-10 26-24 22-8 10-26 10-34 0-16 4-30-10-26-24z" fill="#ff8fb1" stroke="#1b1b2f" stroke-width="3.5"/><path d="M40 34q8 6 4 14M78 30q-6 8 2 14M30 70q8-2 10 6M88 72q-8-2-10 6M60 26v12" stroke="#d9567f" stroke-width="3" fill="none" stroke-linecap="round"/>${m.brow ? `<path d="${m.brow}" stroke="#1b1b2f" stroke-width="3.5" fill="none" stroke-linecap="round"/>` : ''}${eyes}${mouth}<ellipse cx="38" cy="72" rx="6" ry="3.5" fill="#ff5f8f" opacity=".6"/><ellipse cx="84" cy="72" rx="6" ry="3.5" fill="#ff5f8f" opacity=".6"/><path d="M48 104 l-4 12 M72 104 l4 12" stroke="#1b1b2f" stroke-width="4" stroke-linecap="round"/></g></svg>`;
}
function setNog(el, mood) { el.innerHTML = nogSVG(mood); el.classList.remove('react'); void el.offsetWidth; el.classList.add('react'); }
$$('.noggin').forEach(n => n.innerHTML = nogSVG(n.id === 'hero-nog' ? 'smug' : 'happy'));
const gameNogs = {};
function nog(game, mood, text) {
  let w = gameNogs[game.id];
  if (!w) { w = document.createElement('div'); w.className = 'g-nog'; w.setAttribute('aria-hidden', 'true'); game.appendChild(w); gameNogs[game.id] = w; }
  w.innerHTML = `<div class="noggin">${nogSVG(mood)}</div>${text ? `<span class="bub">${esc(text)}</span>` : ''}`;
  const n = $('.noggin', w); n.classList.add('react');
}

/* ════ score ════ */
const MAX = $$('.g-pts').reduce((s, e) => s + parseInt(e.textContent.replace('+', '')), 0);
const won = new Set(store.get('lrn-think-won', []));
let score = 0;
function recompute() { score = 0; won.forEach(id => { const g = document.getElementById(id); if (g) { score += parseInt($('.g-pts', g).textContent.replace(/[^\d]/g, '')); g.classList.add('won'); } }); }
function paintScore(bump) {
  $('#m-fill').style.width = (score / MAX * 100) + '%'; $('#m-num').textContent = score;
  document.documentElement.style.setProperty('--fog', (.85 * (1 - score / MAX)).toFixed(3));
  if (bump) { const m = $('.meter'); m.classList.remove('bump'); void m.offsetWidth; m.classList.add('bump'); }
  paintCert();
}
function award(id, msg) {
  const g = document.getElementById(id);
  if (won.has(id)) return;
  won.add(id); store.set('lrn-think-won', [...won]);
  const pts = parseInt($('.g-pts', g).textContent.replace(/[^\d]/g, ''));
  score += pts; g.classList.add('won'); paintScore(true); confetti($('.g-pts', g), 18);
  toast(`+${pts} clarity${msg ? ' · ' + msg : ''}`);
}
recompute();

/* ════ bar & levels ════ */
const bar = $('#bar'), hero = $('#hero'), lvBtn = $('#levels-btn'), lvNav = $('#levels');
const levels = $$('section[data-lv]').filter(s => +s.dataset.lv <= 14);
lvNav.innerHTML = levels.map(s => `<a href="#${s.id}"><i>${s.dataset.lv === '0' ? '★' : s.dataset.lv === '14' ? '!' : s.dataset.lv}</i>${esc(s.dataset.name)}</a>`).join('') + '<a href="#lv-end"><i>🏆</i>Your score</a>';
const lvLinks = $$('a', lvNav);
lvBtn.addEventListener('click', () => { const o = lvNav.hidden; lvNav.hidden = !o; lvBtn.setAttribute('aria-expanded', o); });
lvLinks.forEach(a => a.addEventListener('click', () => { lvNav.hidden = true; lvBtn.setAttribute('aria-expanded', false); }));
document.addEventListener('click', e => { if (!lvNav.hidden && !lvNav.contains(e.target) && !lvBtn.contains(e.target)) { lvNav.hidden = true; lvBtn.setAttribute('aria-expanded', false); } });
function onScroll() {
  bar.classList.toggle('show', scrollY > hero.offsetHeight * .6);
  let cur = 0;
  levels.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top < innerHeight * .4) { cur = i; lvLinks[i].classList.add('done'); } });
  lvLinks.forEach((a, i) => a.classList.toggle('cur', i === cur));
  $('#lv-cur').textContent = `${Math.min(cur, 13)}/13`;
  $('#edge-fog').classList.toggle('off', $('#lv-end').getBoundingClientRect().top < innerHeight * .5);
}
addEventListener('scroll', onScroll, { passive: true });
$$('.prose > p, .prose > h3, .game, .escape, .big-quote, .tomb, .intro-nog').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px', threshold: .06 });
$$('.rv, .lv-head').forEach(el => io.observe(el));

/* ════ HERO fog ════ */
(() => {
  const c = $('#fog'), x = c.getContext('2d'); let W, H, D = Math.min(devicePixelRatio || 1, 2), done = false, lastCheck = 0, touched = false;
  function paintFog() {
    W = c.offsetWidth; H = c.offsetHeight; c.width = W * D; c.height = H * D; x.setTransform(D, 0, 0, D, 0, 0);
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = 'rgba(250,248,244,.94)'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) { const px = Math.random() * W, py = Math.random() * H, r = 60 + Math.random() * 180; const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(${Math.random() < .5 ? '220,225,235' : '255,255,255'},.7)`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 6.28); x.fill(); }
  }
  paintFog(); addEventListener('resize', () => { if (!done) paintFog(); });
  let last = null;
  function wipe(px, py) {
    x.globalCompositeOperation = 'destination-out';
    const r = Math.max(60, W * .06);
    const pts = last ? Math.ceil(Math.hypot(px - last[0], py - last[1]) / 10) : 1;
    for (let k = 0; k <= pts; k++) { const qx = last ? last[0] + (px - last[0]) * k / pts : px, qy = last ? last[1] + (py - last[1]) * k / pts : py; const g = x.createRadialGradient(qx, qy, 0, qx, qy, r); g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(qx, qy, r, 0, 6.28); x.fill(); }
    last = [px, py];
    const now = performance.now();
    if (now - lastCheck > 400) { lastCheck = now; check(); }
  }
  function check() {
    const step = 24; let clear = 0, tot = 0; const d = x.getImageData(0, 0, c.width, c.height).data;
    for (let yy = 0; yy < c.height; yy += step * D) for (let xx = 0; xx < c.width; xx += step * D) { tot++; if (d[(Math.floor(yy) * c.width + Math.floor(xx)) * 4 + 3] < 80) clear++; }
    if (clear / tot > .4) finish();
  }
  function finish() { if (done) return; done = true; c.classList.add('done'); setNog($('#hero-nog'), 'shock'); setTimeout(() => setNog($('#hero-nog'), 'happy'), 1400); }
  c.addEventListener('pointermove', e => { if (done) return; const r = c.getBoundingClientRect(); if (e.pointerType === 'mouse' || e.buttons) { wipe(e.clientX - r.left, e.clientY - r.top); if (!touched) { touched = true; $('#wipe-hint').classList.add('gone'); } } });
  c.addEventListener('pointerleave', () => last = null);
  c.addEventListener('pointerup', () => last = null);
  c.addEventListener('click', e => { if (!done) { const r = c.getBoundingClientRect(); for (let i = 0; i < 6; i++) { last = null; wipe(e.clientX - r.left + (Math.random() - .5) * 140, e.clientY - r.top + (Math.random() - .5) * 100); } } });
  // auto clear for reduced motion or after scrolling past
  if (RM) finish();
  addEventListener('scroll', () => { if (!done && scrollY > 200) finish(); }, { passive: true });
  // demo swipe so people understand
  if (!RM) setTimeout(() => { if (touched || done) return; let t = 0; const iv = setInterval(() => { t += .05; last = last; wipe(W * (.25 + t * .5), H * (.5 + Math.sin(t * 9) * .08)); if (t >= 1) { clearInterval(iv); last = null; } }, 30); }, 1200);
})();

/* ════ G1 CRT ════ */
(() => {
  const Q = [
    ['A bat and a ball cost ₹110 in total. The bat costs ₹100 more than the ball. How much does the ball cost?', '₹', 5, 10, 'If the ball were ₹10, the bat would be ₹110 and the total ₹120. The ball is ₹5, the bat ₹105.'],
    ['If it takes 5 machines 5 minutes to make 5 widgets, how long would it take 100 machines to make 100 widgets?', 'minutes', 5, 100, 'Each machine makes one widget in 5 minutes. 100 machines make 100 widgets in… 5 minutes.'],
    ['In a lake there\'s a patch of lily pads. Every day it doubles in size. If it takes 48 days to cover the whole lake, how long to cover half of it?', 'days', 47, 24, 'It doubles every day, so the day before it\'s full, it\'s half full: day 47.']
  ];
  const box = $('#crt'), g = $('#g-crt'); let t0 = null, answered = 0, right = 0;
  box.innerHTML = Q.map(([q, u], i) => `<div class="crt-q" data-i="${i}"><p><b>${i + 1}.</b> ${q}</p><form class="crt-row"><input type="number" inputmode="decimal" aria-label="Your answer" placeholder="?">${u === '₹' ? '' : `<span>${u}</span>`}<button type="submit" class="btn">Answer</button><span class="crt-timer"></span></form><div class="crt-fb"></div></div>`).join('');
  box.addEventListener('focusin', () => { if (!t0) t0 = performance.now(); }, { once: true });
  $$('.crt-q', box).forEach(qEl => {
    const i = +qEl.dataset.i, [, , ans, trap, why] = Q[i];
    $('form', qEl).addEventListener('submit', e => {
      e.preventDefault(); const inp = $('input', qEl); if (inp.disabled || inp.value === '') return;
      const v = parseFloat(inp.value); inp.disabled = true; $('button', qEl).disabled = true; answered++;
      const fb = $('.crt-fb', qEl);
      if (v === ans) { right++; fb.className = 'crt-fb ok'; fb.textContent = `Correct! ${why}`; }
      else { fb.className = 'crt-fb no'; fb.textContent = `${v === trap ? 'That\'s the answer System 1 hands everyone. ' : 'Not quite. '}${why}`; }
      if (answered === 3) {
        const s = ((performance.now() - (t0 || performance.now())) / 1000).toFixed(0);
        nog(g, right === 3 ? 'shock' : 'smug', right === 3 ? 'You checked! Impressive.' : `${right}/3. I answered for you.`);
        award('g-crt', `${right}/3 right`);
      }
    });
  });
})();

/* ════ G2 Wason ════ */
(() => {
  const g = $('#g-wason'), log = $('#w-log'), out = $('#w-out'); let tests = 0, nos = 0;
  $('#w-form').addEventListener('submit', e => {
    e.preventDefault(); const a = +$('#w-a').value, b = +$('#w-b').value, c = +$('#w-c').value;
    if ([a, b, c].some(v => isNaN(v))) return;
    const ok = a < b && b < c; tests++; if (!ok) nos++;
    const li = document.createElement('li'); li.className = ok ? 'yes' : 'no'; li.innerHTML = `<span class="mono">${a}, ${b}, ${c}</span><b>${ok ? 'fits ✓' : 'doesn\'t fit ✗'}</b>`; log.prepend(li);
    if (tests === 3 && !nos) nog(g, 'smug', 'All yeses! You must be right…');
  });
  const OPTS = [['up2', 'Numbers go up by 2'], ['even', 'Even numbers going up by 2'], ['avg', 'Middle number is the average'], ['inc', 'Any three increasing numbers'], ['diff', 'Any three different numbers']];
  $('#w-opts').innerHTML = OPTS.map(([k, l]) => `<button type="button" data-k="${k}">${l}</button>`).join('');
  $$('#w-opts button').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.k;
    if (k === 'inc') { out.innerHTML = `<b style="color:#11895a">Yes! Any three increasing numbers.</b> ${nos ? `You tested ${tests} sequence${tests === 1 ? '' : 's'} and got ${nos} “no”. Those no's are what gave the rule away. That's a scientist's move.` : 'And you got there without a single “no”, which takes nerve or luck.'}`; nog(g, 'shock', 'Okay, you got me.'); confetti(b); }
    else { out.innerHTML = `<b style="color:#c0321f">Nope.</b> ${tests ? `You ran ${tests} test${tests === 1 ? '' : 's'} and ${nos ? `got ${nos} “no”.` : '<b>never got a single “no”</b>: every test was one your theory predicted would fit.'} ` : ''}The rule was simply <b>any three increasing numbers</b>. Try 1, 2, 3 or 5, 20, 400.`; nog(g, 'smug', 'Confirmation bias strikes!'); }
    award('g-wason', k === 'inc' ? 'cracked it' : 'trap sprung');
  }));
})();

/* ════ G3 calibration ════ */
(() => {
  const Q = [['Height of Mount Everest', 'metres', 8849], ['Year Shah Jahan began building the Taj Mahal', '', 1632], ['Length of the river Ganga', 'km', 2525], ['Distance from the Earth to the Moon', 'km', 384400], ['Number of member countries in the United Nations', '', 193], ['Year the Eiffel Tower was completed', '', 1889], ['Number of bones in an adult human body', '', 206], ['Height of the Burj Khalifa', 'metres', 828], ['Number of keys on a standard piano', '', 88], ['Year of Gandhi\'s Salt March to Dandi', '', 1930]];
  const box = $('#cal'), g = $('#g-cal');
  box.innerHTML = Q.map(([q, u], i) => `<div class="cal-row" data-i="${i}"><p>${i + 1}. ${q}${u ? ` <span class="dim">(${u})</span>` : ''}</p><div class="cal-in"><input type="number" aria-label="Low end" placeholder="low"> to <input type="number" aria-label="High end" placeholder="high"></div><span class="res"></span></div>`).join('');
  $('#cal-check').addEventListener('click', () => {
    let hit = 0, filled = 0;
    $$('.cal-row', box).forEach(r => { const i = +r.dataset.i, [lo, hi] = $$('input', r).map(e => parseFloat(e.value)); const ans = Q[i][2]; if (isNaN(lo) || isNaN(hi)) { r.classList.remove('hit', 'miss'); $('.res', r).textContent = `= ${ans.toLocaleString()}`; return; } filled++; const a = Math.min(lo, hi), b = Math.max(lo, hi); const ok = ans >= a && ans <= b; if (ok) hit++; r.classList.toggle('hit', ok); r.classList.toggle('miss', !ok); $('.res', r).textContent = `${ok ? '✓' : '✗'} ${ans.toLocaleString()}`; });
    if (filled < 5) { $('#cal-out').innerHTML = `Fill in at least five ranges first (you did ${filled}). The answers are shown anyway.`; return; }
    const pct = Math.round(hit / filled * 100);
    $('#cal-out').innerHTML = `You caught <b>${hit} of ${filled}</b> (${pct}%). ${pct >= 85 ? 'Beautifully calibrated. Your 90% means 90%.' : pct >= 60 ? 'Better than most, but your ranges were still a bit too confident.' : 'Typical human: your “90% sure” ranges were much too narrow. Next time, go wider than feels comfortable.'}`;
    nog(g, pct >= 85 ? 'shock' : 'sad', pct >= 85 ? 'Calibrated! Rare!' : 'I was SO sure…');
    award('g-cal', `${hit}/${filled} caught`);
  });
})();

/* ════ G4 base rates ════ */
(() => {
  const g = $('#g-base'), dots = $('#dots'); dots.innerHTML = '<i></i>'.repeat(1000); const D = $$('i', dots);
  const rp = $('#r-prev'), rs = $('#r-sens'), rf = $('#r-fp'), out = $('#base-out'); let guessed = null;
  const order = D.map((_, i) => i); // grouped, so each kind of result forms a visible block
  function upd() {
    const prev = +rp.value / 100, sens = +rs.value / 100, fp = +rf.value / 100;
    $('#o-prev').textContent = rp.value + '%'; $('#o-sens').textContent = rs.value + '%'; $('#o-fp').textContent = rf.value + '%';
    const sick = Math.round(1000 * prev), tp = Math.round(sick * sens), fn = sick - tp, fpN = Math.round((1000 - sick) * fp);
    const cls = []; for (let i = 0; i < 1000; i++) cls.push(i < tp ? 'tp' : i < tp + fn ? 'fn' : i < tp + fn + fpN ? 'fp' : 'tn');
    D.forEach((d, i) => d.className = guessed === null ? '' : cls[order[i]]);
    const ppv = tp / Math.max(1, tp + fpN);
    out.innerHTML = guessed === null ? 'Make your guess above to reveal the crowd.' : `<b class="big">${(ppv * 100).toFixed(0)}%</b>Of 1,000 people, ${sick} are sick and ${tp} of them test positive. Of the ${1000 - sick} healthy people, ${fpN} get a false alarm. So <b>${tp} of ${tp + fpN}</b> positive tests are real.`;
  }
  $$('#base-guess button').forEach(b => b.addEventListener('click', () => {
    $$('#base-guess button').forEach(x => x.classList.toggle('on', x === b)); guessed = +b.dataset.g; upd();
    nog(g, guessed === 10 ? 'shock' : 'sad', guessed === 10 ? 'You beat most doctors!' : 'Ouch. Most doctors said 90 too.');
    award('g-base', guessed === 10 ? 'nailed it' : 'trap sprung');
  }));
  [rp, rs, rf].forEach(r => r.addEventListener('input', upd)); upd();
})();

/* ════ G5 Linda ════ */
(() => {
  const g = $('#g-linda');
  $$('#linda-opts button').forEach(b => b.addEventListener('click', () => {
    $$('#linda-opts button').forEach(x => x.classList.toggle('pick', x === b));
    const right = b.dataset.l === 'a';
    $('#linda-out').innerHTML = `${right ? '<b style="color:#11895a">Correct, and rarer than you\'d think.</b>' : '<b style="color:#c0321f">That\'s what 85% of people chose in Tversky and Kahneman\'s 1983 study.</b>'} But it can't be more likely: every feminist bank teller is also a bank teller. Adding a detail can only shrink the group. The description <em>sounds</em> like a feminist, so the richer story feels more probable, even though it's less.
      <svg class="venn" viewBox="0 0 340 170" aria-hidden="true"><circle cx="150" cy="85" r="78" fill="#ffd23f" stroke="#1b1b2f" stroke-width="3"/><circle cx="190" cy="95" r="34" fill="#ff8fb1" stroke="#1b1b2f" stroke-width="3"/><text x="98" y="70" font-family="Rubik" font-weight="800" font-size="14">bank tellers</text><text x="190" y="92" text-anchor="middle" font-family="Rubik" font-weight="700" font-size="10">feminist</text><text x="190" y="105" text-anchor="middle" font-family="Rubik" font-weight="700" font-size="10">bank tellers</text></svg>`;
    nog(g, right ? 'shock' : 'smug', right ? 'Logic wins!' : 'But she sounds SO feminist!');
    award('g-linda', 'conjunction fallacy');
  }));
})();

/* ════ G6 coin ════ */
(() => {
  const g = $('#g-coin'), you = $('#seq-you'), real = $('#seq-real'), n = $('#coin-n'), out = $('#coin-out'); let seq = [];
  const runs = s => { let best = 1, cur = 1, at = 0, switches = 0; for (let i = 1; i < s.length; i++) { if (s[i] === s[i - 1]) { cur++; if (cur > best) { best = cur; at = i; } } else { cur = 1; switches++; } } return { best, at, switches }; };
  function draw(el, s, hl) { const r = runs(s); el.innerHTML = s.map((c, i) => `<i class="${c}${hl && r.best >= 4 && i > r.at - r.best && i <= r.at ? ' run' : ''}">${c}</i>`).join(''); }
  function add(c) {
    if (seq.length >= 100) return; seq.push(c); n.textContent = seq.length; draw(you, seq, false);
    if (seq.length === 100) {
      const realS = Array.from({ length: 100 }, () => Math.random() < .5 ? 'H' : 'T');
      draw(you, seq, true); draw(real, realS, true);
      const a = runs(seq), b = runs(realS);
      out.innerHTML = `Your longest streak: <b>${a.best}</b>, and you switched sides <b>${a.switches}</b> times. The real coin's longest streak: <b>${b.best}</b>, with ${b.switches} switches. ${a.best < b.best ? 'Like most people, you avoided long streaks. Real randomness is streakier.' : 'You let streaks happen. Very coin-like of you.'} (A fair coin switches about 50 times in 100 flips.)`;
      nog(g, a.best < b.best ? 'smug' : 'shock', a.best < b.best ? 'Too tidy to be random!' : 'Wow, true chaos!');
      award('g-coin', `longest run ${a.best}`);
    }
  }
  $$('.coin-b').forEach(b => b.addEventListener('click', () => add(b.dataset.c)));
  $('#coin-reset').addEventListener('click', () => { seq = []; n.textContent = 0; you.innerHTML = ''; real.innerHTML = ''; out.textContent = 'Keyboard works too: press H and T.'; });
  let inView = false; new IntersectionObserver(e => inView = e[0].isIntersecting).observe(g);
  addEventListener('keydown', e => { if (!inView || /input|textarea/i.test(document.activeElement.tagName)) return; const k = e.key.toUpperCase(); if (k === 'H' || k === 'T') add(k); });
})();

/* ════ G7 birthdays ════ */
(() => {
  const g = $('#g-bday'), cal = $('#cal-year'), plot = $('#bday-plot'), r = $('#r-guests'), out = $('#bday-out');
  cal.innerHTML = '<i></i>'.repeat(372); const cells = $$('i', cal);
  const P = n => { let q = 1; for (let i = 0; i < n; i++) q *= (365 - i) / 365; return 1 - q; };
  const X0 = 30, X1 = 350, Y0 = 190, Y1 = 14, sx = n => X0 + (n - 1) / 79 * (X1 - X0), sy = p => Y0 - p * (Y0 - Y1);
  function drawPlot() {
    const n = +r.value; let d = ''; for (let k = 1; k <= 80; k++) d += (k > 1 ? 'L' : 'M') + sx(k).toFixed(1) + ' ' + sy(P(k)).toFixed(1);
    plot.innerHTML = `<line x1="${X0}" x2="${X1}" y1="${Y0}" y2="${Y0}" stroke="#1b1b2f" stroke-width="2"/><line x1="${X0}" x2="${X0}" y1="${Y1}" y2="${Y0}" stroke="#1b1b2f" stroke-width="2"/><line x1="${X0}" x2="${X1}" y1="${sy(.5)}" y2="${sy(.5)}" stroke="#1b1b2f" stroke-dasharray="4 4" opacity=".35"/><text x="${X1}" y="${sy(.5) - 5}" text-anchor="end" font-family="Rubik" font-size="11" fill="#4a4a63">50/50</text><path d="${d}" fill="none" stroke="#4cc9f0" stroke-width="4"/><circle cx="${sx(n)}" cy="${sy(P(n))}" r="8" fill="#ff4f3a" stroke="#1b1b2f" stroke-width="2.5"/><text x="${sx(n)}" y="${sy(P(n)) - 14}" text-anchor="middle" font-family="Rubik" font-weight="800" font-size="14">${(P(n) * 100).toFixed(1)}%</text><text x="${X1}" y="${Y0 + 18}" text-anchor="end" font-family="Rubik" font-size="11" fill="#4a4a63">people in the room →</text>`;
    $('#o-guests').textContent = n;
  }
  r.addEventListener('input', drawPlot); drawPlot();
  $('#bday-go').addEventListener('click', () => {
    const n = +r.value; const days = Array.from({ length: n }, () => Math.floor(Math.random() * 365)); const cnt = {}; days.forEach(d => cnt[d] = (cnt[d] || 0) + 1);
    cells.forEach(c => c.className = ''); const map = d => Math.floor(d / 365 * 372);
    days.forEach((d, i) => setTimeout(() => { cells[map(d)].className = cnt[d] > 1 ? 'm' : 'g'; }, RM ? 0 : i * 18));
    const pairs = Object.values(cnt).filter(v => v > 1).length;
    setTimeout(() => { out.innerHTML = pairs ? `<b>${pairs} shared birthday${pairs > 1 ? 's' : ''}</b> (the red squares) among ${n} people. The chance of at least one was ${(P(n) * 100).toFixed(1)}%.` : `No shared birthdays this time, among ${n} people. The chance of at least one was ${(P(n) * 100).toFixed(1)}%. Throw another party.`; nog(g, pairs ? 'shock' : 'think', pairs ? 'What are the odds?!' : 'Hmm, lucky?'); award('g-bday', 'party thrown'); }, RM ? 0 : n * 18 + 200);
  });
})();

/* ════ G8 Monty Hall ════ */
(() => {
  const g = $('#g-monty'), doorsEl = $('#doors'), msg = $('#monty-msg'); let st = { stay: [0, 0], switch: [0, 0] }, state, car, pick, opened, games = 0;
  function render() { doorsEl.innerHTML = [0, 1, 2].map(i => `<button type="button" class="door${pick === i ? ' picked' : ''}${opened.includes(i) ? ' open' : ''}" data-i="${i}" aria-label="Door ${i + 1}"><span class="back">${i === car ? '🚗' : '🐐'}</span><span class="front">${i + 1}</span></button>`).join(''); $$('.door', doorsEl).forEach(d => d.addEventListener('click', () => click(+d.dataset.i))); }
  function reset() { state = 'pick'; car = Math.floor(Math.random() * 3); pick = null; opened = []; render(); msg.textContent = 'Pick a door.'; }
  function stats() { $('#ms-stay').textContent = `${st.stay[0]}/${st.stay[1]}`; $('#ms-switch').textContent = `${st.switch[0]}/${st.switch[1]}`; }
  function click(i) {
    if (state !== 'pick') return; pick = i; state = 'decide';
    const goats = [0, 1, 2].filter(d => d !== pick && d !== car); const host = goats[Math.floor(Math.random() * goats.length)]; opened = [host]; render();
    msg.innerHTML = `The host opens door ${host + 1}: a goat! <button type="button" class="btn" id="m-stay">Stay with ${pick + 1}</button><button type="button" class="btn" id="m-sw">Switch</button>`;
    $('#m-stay').onclick = () => finish(false); $('#m-sw').onclick = () => finish(true);
  }
  function finish(sw) {
    const other = [0, 1, 2].find(d => d !== pick && !opened.includes(d)); if (sw) pick = other; opened = [0, 1, 2]; render();
    const win = pick === car; const k = sw ? 'switch' : 'stay'; st[k][1]++; if (win) st[k][0]++; stats(); games++;
    msg.innerHTML = `${win ? '🚗 You win the car!' : '🐐 A goat. Bleat.'} <button type="button" class="btn" id="m-again">Play again</button>`; $('#m-again').onclick = reset;
    nog(g, win ? 'happy' : 'sad', win ? (sw ? 'Switching pays!' : 'Lucky stay!') : (sw ? 'Unlucky (1 in 3)' : 'Should have switched?'));
    if (games >= 3) award('g-monty', 'played 3');
  }
  $('#monty-sim').addEventListener('click', () => {
    for (let i = 0; i < 1000; i++) { const c = Math.floor(Math.random() * 3), p = Math.floor(Math.random() * 3); const sw = i % 2 === 1; const k = sw ? 'switch' : 'stay'; st[k][1]++; if ((p === c) !== sw) st[k][0]++; }
    stats(); const s = st.switch[0] / st.switch[1], t = st.stay[0] / st.stay[1];
    toast(`Switching won ${(s * 100).toFixed(0)}%, staying ${(t * 100).toFixed(0)}%`); nog(g, 'shock', 'Erdős, is that you?'); award('g-monty', 'simulated');
  });
  reset(); stats();
})();

/* ════ G9 plane ════ */
(() => {
  const svg = $('#plane'), out = $('#plane-out'), g = $('#g-plane');
  let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const holes = []; const add = (n, f) => { for (let i = 0; i < n; i++) holes.push(f()); };
  add(40, () => { const s = rnd() < .5 ? -1 : 1; const t = rnd(); return [350 + s * (60 + t * 250), 168 + rnd() * 34 - t * 6]; });
  add(22, () => [338 + rnd() * 24, 220 + rnd() * 110]);
  add(18, () => [260 + rnd() * 180, 352 + rnd() * 16]);
  const okHole = ([x, y]) => ![[165, 186], [255, 186], [445, 186], [535, 186]].some(([a, b]) => Math.hypot(x - a, y - b) < 26) && !(y < 120);
  const H = holes.filter(okHole);
  const zones = { engines: 'Engines', cockpit: 'Cockpit & nose', wings: 'Wings', fuselage: 'Middle of the fuselage', tail: 'Tail' };
  svg.innerHTML = `
    <path class="zone" data-z="wings" d="M330 150 L60 190 L60 214 L330 210 Z M370 150 L640 190 L640 214 L370 210 Z" fill="#cfd8e3" stroke="#1b1b2f" stroke-width="3"/>
    <path class="zone" data-z="tail" d="M330 340 L240 362 L240 376 L330 372 Z M370 340 L460 362 L460 376 L370 372 Z" fill="#cfd8e3" stroke="#1b1b2f" stroke-width="3"/>
    <rect class="zone" data-z="fuselage" x="328" y="120" width="44" height="270" rx="22" fill="#dfe6ee" stroke="#1b1b2f" stroke-width="3"/>
    <path class="zone" data-z="cockpit" d="M328 140 Q328 40 350 30 Q372 40 372 140 Z" fill="#dfe6ee" stroke="#1b1b2f" stroke-width="3"/>
    <path d="M340 70 Q350 55 360 70 L360 90 L340 90Z" fill="#7fc8f0" stroke="#1b1b2f" stroke-width="2" pointer-events="none"/>
    ${[165, 255, 445, 535].map(x => `<ellipse class="zone" data-z="engines" cx="${x}" cy="186" rx="16" ry="30" fill="#b9c4d2" stroke="#1b1b2f" stroke-width="3"/>`).join('')}
    <g pointer-events="none">${H.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#ff4f3a" stroke="#1b1b2f" stroke-width="1.2"/>`).join('')}</g>
    <text x="20" y="30" font-family="Gochi Hand" font-size="22" fill="#1b1b2f">red dots = bullet holes on planes that came back</text>`;
  $$('.zone', svg).forEach(z => z.addEventListener('click', () => {
    const k = z.dataset.z; const right = k === 'engines' || k === 'cockpit';
    $$('.zone', svg).forEach(e => e.style.fill = ''); $$(`.zone[data-z="${k}"]`, svg).forEach(e => e.style.fill = right ? '#3ddc97' : '#ffd23f');
    out.innerHTML = right ? `<b style="color:#11895a">Exactly. ${zones[k]}.</b> There are no holes there on the returning planes, because the planes hit there didn't return.` : `<b style="color:#c0321f">That's where the holes are… on the planes that survived.</b> A plane can take hits to the ${zones[k].toLowerCase()} and still fly home. Where are there <em>no</em> holes?`;
    nog(g, right ? 'shock' : 'think', right ? 'Wald would hire you!' : 'Think about the missing planes…');
    if (right) award('g-plane', 'armoured right');
  }));
})();

/* ════ G10 correlation ════ */
(() => {
  const svg = $('#corr'), g = $('#g-corr'); const M = 'J F M A M J J A S O N D'.split(' ');
  const temp = [21, 24, 29, 34, 37, 34, 30, 29, 29, 27, 24, 21];
  const ice = temp.map((t, i) => 20 + (t - 20) * 4.2 + [2, -3, 1, 4, -2, 3, -1, 2, -3, 1, 2, -2][i]);
  const drown = temp.map((t, i) => 8 + (t - 20) * 1.9 + [-1, 1, 2, -2, 1, -1, 2, 0, -1, 1, -2, 1][i]);
  const X0 = 50, X1 = 660, Y0 = 260, sx = i => X0 + i / 11 * (X1 - X0);
  let shown = false;
  function draw() {
    const line = (arr, max, col) => arr.map((v, i) => (i ? 'L' : 'M') + sx(i) + ' ' + (Y0 - v / max * 220).toFixed(1)).join('');
    svg.innerHTML = `${shown ? temp.map((t, i) => `<rect x="${sx(i) - 18}" y="${Y0 - (t - 15) / 25 * 220}" width="36" height="${(t - 15) / 25 * 220}" fill="#ffd23f" opacity=".55" rx="6"><animate attributeName="opacity" from="0" to=".55" dur=".8s"/></rect><text x="${sx(i)}" y="${Y0 - (t - 15) / 25 * 220 - 6}" text-anchor="middle" font-family="Space Mono" font-size="10">${t}°</text>`).join('') : ''}
      <line x1="${X0}" x2="${X1}" y1="${Y0}" y2="${Y0}" stroke="#1b1b2f" stroke-width="2"/>
      <path d="${line(ice, 110)}" fill="none" stroke="#ff8fb1" stroke-width="4.5" stroke-linejoin="round"/><path d="${line(drown, 50)}" fill="none" stroke="#4cc9f0" stroke-width="4.5" stroke-linejoin="round"/>
      ${M.map((m, i) => `<text x="${sx(i)}" y="${Y0 + 20}" text-anchor="middle" font-family="Rubik" font-weight="700" font-size="12">${m}</text>`).join('')}
      <text x="${X0}" y="18" font-family="Rubik" font-weight="800" font-size="14" fill="#e0457a">🍦 ice cream sales</text><text x="${X0 + 170}" y="18" font-family="Rubik" font-weight="800" font-size="14" fill="#1d97c0">🏊 drownings</text>${shown ? `<text x="${X0 + 320}" y="18" font-family="Rubik" font-weight="800" font-size="14" fill="#a07800">☀️ temperature (the puppeteer)</text>` : ''}
      <text x="${X1}" y="298" text-anchor="end" font-family="Space Mono" font-size="10" fill="#8a8aa0">illustrative data</text>`;
  }
  draw();
  $('#corr-reveal').addEventListener('click', () => { shown = true; draw(); $('#corr-out').innerHTML = '<b>Temperature.</b> Hot months push up both ice cream sales and swimming (and so, sadly, drownings). Neither causes the other.'; nog(g, 'shock', 'It was the weather all along!'); award('g-corr', 'confounder found'); });
})();

/* ════ G11 regression to the mean ════ */
(() => {
  const svg = $('#reg'), r = $('#r-luck'), g = $('#g-reg'), out = $('#reg-out');
  const N = 100; const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  function run(auto) {
    const l = +r.value / 100; $('#o-luck').textContent = r.value + '%';
    const skill = Array.from({ length: N }, gauss);
    const s1 = skill.map(s => Math.sqrt(1 - l) * s + Math.sqrt(l) * gauss()), s2 = skill.map(s => Math.sqrt(1 - l) * s + Math.sqrt(l) * gauss());
    const rank = a => { const idx = a.map((v, i) => i).sort((x, y) => a[y] - a[x]); const rk = []; idx.forEach((p, k) => rk[p] = k); return rk; };
    const r1 = rank(s1), r2 = rank(s2); const top = r1.map((k, i) => [k, i]).filter(([k]) => k < 10).map(([, i]) => i);
    const X1 = 170, X2 = 530, Y0 = 30, Y1 = 280, sy = k => Y0 + k / (N - 1) * (Y1 - Y0);
    let g2 = `<text x="${X1}" y="18" text-anchor="middle" font-family="Rubik" font-weight="800" font-size="14">Season 1 rank</text><text x="${X2}" y="18" text-anchor="middle" font-family="Rubik" font-weight="800" font-size="14">Season 2 rank</text><line x1="${X1}" x2="${X1}" y1="${Y0}" y2="${Y1}" stroke="#1b1b2f" stroke-width="3"/><line x1="${X2}" x2="${X2}" y1="${Y0}" y2="${Y1}" stroke="#1b1b2f" stroke-width="3"/><text x="${X1 - 10}" y="${Y0 + 4}" text-anchor="end" font-family="Space Mono" font-size="11">#1</text><text x="${X1 - 10}" y="${Y1 + 4}" text-anchor="end" font-family="Space Mono" font-size="11">#100</text><text x="${X2 + 10}" y="${Y0 + 4}" font-family="Space Mono" font-size="11">#1</text><text x="${X2 + 10}" y="${Y1 + 4}" font-family="Space Mono" font-size="11">#100</text>`;
    for (let i = 0; i < N; i++) if (!top.includes(i)) g2 += `<line x1="${X1}" y1="${sy(r1[i])}" x2="${X2}" y2="${sy(r2[i])}" stroke="#1b1b2f" stroke-opacity=".06"/>`;
    top.forEach((i, j) => { g2 += `<line x1="${X1}" y1="${sy(r1[i])}" x2="${X2}" y2="${sy(r2[i])}" stroke="#ff4f3a" stroke-width="2.5" stroke-dasharray="400" stroke-dashoffset="400"><animate attributeName="stroke-dashoffset" from="400" to="0" dur="1s" begin="${j * .06}s" fill="freeze"/></line><circle cx="${X2}" cy="${sy(r2[i])}" r="5" fill="#ff4f3a" stroke="#1b1b2f" stroke-width="1.5"/><circle cx="${X1}" cy="${sy(r1[i])}" r="5" fill="#ffd23f" stroke="#1b1b2f" stroke-width="1.5"/>`; });
    svg.innerHTML = g2;
    const avg2 = top.reduce((s, i) => s + r2[i], 0) / 10 + 1; const stayed = top.filter(i => r2[i] < 10).length;
    out.innerHTML = `Season 1's top ten finished season 2 at an average rank of <b>#${avg2.toFixed(0)}</b>, and only <b>${stayed}</b> stayed in the top ten. ${l > .3 ? 'Nothing happened to them. Their luck just ran out.' : 'With little luck involved, the best stay near the top.'} Slide luck to 0% and the slump disappears.`;
    if (auto === true) return;
    nog(g, l > .3 ? 'think' : 'happy', l > .3 ? 'The cover jinx!' : 'Pure skill: no slump');
    award('g-reg', 'season played');
  }
  $('#reg-go').addEventListener('click', () => run()); r.addEventListener('change', () => run());
  let first = true; new IntersectionObserver(e => { if (e[0].isIntersecting && first) { first = false; run(true); } }, { threshold: .4 }).observe(svg);
})();

/* ════ G12 anchoring ════ */
(() => {
  const wheel = $('#wheel'), q = $('#anchor-q'), g = $('#g-anchor'); let rot = 0, anchor = null;
  const vals = [10, 65, 25, 80, 15, 55, 35, 90, 20, 70, 45, 5];
  const cols = ['#ff4f3a', '#ffd23f', '#3ddc97', '#4cc9f0', '#7b5cff', '#ff8fb1'];
  wheel.innerHTML = vals.map((v, i) => { const a0 = (i / 12) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / 12) * 2 * Math.PI - Math.PI / 2, am = (a0 + a1) / 2; return `<path d="M0 0 L${100 * Math.cos(a0)} ${100 * Math.sin(a0)} A100 100 0 0 1 ${100 * Math.cos(a1)} ${100 * Math.sin(a1)} Z" fill="${cols[i % 6]}" stroke="#1b1b2f" stroke-width="2"/><text x="${70 * Math.cos(am)}" y="${70 * Math.sin(am) + 6}" text-anchor="middle" font-family="Rubik" font-weight="900" font-size="17" fill="#1b1b2f">${v}</text>`; }).join('') + '<circle r="14" fill="#fff" stroke="#1b1b2f" stroke-width="3"/>';
  $('#spin').addEventListener('click', () => {
    const k = Math.floor(Math.random() * 12); rot += 360 * 5 + (360 - (k * 30 + 15)) - (rot % 360); wheel.style.transform = `rotate(${rot}deg)`; $('#spin').disabled = true;
    setTimeout(() => { anchor = vals[k]; $('#spin').disabled = false;
      q.innerHTML = `<p>The wheel says <b style="font-size:26px">${anchor}</b>. (Meaningless!)</p><p>Is the percentage of the world's countries that are in Africa higher or lower than ${anchor}%? And what's your best guess?</p><form id="an-f"><input type="number" id="an-in" aria-label="Your guess in percent" placeholder="%"><button class="btn" type="submit">Guess</button></form><div class="anchor-res" id="an-res"></div>`;
      $('#an-f').addEventListener('submit', e => { e.preventDefault(); const v = parseFloat($('#an-in').value); if (isNaN(v)) return; const real = 28; const pulled = Math.abs(v - anchor) < Math.abs(real - anchor) && Math.sign(v - real) === Math.sign(anchor - real);
        $('#an-res').innerHTML = `The real answer is about <b>28%</b> (54 of roughly 195 countries). You guessed ${v}%${pulled ? `, which is off in the direction of your wheel's ${anchor}. The anchor tugged.` : `. ${Math.abs(v - real) <= 6 ? 'Close, and the anchor didn\'t catch you this time.' : ''}`} One person can't prove anchoring, but across thousands of people the pull is reliable.`;
        nog(g, pulled ? 'smug' : 'happy', pulled ? 'The wheel got you!' : 'Anchor resisted!'); award('g-anchor', 'anchored'); });
    }, RM ? 0 : 3300);
  });
})();

/* ════ G13 sunk cost ════ */
(() => {
  const g = $('#g-sunk');
  $$('#sunk-opts button').forEach(b => b.addEventListener('click', () => {
    $$('#sunk-opts button').forEach(x => x.classList.toggle('pick', x === b));
    const go = b.dataset.s === 'go';
    $('#sunk-out').innerHTML = go ? '<b style="color:#c0321f">The sunk cost talking.</b> The ₹4,000 is spent whether you go or not. Going doesn\'t get it back; it just adds a soggy, tired evening on top. (If you\'d genuinely enjoy the concert more, go! But decide on that, not on the money.)' : '<b style="color:#11895a">Clear thinking.</b> The money is gone either way. You chose the better evening. It probably felt annoying, and that annoyance is the sunk cost fallacy tugging at your sleeve.';
    nog(g, go ? 'sad' : 'happy', go ? 'But I PAID for it…' : 'Cosy and rational!'); award('g-sunk', 'sunk cost');
  }));
})();

/* ════ G14 Fermi chai ════ */
(() => {
  const g = $('#g-fermi'), r1 = $('#r-f1'), r2 = $('#r-f2'), r3 = $('#r-f3');
  const fmt = n => n >= 1e9 ? (n / 1e9).toFixed(2) + ' billion' : (n / 1e6).toFixed(0) + ' million';
  function upd() {
    const pop = +r1.value / 100 * 1e9, share = +r2.value / 100, cups = +r3.value;
    $('#o-f1').textContent = fmt(pop); $('#o-f2').textContent = r2.value + '%'; $('#o-f3').textContent = cups;
    const tot = pop * share * cups; $('#f-total').textContent = fmt(tot) + ' cups a day';
    $('#f-cups').innerHTML = '☕'.repeat(clamp(Math.round(tot / 1e8), 1, 60)) + `<small style="width:100%;font-family:Rubik;font-size:12px;color:#8a8aa0;margin-top:6px">each ☕ = 100 million cups</small>`;
    return tot;
  }
  [r1, r2, r3].forEach(r => r.addEventListener('input', upd)); upd();
  $('#f-check').addEventListener('click', () => {
    const tot = upd(), real = 1.55e9; const ratio = tot / real;
    $('#f-out').innerHTML = `A sanity check from real data: India drinks roughly <b>1.1 to 1.2 billion kg</b> of tea a year (Tea Board figures). At about 2 g of leaf per cup, that's around <b>1.5 billion cups a day</b>. Your estimate is ${ratio > 1 ? (ratio).toFixed(1) + '× too high' : (1 / ratio).toFixed(1) + '× too low'}${Math.max(ratio, 1 / ratio) < 2 ? ', within a factor of two. That\'s a great Fermi estimate.' : '. Which piece do you think was off?'}`;
    nog(g, Math.max(ratio, 1 / ratio) < 2 ? 'shock' : 'think', Math.max(ratio, 1 / ratio) < 2 ? 'Fermi would be proud!' : 'Close-ish! Tweak it.'); award('g-fermi', 'estimated');
  });
})();

/* ════ G15 Bayes ════ */
(() => {
  const g = $('#g-bayes'), rp = $('#r-prior');
  const C = [['💬', 'He replied “k” to your long message', 2], ['⏳', 'He took a day to reply (he always does)', 1.1], ['❤️', 'He liked your story on Instagram', .6], ['😬', 'He made a pointed joke about you in the group chat', 4], ['🎂', 'He invited you to his birthday dinner', .3], ['🙈', 'You did forget his birthday last month', 3]];
  const on = new Set();
  $('#clues').innerHTML = C.map(([i, t, lr], k) => `<button type="button" class="clue" data-k="${k}" aria-pressed="false"><i>${i}</i>${t}<small>×${lr} ${lr > 1 ? 'more likely if annoyed' : 'less likely if annoyed'}</small></button>`).join('');
  function upd() {
    const p0 = +rp.value / 100; $('#o-prior').textContent = rp.value + '%';
    let odds = p0 / (1 - p0); on.forEach(k => odds *= C[k][2]); const p = odds / (1 + odds);
    $('#dial-num').textContent = Math.round(p * 100) + '%';
    $('#dial-arc').style.strokeDashoffset = 283 * (1 - p);
    $('#dial-needle').style.transform = `rotate(${-90 + p * 180}deg)`;
    $('#bayes-out').innerHTML = on.size === 0 ? 'Click clues to add evidence.' : `${on.size} clue${on.size > 1 ? 's' : ''} moved you from ${rp.value}% to <b>${Math.round(p * 100)}%</b>. ${p > .7 ? 'Time for an honest “hey, are we okay?”' : p < .2 ? 'Probably fine. Your brain is catastrophising.' : 'Genuinely uncertain. Gather more evidence (or just ask).'}`;
  }
  $$('.clue').forEach(b => b.addEventListener('click', () => { const k = +b.dataset.k; on.has(k) ? on.delete(k) : on.add(k); b.classList.toggle('on', on.has(k)); b.setAttribute('aria-pressed', on.has(k)); upd(); if (on.size >= 2) { nog(g, 'think', 'Updating… updating…'); award('g-bayes', 'beliefs updated'); } }));
  rp.addEventListener('input', upd); upd();
})();

/* ════ G16 scout or soldier ════ */
(() => {
  const S = [['“Let me find a study that proves my point.”', 'soldier', 'Looking for ammunition, not for the truth.'], ['“What evidence would change my mind about this?”', 'scout', 'The scout\'s favourite question.'], ['“I\'m not reading that, it\'s from the other side.”', 'soldier', 'Refusing to look at the map because you don\'t like who drew it.'], ['“Huh, that\'s surprising. I should look into it.”', 'scout', 'Surprise is information. Scouts lean into it.'], ['“Everyone who disagrees with me is either stupid or lying.”', 'soldier', 'If that were true, you\'d never need to think again. Convenient.'], ['“I was wrong about that. Thanks for pointing it out.”', 'scout', 'Possibly the most underrated sentence in the language.'], ['“Okay, but you can\'t PROVE it.”', 'soldier', 'Demanding proof only for the conclusions you dislike is motivated scepticism.'], ['“If my friend made this argument, would I accept it?”', 'scout', 'The consistency test: same standards for both sides.']];
  const box = $('#scout'), g = $('#g-scout'); let i = 0, right = 0;
  function show() {
    if (i >= S.length) { box.innerHTML = `<div class="sc-card">${right}/${S.length} sorted correctly. ${right >= 7 ? 'A true scout.' : 'Easy to sort on paper; harder to catch in your own head at midnight.'}</div><p class="sc-fb">The hard part isn't knowing which is which. It's noticing which one <em>you</em> are being, in the middle of an argument you care about.</p>`; award('g-scout', `${right}/8`); nog(g, right >= 7 ? 'happy' : 'think', right >= 7 ? 'Scout badge earned!' : 'Keep practising!'); return; }
    box.innerHTML = `<div class="sc-card" id="sc-card">${S[i][0]}</div><div class="sc-btns"><button type="button" data-a="soldier">⚔️ Soldier</button><button type="button" data-a="scout">🔭 Scout</button></div><p class="sc-fb" id="sc-fb"></p><span class="sc-prog">${i + 1} / ${S.length}</span>`;
    $$('.sc-btns button', box).forEach(b => b.addEventListener('click', () => {
      if (b.disabled) return; $$('.sc-btns button', box).forEach(x => x.disabled = true);
      const ok = b.dataset.a === S[i][1]; if (ok) right++;
      $('#sc-fb').innerHTML = `<b style="color:${ok ? '#11895a' : '#c0321f'}">${ok ? 'Yes,' : 'Actually,'} ${S[i][1]}.</b> ${S[i][2]}`;
      const card = $('#sc-card'); card.style.setProperty('--dx', b.dataset.a === 'soldier' ? '-140px' : '140px'); card.style.setProperty('--rot', b.dataset.a === 'soldier' ? '-12deg' : '12deg');
      setTimeout(() => card.classList.add('out'), 900); setTimeout(() => { i++; show(); }, 1250);
    }));
  }
  show();
})();

/* ════ G17 decision machine ════ */
(() => {
  const KEY = 'lrn-think-decision';
  const saved = store.get(KEY, {});
  const steps = [['door', '🚪', 'One-way or two-way door?', 'Can you reverse this cheaply if it goes wrong?'], ['pre', '⚰️', 'Pre-mortem', 'It\'s a year from now and this went badly. What\'s the most likely reason?'], ['inv', '🙃', 'Invert', 'What would guarantee this fails? (Then: avoid that.)'], ['ten', '⏱️', '10 / 10 / 10', 'How will you feel about it in 10 minutes, 10 months and 10 years?'], ['base', '📊', 'Base rate', 'How do decisions like this usually turn out for people in your situation?'], ['kill', '🔍', 'What would change your mind?', 'What new fact would make you choose differently?']];
  const box = $('#d-steps'); $('#d-what').value = saved.what || '';
  box.innerHTML = steps.map(([k, i, h, p]) => `<div class="d-step"><h5><i>${i}</i>${h}</h5><p>${p}</p>${k === 'door' ? `<div class="seg2"><button type="button" data-door="two">Two-way (reversible)</button><button type="button" data-door="one">One-way (hard to undo)</button></div>` : `<textarea data-k="${k}" rows="2" aria-label="${h}">${esc(saved[k] || '')}</textarea>`}</div>`).join('');
  let door = saved.door || null;
  const paintDoor = () => $$('[data-door]', box).forEach(b => b.classList.toggle('on', b.dataset.door === door));
  $$('[data-door]', box).forEach(b => b.addEventListener('click', () => { door = b.dataset.door; paintDoor(); save(); })); paintDoor();
  function save() { const s = { what: $('#d-what').value, door }; $$('textarea', box).forEach(t => s[t.dataset.k] = t.value); store.set(KEY, s); return s; }
  box.addEventListener('input', save); $('#d-what').addEventListener('input', save);
  $('#d-make').addEventListener('click', () => {
    const s = save(); if (!s.what.trim()) { toast('First, write what you\'re deciding.'); $('#d-what').focus(); return; }
    const filled = steps.filter(([k]) => k === 'door' ? door : (s[k] || '').trim()).length;
    const card = $('#d-card'); card.hidden = false;
    const li = (l, v) => v && v.trim() ? `<li><b>${l}:</b> ${esc(v.trim())}</li>` : '';
    card.innerHTML = `<h4>📇 ${esc(s.what.trim())}</h4><ul>${door ? `<li><b>Door:</b> ${door === 'two' ? 'two-way. Reversible, so decide fast and adjust.' : 'one-way. Hard to undo, so take your time and get outside views.'}</li>` : ''}${li('Most likely way it fails', s.pre)}${li('Guaranteed failure looks like', s.inv)}${li('10/10/10', s.ten)}${li('Base rate', s.base)}${li('I\'d change my mind if', s.kill)}</ul><p class="verdict">${filled >= 5 ? 'You\'ve thought this through more carefully than most people ever do. Whatever you choose, it\'ll be a good decision, even if the dice land badly.' : 'Fill in a few more tools for a fuller card. Even two or three make a difference.'}</p>`;
    confetti(card); award('g-decide', 'decision card made');
  });
})();

/* ════ finale ════ */
const HAB = [['Notice the click.', 'When an answer feels instantly obvious and the stakes are real, slow down.'], ['Try to prove yourself wrong.', 'Look for the evidence that would break your theory.'], ['Put a number on it.', 'Swap “probably” for a percentage, and keep score.'], ['Ask “out of how many?”', 'Base rates first, vivid details second.'], ['Expect streaks.', 'Randomness is lumpy; coincidences are guaranteed somewhere.'], ['Look for the graveyard.', 'What failed and isn\'t being shown to you?'], ['Name the hidden puppeteer.', 'For every correlation, name one thing that could cause both.'], ['Ignore gone money.', 'Decide on the future, not on what you\'ve already spent.'], ['Update in small steps.', 'Beliefs are dimmers, not switches.'], ['Be a scout.', 'Steelman the other side, and know what would change your mind.']];
$('#habits').innerHTML = HAB.map(([b, s]) => `<li><b>${b}</b> ${s}</li>`).join('');
function paintCert() {
  const c = $('#cert'); if (!c) return;
  const rank = score >= 380 ? ['Scout of the Mind', 'happy'] : score >= 250 ? ['Sharp Thinker', 'happy'] : score >= 120 ? ['Clearing Up Nicely', 'think'] : ['Foggy Noggin (for now)', 'sad'];
  c.innerHTML = `<div class="c-top">Certificate of clarity</div><div class="c-rank">${rank[0]}</div><div class="c-score">${score} / ${MAX} clarity points · ${won.size} of 17 games played</div><p class="c-note">${won.size < 17 ? 'Scroll back up: some games are still waiting for you.' : 'Every game played. The fog has officially lifted.'}</p><div class="seal">CLEAR<br>HEAD<br>★</div>`;
  const fn = $('#fin-nog'); if (fn) fn.innerHTML = nogSVG(rank[1]);
}
paintScore(false); onScroll();
})();
