/* lrn · No.22 · Who Rules, Who Owns */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = n => Math.round(n).toLocaleString('en-IN');
function seeded(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }

/* ════ chrome ════ */
const mast = $('#mast'), hero = $('#hero'), prog = $('#progress'), yearEl = $('#year'), yNum = $('#year-num'), yPlace = $('#year-place');
const secs = $$('section[data-year]');
const tocItems = $$('section[data-ch], .part');
const toc = $('#toc'), tocBtn = $('#toc-btn');
toc.innerHTML = tocItems.map(s => s.classList.contains('part') ? `<a href="#${s.id}" class="part">${esc($('h2', s).textContent)}</a>` : `<a href="#${s.id}"><small>${esc(s.dataset.year)}</small>${esc(s.dataset.ch)}</a>`).join('');
const tocLinks = $$('a', toc);
tocBtn.addEventListener('click', () => { const o = toc.hidden; toc.hidden = !o; tocBtn.setAttribute('aria-expanded', o); });
tocLinks.forEach(a => a.addEventListener('click', () => { toc.hidden = true; tocBtn.setAttribute('aria-expanded', false); }));
document.addEventListener('click', e => { if (!toc.hidden && !toc.contains(e.target) && !tocBtn.contains(e.target)) { toc.hidden = true; tocBtn.setAttribute('aria-expanded', false); } });
let lastY = 0, curYear = '';
function onScroll() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight;
  prog.style.width = (y / h * 100) + '%';
  mast.classList.toggle('solid', y > hh - 80);
  mast.classList.toggle('hide', y > hh && y > lastY + 4); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y;
  yearEl.classList.toggle('show', y > hh * .7);
  const mid = innerHeight * .45; let cur = null;
  secs.forEach(s => { const r = s.getBoundingClientRect(); if (r.top < mid && r.bottom > mid) cur = s; });
  if (cur && cur.dataset.year !== curYear) { curYear = cur.dataset.year; yNum.textContent = curYear; yPlace.textContent = cur.dataset.place; yNum.classList.remove('flip'); void yNum.offsetWidth; yNum.classList.add('flip'); }
  tocLinks.forEach((a, i) => { const r = tocItems[i].getBoundingClientRect(); a.classList.toggle('cur', r.top < mid && r.bottom > mid); });
}
addEventListener('scroll', onScroll, { passive: true });
$$('.prose > p, .prose > h3, .photo, .fig, .q, .cards3 article, .vs2 > div').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .05 });
$$('.rv, .govbars, .korea-bars').forEach(el => io.observe(el));
const lb = $('#lightbox');
$$('.zoomable img').forEach(img => img.addEventListener('click', () => { $('img', lb).src = img.src; $('p', lb).textContent = img.closest('figure').querySelector('figcaption')?.textContent.replace('Tap to enlarge', '') || ''; lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true);
addEventListener('keydown', e => { if (e.key === 'Escape') lb.hidden = true; });

/* ════ FIG 1: map of systems ════ */
(() => {
  const S = [
    ['marx', 'Communism (Marx\'s ideal)', .06, .96, '#8e1b1b', 'Idea', 'A classless, stateless society where everything is owned in common: "from each according to his ability, to each according to his needs." Never achieved anywhere.', 'Described by Marx and Engels; no real-world example.', 'r'],
    ['soviet', 'Soviet-style communism', .05, .07, '#8e1b1b', 'Who owns: the state · Who rules: one party', 'The state owns almost everything and planners set production and prices. A single communist party rules without real elections.', 'USSR (1922–91), Mao\'s China, North Korea, Cuba.', 'r'],
    ['fascism', 'Fascism', .4, .03, '#3b3226', 'Who owns: private, but serving the state · Who rules: one leader', 'Extreme nationalism, one all-powerful leader and party, opposition crushed. Private business kept but bent to the state\'s goals.', 'Mussolini\'s Italy (1922–43), Nazi Germany (1933–45).', 'r'],
    ['absolute', 'Absolute monarchy', .38, .26, '#6b4a8f', 'Who rules: a hereditary monarch', 'One family rules by inheritance, often claiming divine sanction. The economy varies from feudal to modern market.', 'Louis XIV\'s France; Saudi Arabia, Brunei, Oman today.', 'r'],
    ['theocracy', 'Theocracy', .3, .36, '#6b4a8f', 'Who rules: religious leaders', 'Clergy hold final authority, and religious law shapes the state.', 'Iran since 1979; the Vatican.', 'r'],
    ['statecap', 'State capitalism, one-party', .6, .12, '#b23a2a', 'Who owns: mixed, with a strong state · Who rules: one party', 'Markets, private firms and billionaires, but a single party controls politics, banks and key industries.', 'China since Deng\'s reforms; Vietnam.', 'r'],
    ['junta', 'Military dictatorship,|free market', .9, .2, '#3b3226', 'Who owns: private · Who rules: the army', 'Generals rule by force while pursuing free-market policies.', 'Chile under Pinochet (1973–90); South Korea before 1987.', 'l'],
    ['india', 'India, 1950–1991', .36, .62, '#b8862b', 'Who owns: mixed, state-led · Who rules: the people', 'A democracy with a state-directed "mixed economy": five-year plans, public-sector industry and the Licence Raj.', 'Nehru to Rajiv Gandhi; changed course in 1991.', 'r'],
    ['socdem', 'Social democracy', .62, .86, '#2f5d9e', 'Who owns: mostly private · Who rules: the people', 'A market economy with high taxes, strong unions and a generous welfare state.', 'Denmark, Sweden, Norway, Finland; much of Western Europe.', 'r'],
    ['libdem', 'Liberal democracy,|free market', .9, .7, '#2f5d9e', 'Who owns: private · Who rules: the people', 'Elected government, rule of law and a market economy with a lighter welfare state.', 'United States; also UK, Japan and India today, to varying degrees.', 'l'],
    ['anarch', 'Anarchism', .2, .84, '#3e7d5a', 'Who rules: nobody', 'Abolish the state altogether; organise society through voluntary cooperation.', 'Short-lived experiments, e.g. parts of Catalonia in 1936–37.', 'r'],
    ['libert', 'Libertarianism', .96, .97, '#3e7d5a', 'Who owns: private · minimal state', 'The smallest possible state: courts, police, defence. Everything else left to markets and individuals.', 'An ideology more than a country.', 'l']
  ];
  const svg = $('#sysmap'), card = $('#map-card'); const X0 = 60, X1 = 540, Y0 = 440, Y1 = 30;
  const sx = v => X0 + v * (X1 - X0), sy = v => Y0 - v * (Y0 - Y1);
  let g = `<rect x="${X0}" y="${Y1}" width="${X1 - X0}" height="${Y0 - Y1}" fill="#faf6ec" stroke="#cfc4ac"/>`;
  g += `<rect x="${X0}" y="${Y1}" width="${(X1 - X0) / 2}" height="${(Y0 - Y1) / 2}" fill="rgba(178,58,42,.04)"/><rect x="${(X0 + X1) / 2}" y="${Y1}" width="${(X1 - X0) / 2}" height="${(Y0 - Y1) / 2}" fill="rgba(47,93,158,.05)"/><rect x="${X0}" y="${(Y0 + Y1) / 2}" width="${X1 - X0}" height="${(Y0 - Y1) / 2}" fill="rgba(28,25,21,.04)"/>`;
  g += `<line x1="${(X0 + X1) / 2}" x2="${(X0 + X1) / 2}" y1="${Y1}" y2="${Y0}" stroke="#cfc4ac" stroke-dasharray="4 4"/><line x1="${X0}" x2="${X1}" y1="${(Y0 + Y1) / 2}" y2="${(Y0 + Y1) / 2}" stroke="#cfc4ac" stroke-dasharray="4 4"/>`;
  g += `<text x="${X0}" y="${Y0 + 22}" font-family="IBM Plex Sans" font-weight="600" font-size="12" fill="#4d463d">← The state owns &amp; plans</text><text x="${X1}" y="${Y0 + 22}" text-anchor="end" font-family="IBM Plex Sans" font-weight="600" font-size="12" fill="#4d463d">Private owners &amp; markets →</text>`;
  g += `<text transform="translate(${X0 - 14} ${Y0}) rotate(-90)" font-family="IBM Plex Sans" font-weight="600" font-size="12" fill="#4d463d">One ruler or party</text><text transform="translate(${X0 - 14} ${Y1 + 120}) rotate(-90)" text-anchor="end" font-family="IBM Plex Sans" font-weight="600" font-size="12" fill="#4d463d">The people rule ↑</text>`;
  const mx = S[0], so = S[1];
  g += `<defs><marker id="ar" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8e1b1b"/></marker></defs><path d="M${sx(mx[2]) + 6} ${sy(mx[3]) + 16} C ${sx(.2)} ${sy(.6)}, ${sx(.2)} ${sy(.3)}, ${sx(so[2]) + 8} ${sy(so[3]) - 18}" fill="none" stroke="#8e1b1b" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#ar)"/><text x="${sx(.2) + 6}" y="${sy(.5)}" font-family="IBM Plex Sans" font-style="italic" font-size="11.5" fill="#8e1b1b">theory → practice</text>`;
  g += S.map(([k, n, x, y, c, , , , an]) => { const right = an === 'l'; return `<g class="dot" data-k="${k}" tabindex="0" role="button" aria-label="${esc(n.replace('|', ' '))}"><circle class="c" cx="${sx(x)}" cy="${sy(y)}" r="9" fill="${c}" stroke="#fff" stroke-width="2"/><text x="${sx(x) + (right ? -14 : 14)}" y="${sy(y) + 4}" text-anchor="${right ? 'end' : 'start'}" font-family="IBM Plex Sans" font-weight="600" font-size="12" fill="#1c1915">${n.split('|').map((t, i, a) => `<tspan x="${sx(x) + (right ? -14 : 14)}" dy="${i ? 14 : -(a.length - 1) * 7}">${esc(t)}</tspan>`).join('')}</text></g>`; }).join('');
  svg.innerHTML = g;
  function pick(k) { const s = S.find(x => x[0] === k); $$('.dot', svg).forEach(d => d.classList.toggle('on', d.dataset.k === k)); card.innerHTML = `<span class="tag" style="background:${s[4]}">${esc(s[5])}</span><h4>${esc(s[1].replace('|', ' '))}</h4><p>${esc(s[6])}</p><p class="ex"><b>Examples:</b> ${esc(s[7])}</p>`; }
  $$('.dot', svg).forEach(d => { d.addEventListener('click', () => pick(d.dataset.k)); d.addEventListener('keydown', e => { if (e.key === 'Enter') pick(d.dataset.k); }); });
  pick('libdem');
})();

/* ════ FIG 2: who could vote ════ */
(() => {
  const G = [['prop', 'Men with property', '<circle cx="20" cy="12" r="6" fill="#1c1915"/><path d="M10 36 q0-16 10-16 q10 0 10 16Z" fill="#1c1915"/><rect x="26" y="26" width="10" height="9" fill="#b8862b"/>'], ['men', 'All men', '<circle cx="20" cy="12" r="6" fill="#1c1915"/><path d="M10 36 q0-16 10-16 q10 0 10 16Z" fill="#1c1915"/>'], ['women', 'Women', '<circle cx="20" cy="12" r="6" fill="#b23a2a"/><path d="M9 36 L14 20 h12 L31 36Z" fill="#b23a2a"/>'], ['min', 'Racial & ethnic minorities', '<circle cx="14" cy="13" r="5" fill="#6b4a8f"/><circle cx="27" cy="13" r="5" fill="#3e7d5a"/><path d="M6 36 q0-14 8-14 q8 0 8 14Z M19 36 q0-14 8-14 q8 0 8 14Z" fill="#6b4a8f"/>'], ['poor', 'The poor & those who can\'t read', '<circle cx="20" cy="12" r="6" fill="#4d463d"/><path d="M10 36 q0-16 10-16 q10 0 10 16Z" fill="#4d463d"/><path d="M28 8 l6 6 M34 8 l-6 6" stroke="#b23a2a" stroke-width="2"/>']];
  const R = {
    uk: y => ({ prop: y >= 1780 ? 'yes' : 'no', men: y >= 1918 ? 'yes' : y >= 1867 ? 'partial' : 'no', women: y >= 1928 ? 'yes' : y >= 1918 ? 'partial' : 'no', min: y >= 1918 ? 'yes' : y >= 1867 ? 'partial' : 'no', poor: y >= 1918 ? 'yes' : y >= 1884 ? 'partial' : 'no' }),
    us: y => ({ prop: y >= 1789 ? 'yes' : 'no', men: y >= 1856 ? 'yes' : y >= 1789 ? 'partial' : 'no', women: y >= 1920 ? 'yes' : 'no', min: y >= 1965 ? 'yes' : y >= 1870 ? 'partial' : 'no', poor: y >= 1965 ? 'yes' : y >= 1856 ? 'partial' : 'no' }),
    in: y => ({ prop: y >= 1950 ? 'yes' : y >= 1920 ? 'partial' : 'no', men: y >= 1950 ? 'yes' : y >= 1935 ? 'partial' : 'no', women: y >= 1950 ? 'yes' : y >= 1935 ? 'partial' : 'no', min: y >= 1950 ? 'yes' : y >= 1920 ? 'partial' : 'no', poor: y >= 1950 ? 'yes' : 'no' }),
    ch: y => ({ prop: y >= 1848 ? 'yes' : 'no', men: y >= 1848 ? 'yes' : 'no', women: y >= 1971 ? 'yes' : 'no', min: y >= 1848 ? 'yes' : 'no', poor: y >= 1848 ? 'yes' : 'no' })
  };
  const NOTE = {
    uk: y => y < 1832 ? 'Only a small minority of men, those with enough property, could vote; the share of adults was in the low single digits.' : y < 1867 ? 'The Great Reform Act of 1832 widened the vote slightly, to more middle-class men.' : y < 1918 ? 'Reform Acts in 1867 and 1884 gave the vote to many working men, but still not all, and no women.' : y < 1928 ? '1918: all men over 21 and women over 30 who met a property test.' : '1928: women vote on equal terms with men. Universal adult suffrage.',
    us: y => y < 1789 ? 'Still British colonies.' : y < 1856 ? 'The vote is mostly for white men with property; states drop property tests one by one.' : y < 1870 ? 'Most white men can vote. Black Americans, women and Native Americans cannot.' : y < 1920 ? 'The 15th Amendment (1870) gives Black men the vote on paper, but across the South poll taxes, literacy tests and violence block them for nearly a century.' : y < 1965 ? 'Women win the vote in 1920. In the South, Black citizens are still largely shut out.' : 'The Voting Rights Act of 1965 finally enforces the vote for Black Americans.',
    in: y => y < 1920 ? 'Under British rule, Indians have almost no vote in how they are governed.' : y < 1935 ? 'Limited provincial elections, with the vote restricted by property, tax and education: a few percent of adults.' : y < 1950 ? 'The Government of India Act 1935 widens the franchise to roughly a sixth of adults, including some women, still by property and education.' : '1950: the Constitution gives every adult over 21 the vote, regardless of property, literacy, caste, religion or sex. (Lowered to 18 in 1989.)',
    ch: y => y < 1848 ? 'A confederation of cantons with varied, mostly limited rules.' : y < 1971 ? 'All Swiss men can vote from 1848, and Switzerland is famous for direct democracy, but women are excluded nationally.' : 'Swiss women win the national vote in 1971. One canton holds out until a court forces it in 1990.'
  };
  let c = 'uk'; const r = $('#r-year'), box = $('#vote-groups');
  function draw() { const y = +r.value; $('#o-year').textContent = y; const st = R[c](y); box.innerHTML = G.map(([k, n, ic]) => `<div class="vg ${st[k] === 'yes' ? 'yes' : st[k] === 'no' ? 'no' : ''}"><svg viewBox="0 0 40 40">${ic}</svg>${n}<small>${st[k] === 'yes' ? '✓ can vote' : st[k] === 'partial' ? '~ some can' : '✗ no vote'}</small></div>`).join(''); $('#vote-read').textContent = NOTE[c](y); }
  $$('#fig-vote .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-vote .seg').forEach(x => x.classList.toggle('on', x === b)); c = b.dataset.c; draw(); }));
  r.addEventListener('input', draw); draw();
})();

/* ════ FIG 3: FPTP vs PR ════ */
(() => {
  const P = [['Blue Party', '#2f5d9e', .37], ['Red Party', '#b23a2a', .32], ['Gold Party', '#b8862b', .19], ['Green Party', '#3e7d5a', .12]];
  let mode = 'fptp', seed = 5, D = [];
  function elect() {
    const rnd = seeded(seed); D = [];
    for (let d = 0; d < 10; d++) { const w = P.map(p => Math.max(.02, p[2] + (rnd() - .5) * .22)); const s = w.reduce((a, b) => a + b, 0); const cnt = w.map(x => Math.round(x / s * 100)); cnt[0] += 100 - cnt.reduce((a, b) => a + b, 0); D.push(cnt); }
  }
  function draw() {
    const tot = P.map((_, i) => D.reduce((a, d) => a + d[i], 0));
    $('#districts').innerHTML = D.map((d, k) => { const win = d.indexOf(Math.max(...d)); let dots = ''; d.forEach((n, i) => { for (let j = 0; j < n; j++) dots += `<i style="background:${P[i][1]}"></i>`; }); return `<div class="district" style="border-color:${mode === 'fptp' ? P[win][1] : '#cfc4ac'}"><div class="dots">${dots}</div><b style="color:${mode === 'fptp' ? P[win][1] : '#8a8174'}">D${k + 1}${mode === 'fptp' ? ': ' + P[win][0].split(' ')[0] : ''}</b></div>`; }).join('');
    let seats = [0, 0, 0, 0];
    if (mode === 'fptp') D.forEach(d => seats[d.indexOf(Math.max(...d))]++);
    else { for (let s = 0; s < 10; s++) { let b = 0, bv = -1; tot.forEach((v, i) => { const q = v / (seats[i] + 1); if (q > bv) { bv = q; b = i; } }); seats[b]++; } }
    const arr = []; seats.forEach((n, i) => { for (let j = 0; j < n; j++) arr.push(P[i][1]); });
    $('#seats').innerHTML = arr.map(c => `<i style="background:${c}"></i>`).join('') + `<div class="party-key" style="grid-column:1/-1">${P.map((p, i) => `<span><i style="background:${p[1]}"></i>${p[0]}<b>${Math.round(tot[i] / 10)}% votes · ${seats[i]} seat${seats[i] === 1 ? '' : 's'}</b></span>`).join('')}</div>`;
    const top = seats.indexOf(Math.max(...seats));
    $('#fptp-read').innerHTML = mode === 'fptp' ? `The ${P[top][0]} wins <b>${seats[top]} of 10 seats</b> with ${Math.round(tot[top] / 10)}% of the votes. ${seats[top] >= 6 ? 'A majority on a minority of votes: common under first past the post.' : ''} Smaller parties with spread-out support win few or no seats.` : `Seats roughly match vote shares. No party has a majority, so ${seats[top] < 6 ? 'a coalition will be needed to govern.' : 'the largest party can govern alone.'}`;
  }
  $$('#fig-fptp .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-fptp .seg').forEach(x => x.classList.toggle('on', x === b)); mode = b.dataset.v; draw(); }));
  $('#fptp-new').addEventListener('click', () => { seed = Math.floor(Math.random() * 1e6) + 1; elect(); draw(); });
  elect(); draw();
})();

/* ════ FIG 4: pin factory ════ */
(() => {
  const STEPS = ['draw wire', 'straighten', 'cut', 'point', 'grind top', 'make head', 'fit head', 'whiten', 'paper', 'pack'];
  const r = $('#r-steps'), st = $('#pins-stage'), rd = $('#pins-read');
  const worker = (lab, busy) => `<div class="worker"><svg viewBox="0 0 40 50"><circle cx="20" cy="10" r="7" fill="${busy ? '#b8862b' : '#4d463d'}"/><path d="M8 48 q0-24 12-24 q12 0 12 24Z" fill="${busy ? '#b8862b' : '#4d463d'}"/><rect x="4" y="32" width="32" height="5" fill="#8a8174"/></svg>${lab}</div>`;
  function draw() {
    const s = +r.value; const out = Math.round(100 * Math.pow(480, (s - 1) / 17));
    $('#o-steps').textContent = s === 1 ? '1 step (each worker does everything)' : `${s} specialised steps`;
    st.innerHTML = Array.from({ length: 10 }, (_, i) => worker(s === 1 ? 'all steps' : STEPS[Math.floor(i * Math.min(s, 10) / 10)] || 'step ' + (i + 1), s > 1)).join('');
    rd.innerHTML = `<b>${fmt(out)} pins a day</b>for 10 workers, about ${fmt(out / 10)} each. ${s === 18 ? 'Smith\'s famous figure: roughly 4,800 pins per worker, hundreds of times what one person could manage alone.' : s === 1 ? 'Each person doing every step: slow, clumsy, constantly switching tools.' : 'Each worker gets faster at one small task, and no time is lost switching.'}<div class="pinbar"><i style="width:${Math.max(1, out / 48000 * 100)}%"></i></div>`;
  }
  r.addEventListener('input', draw); draw();
})();

/* ════ FIG 5: price controls ════ */
(() => {
  const svg = $('#price'), r = $('#r-price'), q = $('#queue'), rd = $('#price-read');
  const X0 = 50, X1 = 400, Y0 = 280, Y1 = 20; const sx = Q => X0 + Q / 100 * (X1 - X0), sy = P => Y0 - (P - 0) / 80 * (Y0 - Y1);
  const Qd = P => 100 - P, Qs = P => Math.max(0, 2 * P - 20);
  function draw() {
    const p = +r.value; $('#o-price').textContent = '₹' + p;
    const d = Qd(p), s = Qs(p), sold = Math.min(d, s);
    let g = `<line x1="${X0}" x2="${X1}" y1="${Y0}" y2="${Y0}" stroke="#1c1915"/><line x1="${X0}" x2="${X0}" y1="${Y1}" y2="${Y0}" stroke="#1c1915"/>`;
    g += `<text x="${X1}" y="${Y0 + 18}" text-anchor="end" font-family="IBM Plex Sans" font-size="11" fill="#4d463d">loaves per day →</text><text x="${X0 - 8}" y="${Y1 + 6}" text-anchor="end" font-family="IBM Plex Sans" font-size="11" fill="#4d463d">₹</text>`;
    g += `<line x1="${sx(Qd(10))}" y1="${sy(10)}" x2="${sx(Qd(75))}" y2="${sy(75)}" stroke="#2f5d9e" stroke-width="3"/><text x="${sx(Qd(70)) + 8}" y="${sy(70)}" font-family="IBM Plex Sans" font-weight="700" font-size="12" fill="#2f5d9e">demand</text>`;
    g += `<line x1="${sx(Qs(10))}" y1="${sy(10)}" x2="${sx(Qs(60))}" y2="${sy(60)}" stroke="#b8862b" stroke-width="3"/><text x="${sx(Qs(58)) - 50}" y="${sy(60) - 6}" font-family="IBM Plex Sans" font-weight="700" font-size="12" fill="#b8862b">supply</text>`;
    g += `<line x1="${X0}" x2="${X1}" y1="${sy(p)}" y2="${sy(p)}" stroke="#b23a2a" stroke-width="2" stroke-dasharray="6 4"/><text x="${X0 + 6}" y="${sy(p) - 6}" font-family="IBM Plex Mono" font-size="11" fill="#b23a2a">price ₹${p}</text>`;
    if (d !== s) { const a = Math.min(d, s), b = Math.max(d, s); g += `<rect x="${sx(a)}" y="${sy(p) - 7}" width="${sx(b) - sx(a)}" height="14" fill="${d > s ? 'rgba(178,58,42,.25)' : 'rgba(184,134,43,.3)'}"/>`; }
    g += `<circle cx="${sx(60)}" cy="${sy(40)}" r="5" fill="#1c1915"/><text x="${sx(60) + 8}" y="${sy(40) + 16}" font-family="IBM Plex Sans" font-size="11" fill="#1c1915">market price</text>`;
    svg.innerHTML = g;
    const short = Math.max(0, d - s), surplus = Math.max(0, s - d);
    q.innerHTML = '<i></i>'.repeat(Math.round(short / 3));
    rd.innerHTML = Math.abs(p - 40) <= 2 ? `<b>₹40, the market price.</b> Bakers make about 60 loaves and shoppers want about 60. No queue, no waste.` : p < 40 ? `<b>Price fixed at ₹${p}: shortage.</b> People want ${d} loaves but bakers only make ${s}, because at this price it barely pays. ${short} people go home without bread, and queues form (above). Under Soviet planning, this was daily life.` : `<b>Price fixed at ₹${p}: surplus.</b> Bakers make ${s} loaves, shoppers buy only ${d}. ${surplus} loaves go stale on the shelves.`;
  }
  r.addEventListener('input', draw); draw();
})();

/* ════ FIG 6: bakery ════ */
(() => {
  const Q = ['Who owns the bakery?', 'Who decides how much bread to bake?', 'Who sets the price?', 'Who keeps the profit?', 'What if the bakery fails?', 'Who looks after the baker if he falls ill?'];
  const A = {
    cap: [['A private owner, or shareholders.', 'The owner, guessing what customers will buy.', 'The market: whatever customers will pay, with competitors nearby.', 'The owner.', 'It closes. The owner loses money; the workers look for new jobs.', 'Mostly his own savings or private insurance.'], 'Freedom and strong incentives to innovate, at the risk of insecurity and inequality.'],
    soc: [['A private owner.', 'The owner.', 'The market, with safety rules and fairly high taxes.', 'The owner, after paying substantial taxes.', 'It closes, but laid-off bakers get generous benefits and retraining.', 'The state: free healthcare, sick pay and pensions, paid for by taxes.'], 'Markets do the producing; taxes and the welfare state do much of the sharing. The Nordic model.'],
    coop: [['The workers, as a cooperative, or the community.', 'The workers decide together.', 'Mostly still markets, sometimes with price rules.', 'Shared among the workers.', 'The workers share the loss; public support may help.', 'The state, through public services.'], 'Markets may remain, but ownership is shared. Examples include Spain\'s Mondragon cooperatives.'],
    plan: [['The state.', 'Planners in the capital set a quota for the year.', 'Planners fix it, often below the real cost.', 'No profit in the usual sense; any surplus goes to the state.', 'It can\'t really fail: the state covers losses, so there\'s little pressure to improve.', 'The state, in theory: free healthcare and guaranteed jobs, of varying quality.'], 'Security and equality on paper, but shortages, queues and slow innovation in practice.'],
    com: [['Everyone in common; there is no private ownership.', 'The community, according to everyone\'s needs.', 'There are no prices: money has disappeared.', 'There is no profit.', 'In theory, the question doesn\'t arise.', 'The community: "to each according to his needs".'], 'Marx\'s end goal: a stateless, classless society. No country has ever reached it.']
  };
  const box = $('#bakery');
  function draw(k) { box.innerHTML = Q.map((q, i) => `<div class="bk-row" style="animation-delay:${i * 50}ms"><b>${q}</b><span>${A[k][0][i]}</span></div>`).join('') + `<div class="bk-sum">${A[k][1]}</div>`; }
  $$('#fig-bakery .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-bakery .seg').forEach(x => x.classList.toggle('on', x === b)); draw(b.dataset.b); }));
  draw('cap');
})();

/* ════ FIG 7: size of state ════ */
(() => {
  const D = [['France', 57], ['Finland', 55], ['Denmark', 49], ['Germany', 49], ['Sweden', 48], ['United Kingdom', 45], ['Japan', 42], ['United States', 38], ['China', 33], ['India', 29], ['Singapore', 17]];
  const col = v => v >= 50 ? '#2f5d9e' : v >= 40 ? '#5a7fb5' : v >= 30 ? '#b8862b' : '#d9b46a';
  $('#govbars').innerHTML = D.map(([n, v]) => `<div class="gb"><span>${n}</span><div class="bar"><i style="--w:${v}%;background:${col(v)}"></i></div><b>${v}%</b></div>`).join('') + `<div class="gb ussr"><span>USSR, 1980s</span><div class="bar"><i style="--w:100%;background:repeating-linear-gradient(45deg,#b23a2a 0 6px,#8e1b1b 6px 12px)"></i></div><b>~all</b></div>`;
})();

/* ════ FIG 8: hemicycle ════ */
(() => {
  const svg = $('#hemi'), rd = $('#hemi-read');
  const SEC = [['left', 'The left', '#b23a2a', 'Patriots and radicals: more power to the people, an end to aristocratic privilege, limits on the king. From their ranks came the Jacobins.', 0, .4], ['centre', 'The centre', '#8a8174', 'Moderates, nicknamed “the Plain” or “the Marsh,” who swung between sides.', .4, .6], ['right', 'The right', '#2f5d9e', 'Supporters of the king\'s veto, the Church and the nobility: tradition and order.', .6, 1]];
  let g = ''; const cx = 280, cy = 280;
  for (let row = 0; row < 6; row++) { const R = 85 + row * 28, n = 14 + row * 5; for (let k = 0; k < n; k++) { const t = k / (n - 1), a = Math.PI - t * Math.PI; const sec = SEC.find(s => t >= s[4] && t <= s[5]); g += `<circle class="seat" data-s="${sec[0]}" cx="${(cx + Math.cos(a) * R).toFixed(1)}" cy="${(cy - Math.sin(a) * R).toFixed(1)}" r="8" fill="${sec[2]}" opacity=".75"/>`; } }
  g += `<rect x="255" y="262" width="50" height="22" rx="4" fill="#1c1915"/><text x="280" y="277" text-anchor="middle" font-family="IBM Plex Sans" font-size="10" fill="#fff">President</text>`;
  g += SEC.map(s => { const P = { left: [24, 306, 'start'], centre: [280, 28, 'middle'], right: [536, 306, 'end'] }[s[0]]; return `<text x="${P[0]}" y="${P[1]}" text-anchor="${P[2]}" font-family="Abril Fatface" font-size="20" fill="${s[2]}">${s[1]}</text>`; }).join('');
  svg.innerHTML = g;
  function pick(k) { const s = SEC.find(x => x[0] === k); $$('.seat', svg).forEach(c => c.setAttribute('opacity', c.dataset.s === k ? 1 : .25)); rd.innerHTML = `<b style="color:${s[2]}">${s[1]}.</b> ${s[3]}`; }
  $$('.seat', svg).forEach(c => { c.style.cursor = 'pointer'; c.addEventListener('click', () => pick(c.dataset.s)); c.addEventListener('mouseenter', () => pick(c.dataset.s)); });
})();

/* ════ FIG 9: India GDP share ════ */
(() => {
  const IN = [[1500, 24.4], [1600, 22.4], [1700, 24.4], [1820, 16.0], [1870, 12.1], [1913, 7.5], [1950, 4.2], [1973, 3.1], [2000, 5.2], [2023, 7.6]];
  const UK = [[1500, 1.1], [1600, 1.8], [1700, 2.9], [1820, 5.2], [1870, 9.0], [1913, 8.2], [1950, 6.5], [1973, 4.2], [2000, 3.3], [2023, 2.2]];
  const svg = $('#gdp'); const X0 = 50, X1 = 540, Y0 = 260, Y1 = 20; const sx = y => X0 + (y - 1500) / 523 * (X1 - X0), sy = v => Y0 - v / 26 * (Y0 - Y1);
  const path = a => a.map(([y, v], i) => (i ? 'L' : 'M') + sx(y).toFixed(1) + ' ' + sy(v).toFixed(1)).join('');
  let g = `<rect x="${sx(1757)}" y="${Y1}" width="${sx(1947) - sx(1757)}" height="${Y0 - Y1}" fill="rgba(178,58,42,.08)"/><text x="${(sx(1757) + sx(1947)) / 2}" y="${Y1 + 14}" text-anchor="middle" font-family="IBM Plex Sans" font-weight="600" font-size="11" fill="#b23a2a">British rule (Plassey 1757 – 1947)</text>`;
  [0, 5, 10, 15, 20, 25].forEach(v => g += `<line x1="${X0}" x2="${X1}" y1="${sy(v)}" y2="${sy(v)}" stroke="#e7dfcc"/><text x="${X0 - 6}" y="${sy(v) + 4}" text-anchor="end" font-family="IBM Plex Mono" font-size="10" fill="#8a8174">${v}%</text>`);
  [1500, 1600, 1700, 1800, 1900, 2000].forEach(y => g += `<text x="${sx(y)}" y="${Y0 + 18}" text-anchor="middle" font-family="IBM Plex Mono" font-size="10" fill="#8a8174">${y}</text>`);
  g += `<path d="${path(UK)}" fill="none" stroke="#2f5d9e" stroke-width="2.5" stroke-dasharray="6 4"/><path d="${path(IN)}" fill="none" stroke="#b8862b" stroke-width="4" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" class="gdp-line"/>`;
  g += IN.map(([y, v]) => `<circle cx="${sx(y)}" cy="${sy(v)}" r="3.5" fill="#b8862b"/>`).join('');
  g += `<text x="${sx(1500) + 4}" y="${sy(24.4) - 10}" font-family="IBM Plex Sans" font-weight="700" font-size="12" fill="#b8862b">India ≈ ¼ of world GDP</text><text x="${sx(1950) - 8}" y="${sy(4.2) + 20}" text-anchor="end" font-family="IBM Plex Sans" font-weight="700" font-size="12" fill="#b8862b">~4% (1950)</text><text x="${sx(1870) + 6}" y="${sy(9) - 6}" font-family="IBM Plex Sans" font-weight="700" font-size="12" fill="#2f5d9e">United Kingdom</text>`;
  svg.innerHTML = g;
  const st = document.createElement('style'); st.textContent = '.gdp-line{transition:stroke-dashoffset 2s ease}.gdp.in .gdp-line,#fig-gdp.in .gdp-line{stroke-dashoffset:0}'; document.head.appendChild(st);
})();

/* ════ FIG 10: Africa reveal ════ */
(() => {
  const box = $('#africa-cmp'); const shade = document.createElement('div'); shade.className = 'shade'; shade.innerHTML = '<span>⇆</span>'; box.appendChild(shade);
  let pos = .5;
  const set = p => { pos = Math.max(.5, Math.min(1, p)); shade.style.left = (pos * 100) + '%'; };
  const fromEv = e => { const r = box.getBoundingClientRect(); set((e.clientX - r.left) / r.width); };
  let drag = false;
  box.addEventListener('pointerdown', e => { drag = true; box.setPointerCapture(e.pointerId); fromEv(e); });
  box.addEventListener('pointermove', e => { if (drag) fromEv(e); });
  box.addEventListener('pointerup', () => drag = false);
  set(.5);
  new IntersectionObserver(es => { if (es[0].isIntersecting && !RM) { let p = .5; const t = setInterval(() => { p += .012; set(p); if (p >= 1) clearInterval(t); }, 25); } }, { threshold: .6 }).observe(box);
})();

/* ════ FIG 11: Korea ════ */
(() => {
  $('#korea-bars').innerHTML = `<div class="kb"><h5>Income per person (US$, recent estimates)</h5><div class="kb-row"><span>South Korea</span><div class="bar"><i style="--w:100%;background:#2f5d9e"></i></div><b>≈ $33,000</b></div><div class="kb-row"><span>North Korea</span><div class="bar"><i style="--w:3%;background:#8b2a20"></i></div><b>≈ $600–1,100</b></div></div>
  <div class="kb"><h5>Life expectancy at birth (years)</h5><div class="kb-row"><span>South Korea</span><div class="bar"><i style="--w:100%;background:#2f5d9e"></i></div><b>≈ 83</b></div><div class="kb-row"><span>North Korea</span><div class="bar"><i style="--w:88%;background:#8b2a20"></i></div><b>≈ 73</b></div></div>
  <div class="kb"><h5>Free national elections since 1953</h5><div class="kb-row"><span>South Korea</span><div class="bar"><i style="--w:100%;background:#2f5d9e"></i></div><b>since 1987</b></div><div class="kb-row"><span>North Korea</span><div class="bar"><i style="--w:0%;background:#8b2a20"></i></div><b>none</b></div></div>`;
})();

/* ════ quiz ════ */
(() => {
  const Q = [
    ['Everyone gathers on a hillside to vote directly on whether the city should go to war.', ['Direct democracy', 'Representative democracy', 'Absolute monarchy', 'Communism'], 0, 'Athens, 5th century BC: citizens voted on laws and war themselves, with no representatives.'],
    ['Citizens elect a parliament. Private companies compete freely. Taxes are high and pay for free healthcare and university.', ['Communism', 'Social democracy', 'Fascism', 'Feudalism'], 1, 'A market economy plus a big welfare state, chosen democratically: the Nordic model.'],
    ['One party rules with no real elections. The state owns every factory, and planners set the price of everything.', ['State capitalism', 'Social democracy', 'Soviet-style communism', 'Theocracy'], 2, 'A one-party state with a centrally planned economy: the USSR model.'],
    ['A general seizes power in a coup, bans trade unions and opposition parties, and sells state companies to private buyers.', ['Military dictatorship with a market economy', 'Fascism', 'Communism', 'Constitutional monarchy'], 0, 'Authoritarian politics with capitalist economics, as in Chile under Pinochet. The two questions really are separate.'],
    ['A foreign trading company with its own army collects taxes and runs the courts in a conquered land.', ['Mercantilism', 'Colonial imperialism', 'Socialism', 'Direct democracy'], 1, 'The East India Company in Bengal after 1757: empire run by a private company.'],
    ['A charismatic leader promises national rebirth, blames a minority for the country\'s humiliation, and bans every party but his own.', ['Liberalism', 'Anarchism', 'Fascism', 'Social democracy'], 2, 'Extreme nationalism, a single leader and party, and scapegoating: the core of fascism.'],
    ['A king remains head of state, but an elected parliament and prime minister actually govern.', ['Absolute monarchy', 'Constitutional monarchy', 'Theocracy', 'Communism'], 1, 'The king reigns but doesn\'t rule: the UK, Japan, Spain, Sweden.'],
    ['A single communist party rules, but private companies, stock markets and billionaires flourish.', ['Pure communism', 'State capitalism', 'Libertarianism', 'Feudalism'], 1, 'China since Deng\'s reforms: markets under one-party control. The official name is “socialism with Chinese characteristics.”']
  ];
  const box = $('#quiz'); let i = 0, score = 0;
  function show() {
    if (i >= Q.length) { box.innerHTML = `<p class="qz-q">${score} of ${Q.length}. ${score >= 7 ? 'You could teach this.' : score >= 5 ? 'Solid. The tricky ones are the mixes.' : 'The labels are slippery: that\'s the point of this article.'}</p><button type="button" class="qz-next" id="qz-again">Try again</button>`; $('#qz-again').onclick = () => { i = 0; score = 0; show(); }; return; }
    const [q, opts, ans, why] = Q[i];
    box.innerHTML = `<div class="qz-top"><span>Situation ${i + 1} of ${Q.length}</span><span>${score} right</span></div><p class="qz-q">${esc(q)}</p><div class="qz-opts">${opts.map((o, k) => `<button type="button" data-k="${k}">${esc(o)}</button>`).join('')}</div><div id="qz-why"></div>`;
    $$('.qz-opts button', box).forEach(b => b.addEventListener('click', () => {
      const k = +b.dataset.k; $$('.qz-opts button', box).forEach((x, j) => { x.disabled = true; if (j === ans) x.classList.add('right'); });
      if (k === ans) score++; else b.classList.add('wrong');
      $('#qz-why').innerHTML = `<p class="qz-why">${k === ans ? '✓ ' : '✗ '}${esc(why)}</p><button type="button" class="qz-next">${i < Q.length - 1 ? 'Next →' : 'See score'}</button>`;
      $('.qz-next', box).onclick = () => { i++; show(); };
    }));
  }
  show();
})();

/* ════ glossary ════ */
$('#gloss').innerHTML = [
  ['Democracy', 'Who rules', '#2f5d9e', 'Rule by the people, directly or through elected representatives.'],
  ['Republic', 'Who rules', '#2f5d9e', 'A state without a monarch, where power rests with citizens and elected officials.'],
  ['Constitutional monarchy', 'Who rules', '#6b4a8f', 'A monarch is head of state, but elected politicians govern under a constitution.'],
  ['Absolute monarchy', 'Who rules', '#6b4a8f', 'A hereditary ruler with real, largely unchecked power.'],
  ['Authoritarianism', 'Who rules', '#3b3226', 'Power held by a ruler or party without real elections or opposition.'],
  ['Totalitarianism', 'Who rules', '#3b3226', 'The state seeks total control over economy, society and thought.'],
  ['Theocracy', 'Who rules', '#6b4a8f', 'Rule by religious leaders under religious law.'],
  ['Feudalism', 'Who owns', '#8a8174', 'Land held by lords in return for service; peasants bound to the land.'],
  ['Capitalism', 'Who owns', '#b8862b', 'Private ownership of businesses; prices and production set by markets.'],
  ['Socialism', 'Who owns', '#b23a2a', 'Collective or public ownership and control of the economy, for the common good.'],
  ['Social democracy', 'Who owns', '#2f5d9e', 'A market economy plus a large welfare state, chosen through democracy.'],
  ['Communism', 'Who owns', '#8e1b1b', 'Marx\'s goal of a classless, stateless society with common ownership; also the one-party states that claimed to pursue it.'],
  ['Mixed economy', 'Who owns', '#3e7d5a', 'Markets plus government spending and regulation: nearly every real country.'],
  ['Fascism', 'Ideology', '#3b3226', 'Ultranationalist, one-leader, one-party rule that crushes opposition and glorifies the state.'],
  ['Imperialism', 'Over whom', '#b23a2a', 'Extending a state\'s power over other peoples and territories.'],
  ['Colonialism', 'Over whom', '#b23a2a', 'Settling in or directly governing another land, usually for the colonisers\' benefit.']
].map(([t, k, c, d]) => `<div class="gl" style="--c:${c}"><span>${k}</span><h4>${t}</h4><p>${d}</p></div>`).join('');

onScroll();
})();
