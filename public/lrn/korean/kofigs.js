/* lrn · No.43 · From Hangeul to Hoesik — figs 10–18 and the quiz (helpers from ko.js via window.__ko) */
(() => {
'use strict';
const K = window.__ko; if (!K) return;
const { $, $$, esc, clamp, lerp, TAU, ease, seeded, shuffle, C, F, fnt, mk, loop, tween, label, segs, dec, hasBat, rom, say, toast, collect, VOCAB, got, RM } = K;

/* ════ FIG 10 · the number desk ════ */
(() => {
  const ko = $('#num-ko'), ro = $('#num-rom'), en = $('#num-en'), ctr = $('#num-ctrls'), out = $('#num-read'); if (!ko) return;
  const D = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  function sino4(n) { let s = ''; [[1000, '천'], [100, '백'], [10, '십']].forEach(([u, w]) => { const d = Math.floor(n / u) % 10; if (d) s += (d === 1 ? '' : D[d]) + w; }); return s + D[n % 10]; }
  function sino(n) { if (n === 0) return '영'; const man = Math.floor(n / 10000), rest = n % 10000; return (man ? (man === 1 ? '' : sino4(man)) + '만' + (rest ? ' ' : '') : '') + (rest ? sino4(rest) : ''); }
  const TEN = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'], ONE = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'], CNT = { '하나': '한', '둘': '두', '셋': '세', '넷': '네' };
  function native(n, counter) { const t = Math.floor(n / 10), o = n % 10; let one = ONE[o]; if (counter && CNT[one]) one = CNT[one]; let ten = TEN[t]; if (counter && t === 2 && o === 0) ten = '스무'; return ten + one; }
  let mode = 'time', v = { h: 3, m: 30, age: 24, won: 4500 };
  const SL = { time: [['h', 'Hour', 1, 12, 1], ['m', 'Minutes', 0, 55, 5]], age: [['age', 'Age', 1, 80, 1]], won: [['won', 'Price (₩)', 500, 100000, 500]] };
  function controls() { ctr.innerHTML = SL[mode].map(([k, l, a, b, s]) => `<div class="ctrl"><label for="n-${k}">${l}</label><input type="range" id="n-${k}" min="${a}" max="${b}" step="${s}" value="${v[k]}"><output id="no-${k}"></output></div>`).join('');
    SL[mode].forEach(([k]) => $('#n-' + k).addEventListener('input', e => { v[k] = +e.target.value; show(); })); }
  let text = '';
  function show() {
    let html, plain, eng, note;
    if (mode === 'time') { const h = native(v.h, true), m = v.m ? sino(v.m) : ''; $('#no-h').textContent = v.h; $('#no-m').textContent = String(v.m).padStart(2, '0');
      html = `<span class="n">${h}</span> 시${v.m ? ` <span class="s">${m}</span> 분` : ''}`; plain = `${h} 시${v.m ? ` ${m} 분` : ''}`; eng = `${v.h}:${String(v.m).padStart(2, '0')}`;
      note = `Hour <span class="g">${h}</span> is native Korean (${v.h} → ${native(v.h, false)}, shortened before 시). ${v.m ? `Minutes <b>${m}</b> are Sino-Korean.` : 'On the hour, no minutes needed.'}${v.m === 30 ? ' You can also say <b>반</b> (half): ' + h + ' 시 반.' : ''}`; }
    else if (mode === 'age') { const a = native(v.age, true); $('#no-age').textContent = v.age;
      html = `<span class="n">${a}</span> 살`; plain = `${a} 살`; eng = `${v.age} years old`;
      note = `Age uses native numbers with the counter 살. ${v.age === 20 ? '스물 shortens to <b>스무</b> before a counter.' : [1, 2, 3, 4].includes(v.age % 10) && v.age !== 20 ? `${native(v.age % 10, false)} shortens to <b>${native(v.age % 10, true)}</b> before a counter.` : ''} Since June 2023 official ages use the international system.`; }
    else { const w = sino(v.won); $('#no-won').textContent = '₩' + v.won.toLocaleString('en-IN');
      html = `<span class="s">${w}</span> 원`; plain = `${w} 원`; eng = `₩${v.won.toLocaleString('en-US')}`;
      note = `Money is always Sino-Korean. Korean groups by <b>만</b> (10,000): ₩${v.won.toLocaleString('en-US')} = ${v.won >= 10000 ? `${Math.floor(v.won / 10000) === 1 ? '' : Math.floor(v.won / 10000) + ' × '}만${v.won % 10000 ? ' + ' + (v.won % 10000).toLocaleString('en-US') : ''}` : 'under one 만'}. At roughly ₹6 per ₩100, that’s about ₹${Math.round(v.won * .06).toLocaleString('en-IN')}.`; }
    ko.innerHTML = html; ro.textContent = rom(plain); en.textContent = eng; out.innerHTML = note; text = plain;
  }
  segs('num-mode', m => { mode = m; controls(); show(); });
  $('#num-say').addEventListener('click', () => say(text));
  controls(); show();
})();

/* ════ FIG 11 · how much do you need to know? ════ */
(() => {
  const el = $('#inp-text'), rg = $('#r-cov'), out = $('#inp-read'); if (!el) return;
  const TXT = 'Rain is falling on the bus stop. Ji-woo stands alone, holding a broken umbrella and a letter she has not opened. A car stops across the street. Min-jun gets out, breathless, his coat soaked through. He walks towards her slowly, as if she might disappear. She looks at him and says nothing. He takes the umbrella from her hand, wraps his own coat around her shoulders, and quietly asks whether she has eaten. She laughs for the first time in weeks, and the letter finally slips into the puddle at her feet.';
  const COMMON = new Set('the a an and to she he her his him is in of at on for not but has as if from it into first time out says asks'.split(' '));
  const r = seeded(98); const tok = TXT.split(/(\s+)/);
  const words = tok.map((t, i) => ({ t, i, w: /\S/.test(t) })).filter(x => x.w);
  words.forEach(x => { const bare = x.t.toLowerCase().replace(/[^a-z-]/g, ''); x.rank = COMMON.has(bare) ? r() * .35 : .3 + r() * .7 + (bare.length > 6 ? .15 : 0); });
  const order = words.slice().sort((a, b) => b.rank - a.rank);
  function show() {
    const cov = +rg.value / 100, hide = new Set(order.slice(0, Math.round((1 - cov) * words.length)).map(x => x.i));
    $('#o-cov').textContent = Math.round(cov * 100) + '%';
    el.innerHTML = tok.map((t, i) => hide.has(i) ? `<span class="unk">${esc(t)}</span>` : esc(t)).join('');
    const p = cov * 100;
    out.innerHTML = p < 85 ? `<span class="r">Noise.</span> At <b>${Math.round(p)}%</b> you can’t follow the story. For a beginner, most dramas feel like this. Step down: children’s shows on YouTube, beginner podcasts, or Easy Korean street interviews with both subtitles on.` : p < 95 ? `<b>${Math.round(p)}%</b>: hard work. You get the gist but miss key moments. This is “dual subtitles and pause a lot” territory, fine for one scene you study closely, exhausting for a whole episode.` : p < 98 ? `<b>${Math.round(p)}%</b>: the learning zone. The story is clear and the gaps are guessable from context. This is where you pick up new words without trying.` : `<span class="g">${Math.round(p)}%</span>: comfortable, the level Hu and Nation linked to reading fiction without help. Binge freely: this is where fluency gets built.`;
  }
  rg.addEventListener('input', show); show();
})();

/* ════ FIG 12 · drama phrasebook + scenes ════ */
(() => {
  const pb = $('#pb'), sc = $('#scene'), out = $('#pb-read'); if (!pb) return;
  const PH = [['진짜?', 'jinjja?', 'really?', 'Disbelief, delight, suspicion: the most useful word in any drama.'], ['대박', 'daebak', 'awesome! / jackpot', 'Big news, good or shocking. Originally “a big hit”.'], ['아이고', 'aigo', 'oh dear / ugh', 'Sighs, aches, frustration, sympathy. Every grandmother’s favourite.'], ['잠깐만', 'jamkkanman', 'wait a sec', 'Shouted at someone walking away, usually in the rain.'], ['미안해', 'mianhae', 'sorry (casual)', 'Between close people. With strangers: 죄송합니다.'], ['가자', 'gaja', 'let’s go!', 'Casual “let’s” form of 가다. Heard before every road trip and every fight.'], ['어떡해', 'eotteokae', 'what do I do?!', 'Panic, guilt, or a friend’s tragedy.'], ['배고파', 'baegopa', 'I’m hungry', 'Casual. Usually followed by ramyeon.'], ['보고 싶어', 'bogo sipeo', 'I miss you', 'Literally “I want to see (you)”.'], ['뭐야', 'mwoya', 'what is it? / what the…', 'Confusion or irritation, depending on the tone.']];
  pb.innerHTML = PH.map((p, i) => `<button type="button" data-i="${i}"><b>${p[0]}</b><small>${p[1]}</small></button>`).join('');
  pb.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (!b) return; const p = PH[+b.dataset.i]; $$('button', pb).forEach(x => x.classList.toggle('on', x === b)); say(p[0].replace('?', '')); collect(p[0].replace('?', ''));
    out.innerHTML = `<b>${p[0]}</b> (${p[1]}): ${p[2]}. ${p[3]} <span class="g">Added to your notebook.</span>`; });
  const SC = [['Your best friend calls: she got the marketing job at a Korean company.', '대박!', ['미안해', '배고파']], ['The lead has turned to leave. You need ten more seconds to say it.', '잠깐만!', ['가자!', '보고 싶어']], ['Grandma sits down heavily after carrying the shopping up four floors.', '아이고…', ['진짜?', '뭐야']], ['Late at night, on the phone, three months apart.', '보고 싶어', ['배고파', '대박']], ['You’ve locked the car keys inside the car, and the meeting is in ten minutes.', '어떡해!', ['가자!', '진짜?']], ['Your friend swears she saw your favourite actor buying kimbap downstairs.', '진짜?', ['미안해', '아이고']]];
  let i = 0, s = 0;
  function ask() {
    if (i >= SC.length) { sc.innerHTML = `<h5>Scene quiz · done</h5><p>${s}/${SC.length}. ${s >= 5 ? 'You’re ready for episode one with Korean subtitles.' : 'Tap the cards above to hear them again, then replay.'}</p><button type="button" class="btn sm" id="sc-again">Replay</button>`; $('#sc-again').addEventListener('click', () => { i = 0; s = 0; ask(); }); return; }
    const [q, a, wr] = SC[i], opts = shuffle([a, ...wr], seeded(i + 5)); let done = false;
    sc.innerHTML = `<h5>Scene ${i + 1} of ${SC.length} · what do they say?</h5><p>${q}</p><div class="so-o">${opts.map(o => `<button type="button" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
    $$('.so-o button', sc).forEach(b => b.addEventListener('click', () => { if (done) return; done = true; const ok = b.dataset.v === a; if (ok) s++; b.classList.add(ok ? 'right' : 'wrong'); $$('.so-o button', sc).forEach(x => { if (x.dataset.v === a) x.classList.add('right'); }); say(a.replace(/[!?…]/g, ''));
      out.innerHTML = ok ? `<span class="g">Perfect line.</span> <b>${a}</b>` : `The script says <b>${a}</b>.`; setTimeout(() => { i++; ask(); }, 1500); }));
  }
  ask();
})();

/* ════ FIG 13 · the tissue test ════ */
(() => {
  const o = mk('tscv', { mh: 260 }), btns = $('#ts-btns'), out = $('#ts-read'); if (!btns) return;
  const FAM = [[['가', 'plain', 'ग / soft क'], ['카', 'aspirated', 'ख'], ['까', 'tense', 'tight क']], [['다', 'plain', 'द'], ['타', 'aspirated', 'थ'], ['따', 'tense', 'tight त']], [['바', 'plain', 'ब'], ['파', 'aspirated', 'फ (a real p+h)'], ['빠', 'tense', 'tight प']], [['자', 'plain', 'ज'], ['차', 'aspirated', 'छ'], ['짜', 'tense', 'tight च']], [['사', 'plain', 'स, soft and breathy'], ['싸', 'tense', 'a hard, hissing स']]];
  const PUFF = { plain: .35, aspirated: 1, tense: .05 }, TENS = { plain: .2, aspirated: .35, tense: 1 };
  let fi = 0, cur = null, t0 = -9, puff = 0, tens = 0, now = 0, parts = [];
  function buttons() { btns.style.gridTemplateColumns = `repeat(${FAM[fi].length},minmax(0,1fr))`; btns.innerHTML = FAM[fi].map((x, i) => `<button type="button" data-i="${i}"><b>${x[0]}</b><small>${x[1]}</small><i>≈ ${x[2]}</i></button>`).join(''); }
  function hit(i) { cur = FAM[fi][i]; $$('button', btns).forEach((b, k) => b.classList.toggle('on', k === i)); t0 = now; puff = PUFF[cur[1]]; tens = TENS[cur[1]]; say(cur[0], .7);
    for (let k = 0; k < Math.round(puff * 26); k++) parts.push({ x: 0, y: (Math.random() - .5) * 18, v: 160 + Math.random() * 240 * puff, life: 1 });
    out.innerHTML = cur[1] === 'aspirated' ? `<b>${cur[0]}</b>: a big puff, and the tissue jumps. Hindi speakers already make this: ${cur[2]}.` : cur[1] === 'tense' ? `<b>${cur[0]}</b>: no puff at all; the tissue barely moves. Tighten your throat and say it crisply, a little higher. Close to ${cur[2]}.` : `<b>${cur[0]}</b>: a small, relaxed puff. Close to ${cur[2]}; between vowels it softens further.`;
    if (RM) o.draw(); }
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    const dt0 = now - t0, k = Math.exp(-dt0 * 1.1), swing = puff * k * Math.sin(Math.min(dt0, 3) * 9) * .5 + puff * k * .6;
    const mx = W * (sm ? .14 : .16), my = H * .48;
    // mouth: simple lips
    c.fillStyle = C.k; c.beginPath(); c.ellipse(mx, my, sm ? 26 : 38, sm ? 13 : 18, 0, 0, TAU); c.fill(); c.fillStyle = C.night; c.beginPath(); c.ellipse(mx + 2, my, sm ? 15 : 22, Math.max(2, (sm ? 6 : 9) * (1 - tens * .5) * (dt0 < .4 ? 1 : .5)), 0, 0, TAU); c.fill();
    if (cur) { c.font = fnt(700, sm ? 36 : 52); c.fillStyle = C.ink; c.textAlign = 'center'; c.fillText(cur[0], mx, my - (sm ? 40 : 56)); }
    // air
    parts.forEach(p => { c.fillStyle = `rgba(140,200,255,${p.life * .7})`; c.beginPath(); c.arc(mx + 30 + p.x, my + p.y, 3 + (1 - p.life) * 5, 0, TAU); c.fill(); });
    // tissue hanging from a clip
    const tx = W * (sm ? .62 : .5), ty = H * .12, th = H * .7, tw = sm ? 70 : 90, bend = swing * (sm ? 80 : 120);
    c.fillStyle = C.ax; c.fillRect(tx - tw / 2 - 10, ty - 8, tw + 20, 8);
    c.fillStyle = 'rgba(246,241,227,.92)'; c.beginPath(); c.moveTo(tx - tw / 2, ty); c.lineTo(tx + tw / 2, ty);
    c.quadraticCurveTo(tx + tw / 2 + bend * .3, ty + th * .55, tx + tw / 2 + bend, ty + th); c.lineTo(tx - tw / 2 + bend, ty + th); c.quadraticCurveTo(tx - tw / 2 + bend * .3, ty + th * .55, tx - tw / 2, ty); c.fill();
    c.strokeStyle = 'rgba(14,31,29,.15)'; for (let q = 1; q < 4; q++) { c.beginPath(); c.moveTo(tx - tw / 2 + q * tw / 4, ty); c.quadraticCurveTo(tx - tw / 2 + q * tw / 4 + bend * .3, ty + th * .55, tx - tw / 2 + q * tw / 4 + bend, ty + th); c.stroke(); }
    // meters
    const bx = W * (sm ? .1 : .72), bw = sm ? W * .8 : W * .22, by = sm ? H * .9 : H * .3;
    if (!sm) { [['puff of air', puff * Math.max(k, .25), C.s], ['throat tension', tens, C.y]].forEach(([l, v, col], i) => { const y = by + i * 70; c.font = fnt(600, 13); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText(l, bx, y - 10); c.fillStyle = C.line; c.fillRect(bx, y, bw, 14); c.fillStyle = col; c.fillRect(bx, y, bw * clamp(v, 0, 1), 14); }); }
    else { c.font = fnt(600, 11.5); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText(`air ${'●'.repeat(Math.round(puff * 5)) || '○'}   tension ${'●'.repeat(Math.round(tens * 5))}`, 12, H - 10); }
    if (!cur) { c.font = fnt(500, 14); c.fillStyle = C.ax; c.textAlign = 'center'; c.fillText('Press a sound below', mx + (sm ? 40 : 60), my + (sm ? 44 : 60)); }
  };
  loop($('#fig-tissue'), (t, dt) => { now = t; parts.forEach(p => { p.x += p.v * dt; p.life -= dt * 1.4; }); parts = parts.filter(p => p.life > 0); o.draw(); });
  segs('ts-fam', v => { fi = +v; cur = null; buttons(); o.draw(); out.innerHTML = 'Press each sound and compare the tissue.'; });
  btns.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) hit(+b.dataset.i); });
  buttons(); o.draw(); out.innerHTML = 'Press each sound and compare the tissue.';
})();

/* ════ FIG 14 · forgetting curve ════ */
(() => {
  const o = mk('fgcv', { mh: 300 }), rg = $('#r-rev'), out = $('#fg-read'); if (!rg) return;
  let mode = 'space';
  const SCHED = { space: [1, 3, 7, 14, 24], cram: [.1, .3, .6, 1, 1.5] };
  function curve(n, m) { const rv = SCHED[m].slice(0, n); let S = 1.2, last = 0, pts = [], k = 0; for (let d = 0; d <= 30.001; d += .05) { if (k < rv.length && d >= rv[k]) { const R = Math.exp(-(rv[k] - last) / S); S = S * (1 + 3.5 * (1 - R)); last = rv[k]; k++; } pts.push([d, Math.exp(-(d - last) / S)]); } return { pts, rv, end: pts[pts.length - 1][1] }; }
  o.draw = () => {
    const { c, W, H, sm } = o, n = +rg.value; $('#o-rev').textContent = n;
    c.clearRect(0, 0, W, H);
    const X0 = sm ? 40 : 54, X1 = W - 16, Y0 = H - 34, Y1 = 18, sx = d => X0 + d / 30 * (X1 - X0), sy = v => Y0 - v * (Y0 - Y1);
    c.font = fnt(500, 11, F.mono); c.textAlign = 'right'; c.textBaseline = 'middle';
    [0, .25, .5, .75, 1].forEach(v => { c.strokeStyle = v ? C.grid : C.grid2; c.beginPath(); c.moveTo(X0, sy(v)); c.lineTo(X1, sy(v)); c.stroke(); c.fillStyle = C.ax; c.fillText(Math.round(v * 100) + '%', X0 - 7, sy(v)); });
    c.textAlign = 'center'; c.textBaseline = 'alphabetic'; [0, 5, 10, 15, 20, 25, 30].forEach(d => { if (sm && d % 10) return; c.fillStyle = C.ax; c.fillText('day ' + d, clamp(sx(d), X0 + 18, X1 - 22), H - 12); });
    const other = curve(n, mode === 'space' ? 'cram' : 'space'), me = curve(n, mode), none = curve(0, 'space');
    const path = (pts, col, w, a) => { c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([d, v], i) => i ? c.lineTo(sx(d), sy(v)) : c.moveTo(sx(d), sy(v))); c.stroke(); c.globalAlpha = 1; };
    path(none.pts, C.mute, 1.5, .8); if (n) path(other.pts, mode === 'space' ? C.p : C.j, 2, .35); path(me.pts, mode === 'space' ? C.j : C.p, 3.5, 1);
    me.rv.forEach(d => { c.fillStyle = C.y; c.beginPath(); c.arc(sx(d), sy(1), 5, 0, TAU); c.fill(); });
    label(c, `day 30: ${Math.round(me.end * 100)}%`, X1 - 4, sy(me.end) - 10, mode === 'space' ? C.j : C.p, 'right');
    if (!sm) label(c, 'no review', sx(4), sy(.06), C.ax, 'left');
    out.innerHTML = n === 0 ? `No reviews: by day 30 the word is <b>gone</b>. That’s Ebbinghaus’s curve, and it’s why “I learned 50 words last month” usually means “I learned 5”.` : mode === 'space' ? `${n} spaced review${n > 1 ? 's' : ''} (days ${me.rv.map(d => Math.round(d)).join(', ')}): on day 30 you still have about <b>${Math.round(me.end * 100)}%</b>. The same ${n} review${n > 1 ? 's' : ''} crammed into the first day${n > 3 ? ' and a half' : ''} would leave <b>${Math.round(other.end * 100)}%</b>.` : `${n} crammed review${n > 1 ? 's' : ''}: it feels great on day one, but by day 30 you keep about <b>${Math.round(me.end * 100)}%</b>. Spacing the same reviews out keeps <b>${Math.round(other.end * 100)}%</b>.`;
  };
  rg.addEventListener('input', o.draw); segs('fg-mode', m => { mode = m; o.draw(); }); o.draw();
})();

/* ════ FIG 15 · 자기소개 builder ════ */
(() => {
  const pick = $('#si-pick'), ol = $('#si-lines'), out = $('#si-read'); if (!pick) return;
  const KEY = 'lrn-korean-intro';
  const OPT = {
    name: ['Name', [['리야', 'Riya'], ['아디티야', 'Aditya'], ['프리야', 'Priya'], ['아르준', 'Arjun'], ['아난야', 'Ananya'], ['라훌', 'Rahul'], ['카비르', 'Kabir'], ['이샤', 'Isha'], ['로한', 'Rohan'], ['미라', 'Meera'], ['비크람', 'Vikram'], ['사나', 'Sana']]],
    city: ['From', [['뭄바이', 'Mumbai'], ['델리', 'Delhi'], ['푸네', 'Pune'], ['벵갈루루', 'Bengaluru'], ['첸나이', 'Chennai'], ['콜카타', 'Kolkata'], ['하이데라바드', 'Hyderabad'], ['자이푸르', 'Jaipur']]],
    job: ['Job', [['마케터', 'a marketer'], ['회사원', 'an office worker'], ['학생', 'a student'], ['엔지니어', 'an engineer'], ['디자이너', 'a designer'], ['개발자', 'a software developer'], ['교사', 'a teacher']]],
    hob: ['Hobby', [['드라마 보기', 'watching dramas'], ['요리', 'cooking'], ['여행', 'travelling'], ['음악 듣기', 'listening to music'], ['크리켓', 'cricket'], ['운동', 'working out'], ['독서', 'reading']]],
    goal: ['Why Korean', [['한국 회사에서 일하고 싶어요.', 'I want to work at a Korean company.'], ['한국 친구를 많이 사귀고 싶어요.', 'I want to make lots of Korean friends.'], ['자막 없이 드라마를 보고 싶어요.', 'I want to watch dramas without subtitles.'], ['한국에 여행 가고 싶어요.', 'I want to travel to Korea.']]] };
  let st = { name: 0, city: 2, job: 0, hob: 0, goal: 0 }; try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  pick.innerHTML = Object.entries(OPT).map(([k, [l, arr]]) => `<label>${l}<select data-k="${k}">${arr.map((x, i) => `<option value="${i}"${i === +st[k] ? ' selected' : ''}>${x[0]} · ${x[1]}</option>`).join('')}</select></label>`).join('');
  const cop = w => hasBat(w) ? '이에요' : '예요';
  let lines = [];
  function show() {
    const g = k => OPT[k][1][+st[k]];
    const [nm, nmE] = g('name'), [ct, ctE] = g('city'), [jb, jbE] = g('job'), [hb, hbE] = g('hob'), [gl, glE] = g('goal');
    lines = [[`안녕하세요. 저는 ${nm}${cop(nm)}.`, `Hello. I’m ${nmE}.`], [`인도 ${ct}에서 왔어요.`, `I’m from ${ctE}, India.`], [`저는 ${jb}${cop(jb)}.`, `I’m ${jbE}.`], [`제 취미는 ${hb}${cop(hb)}.`, `My hobby is ${hbE}.`], ['요즘 한국어를 공부하고 있어요.', 'These days I’m studying Korean.'], [gl, glE], ['잘 부탁드립니다!', 'Nice to meet you, and I look forward to getting along!']];
    ol.innerHTML = lines.map(([k, e], i) => `<li data-i="${i}">${k}<small>${rom(k)}</small><span>${e}</span></li>`).join('');
    out.innerHTML = `Notice the batchim rule at work: ${nm}${cop(nm)} (${hasBat(nm) ? `${nm} ends in a consonant → 이에요` : `${nm} ends in a vowel → 예요`}), ${jb}${cop(jb)}. Tap a line to hear it alone.`;
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }
  pick.addEventListener('change', e => { const s = e.target.closest('select'); if (s) { st[s.dataset.k] = +s.value; show(); } });
  ol.addEventListener('click', e => { const li = e.target.closest('li'); if (!li) return; $$('li', ol).forEach(x => x.classList.toggle('say', x === li)); say(lines[+li.dataset.i][0]); });
  $('#si-say').addEventListener('click', () => say(lines.map(l => l[0]).join(' '), .78));
  $('#si-copy').addEventListener('click', () => { const t = lines.map(l => `${l[0]}\n${rom(l[0])}\n${l[1]}`).join('\n\n'); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Copied. Paste it into your notes or your Anki deck.'), () => toast('Couldn’t copy here: select the text instead.')); });
  show();
})();

/* ════ FIG 16 · a day at the Seoul office ════ */
(() => {
  const el = $('#office'), out = $('#office-read'); if (!el) return;
  const Q = [['09:00', 'Your first morning. The team head introduces you to everyone. You finish your short introduction with…', ['잘 부탁드립니다!', '대박!', '사랑해요!'], 0, '잘 부탁드립니다 (“I humbly ask for your kindness”) closes every introduction and every new working relationship.'],
    ['09:20', 'A manager from a partner company hands you their name card.', ['Take it in one hand and pocket it', 'Take it with both hands, read it, place it on the table', 'Take a photo of it and hand it back'], 1, 'Two hands and a moment of attention show respect. Pocketing a card at once feels dismissive.'],
    ['11:00', 'The team head asks you to send her the campaign deck by noon.', ['알았어!', '네, 알겠습니다.', '진짜?'], 1, '네, 알겠습니다 (“yes, understood”, formal) is the standard reply to an instruction from a senior. 알았어 is 반말, for friends.'],
    ['12:30', 'Your 팀장님 is paying for the team lunch. Before you start eating, you say…', ['잘 먹겠습니다!', '배고파!', '건배!'], 0, '잘 먹겠습니다 (“I’ll eat well”) thanks whoever is treating you. After the meal: 잘 먹었습니다.'],
    ['15:00', 'You need to address your manager, Kim Ji-hye, the team head, in a meeting.', ['지혜 씨', '김 팀장님', '언니'], 1, 'Surname + title + 님. A senior’s given name, or a family word like 언니, would be far too familiar at work.'],
    ['18:30', 'A colleague wraps up a long presentation. Afterwards you tell him…', ['수고하셨습니다!', '미안해요.', '아이고!'], 0, '수고하셨습니다 (“you’ve worked hard”) thanks people for effort: after presentations, at the end of the day, after a long call.'],
    ['19:00', 'You need to leave, but your team head is still working.', ['안녕!', '먼저 가보겠습니다.', '잘 먹겠습니다.'], 1, '먼저 가보겠습니다 (“I’ll head off first”) politely acknowledges you’re leaving before a senior. A bow helps. And thankfully, staying late just for show is fading.'],
    ['21:00', '회식 at a barbecue place. Your team head pours you a glass.', ['Hold the glass out with one hand', 'Hold it with both hands, and say 감사합니다', 'Wave it away and pour your own'], 1, 'Receive a drink with two hands (or one hand supporting the other wrist). Then return the favour: juniors usually pour for seniors. You can always pour yourself a soft drink instead of soju.']];
  const res = {};
  el.innerHTML = Q.map((q, i) => `<div class="so" data-i="${i}"><span><i>${q[0]}</i>${esc(q[1])}</span><div class="bt">${q[2].map((o, k) => `<button type="button" data-k="${k}">${esc(o)}</button>`).join('')}</div><p class="why">${esc(q[4])}</p></div>`).join('');
  el.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b) return; const row = b.closest('.so'), i = +row.dataset.i; if (row.classList.contains('done')) return; const q = Q[i], ok = +b.dataset.k === q[3]; res[i] = ok;
    row.classList.add('done', ok ? 'ok' : 'bad'); b.classList.add(ok ? 'right' : 'wrong'); $$('button', row)[q[3]].classList.add('right');
    if (/[가-힣]/.test(q[2][q[3]])) { const w = q[2][q[3]].replace(/[!?.]/g, '').replace('Hold it with both hands, and say ', ''); say(w); const map = { '네, 알겠습니다': '네, 알겠습니다', '먼저 가보겠습니다': '먼저 가보겠습니다' }; if (map[w]) collect(map[w]); }
    const n = Object.keys(res).length, s = Object.values(res).filter(Boolean).length;
    out.innerHTML = n < Q.length ? `${s} of ${n} right so far.` : `<b>${s} of ${Q.length}</b>. ${s >= 7 ? '수고하셨습니다! You’d survive week one with grace.' : 'Read the explanations: these rituals matter more than grammar in your first month.'}`; });
  out.innerHTML = 'Eight moments, from 9 am to the 회식.';
})();

/* ════ FIG 17 · first-year road map ════ */
(() => {
  const el = $('#road'), rg = $('#r-rmin'), out = $('#road-read'); if (!el) return;
  const KEY = 'lrn-korean-road';
  let done; try { done = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { done = {}; }
  let goal = 'work';
  const PH = [
    { h: [0, 20], t: 'Hangeul and survival', items: [['a1', 'Learn Hangeul with a free YouTube video (GO! Billy Korean or Talk To Me In Korean)'], ['a2', 'Unit 0 of <em>How to Study Korean</em>, then read every sign and packet you see'], ['a3', 'Learn 20 survival phrases: 안녕하세요, 감사합니다, 천천히 말씀해 주세요…'], ['a4', 'Install <em>Anki</em> (desktop, web or AnkiDroid) and start your own deck']] },
    { h: [20, 200], t: 'The grammar spine · TOPIK 1 track', items: [['b1', 'Follow ONE spine in order: <em>Talk To Me In Korean</em> Levels 1–2, or <em>How to Study Korean</em> Unit 1'], ['b2', 'Audit Yonsei’s <em>First Step Korean</em> on Coursera'], ['b3', '10 new Anki cards a day: sentences, with audio'], ['b4', 'Write and memorise your 자기소개 (Fig. 15)'], ['b5', 'Optional: <em>Duolingo</em> for a daily streak, not as your spine']] },
    { h: [200, 400], t: 'Ears and first conversations · TOPIK 2 track', items: [['c1', 'Install <em>Language Reactor</em>; watch one easy episode five times'], ['c2', 'Shadow one 10-second clip a day (Easy Korean, TTMIK podcasts)'], ['c3', 'Find a partner on <em>HelloTalk</em> or <em>Tandem</em>: voice notes every week'], ['c4', 'Try a free past TOPIK I paper from the official TOPIK website']] },
    { h: [400, 600], t: 'The intermediate grind · TOPIK 3 track', items: [['d1', '<em>Sejong Korean</em> books 3–4 on Nuri-Sejong Hakdang'], ['d2', 'A three-line diary every day, corrected on HelloTalk'], ['d3', 'Switch drama subtitles to Korean only'], ['d4', 'A weekly video call with your exchange partner'], ['d5', { work: 'Sit TOPIK II if you want a certificate for your CV', talk: 'Plan a first trip: do it all in Korean' }]] },
    { h: [600, 800], t: { work: 'Working Korean · TOPIK 4 track', talk: 'Real friendships · TOPIK 4 track' }, items: [['e1', { work: 'Learn the formal ㅂ니다 style and honorific verbs (드시다, 주무시다…)', talk: 'Read webtoons in Korean on Naver Webtoon' }], ['e2', { work: 'Read Korean business news on Naver, with Papago beside you', talk: 'Join events at a Korean cultural centre or a university Korean club' }], ['e3', { work: 'Study the ads and product pages of Korean brands you’d like to work for', talk: 'Watch variety shows with Korean subtitles only' }], ['e4', { work: 'Do a mock job interview in Korean with your exchange partner', talk: 'Call a Korean friend: no notes, no subtitles' }], ['e5', 'A timed TOPIK II past paper']] }];
  const pick = x => typeof x === 'string' ? x : x[goal];
  function show() {
    const m = +rg.value, perMonth = m * 6 * 4.33 / 60, yr = perMonth * 12; $('#o-rmin').textContent = m + ' min';
    el.innerHTML = PH.map(p => { const s = p.h[0] / perMonth, e = p.h[1] / perMonth, late = s >= 12;
      const when = late ? `year 2+` : `month ${Math.floor(s) + 1}${e - s > 1 ? '–' + Math.min(99, Math.ceil(e)) : ''}`;
      return `<div class="ph ${late ? 'late' : ''}"><div class="ph-when">${when}<b>${p.h[0]}–${p.h[1]} h</b></div><div><h5>${esc(pick(p.t))}</h5><ul>${p.items.map(([id, t]) => `<li><label><input type="checkbox" data-id="${id}"${done[id] ? ' checked' : ''}><span>${pick(t)}</span></label></li>`).join('')}</ul></div></div>`; }).join('');
    const reached = PH.filter(p => p.h[1] / perMonth <= 12).length, tot = PH.reduce((a, p) => a + p.items.length, 0), dn = Object.values(done).filter(Boolean).length;
    out.innerHTML = `At ${m} minutes a day, six days a week, year one is about <b>${Math.round(yr)} hours</b>: ${reached ? `enough to finish phase ${reached} (${PH[reached - 1].h[1]} h)` : 'enough to get well into phase 2'}${reached < PH.length ? `, with the rest in year two.` : ', which puts you at the working-Korean rung.'} ${dn ? `You’ve ticked <b>${dn} of ${tot}</b> steps.` : ''}`;
  }
  el.addEventListener('change', e => { const c = e.target.closest('input[data-id]'); if (!c) return; done[c.dataset.id] = c.checked; try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (er) {} show(); });
  rg.addEventListener('input', show); segs('rd-goal', g => { goal = g; show(); });
  $('#rd-print').addEventListener('click', () => print());
  $('#rd-reset').addEventListener('click', () => { done = {}; try { localStorage.removeItem(KEY); } catch (e) {} show(); });
  show();
})();

/* ════ FIG 18 · notebook flashcards ════ */
(() => {
  const el = $('#fc'), out = $('#fc-read'); if (!el) return;
  let deck = [], i = 0, ok = 0;
  function build() { deck = shuffle([...got()].filter(k => VOCAB.has(k)), seeded(Date.now() % 1e6)); i = 0; ok = 0; show(); }
  function show() {
    if (!deck.length) { el.innerHTML = `<div class="fc-card"><div class="fc-in"><div class="fc-f"><b>단어장</b><small>Your notebook is empty. Tap underlined words as you read, or add them all.</small></div></div></div><div class="fc-ctl"><button type="button" class="btn sm" id="fc-all">Add all ${VOCAB.size} words</button></div>`; $('#fc-all').addEventListener('click', addAll); out.innerHTML = ''; return; }
    if (i >= deck.length) { el.innerHTML = `<div class="fc-card"><div class="fc-in"><div class="fc-f"><b>${ok}/${deck.length}</b><small>${ok === deck.length ? '완벽해요! Perfect.' : 'Cards you missed came back round. Review again tomorrow: that’s the spacing effect.'}</small></div></div></div><div class="fc-ctl"><button type="button" class="btn sm" id="fc-re">Shuffle and review again</button><button type="button" class="btn ghost sm" id="fc-all">Add all ${VOCAB.size} words</button></div>`; $('#fc-re').addEventListener('click', build); $('#fc-all').addEventListener('click', addAll); out.innerHTML = `Reviewed <b>${deck.length}</b> words.`; return; }
    const k = deck[i], v = VOCAB.get(k);
    el.innerHTML = `<div class="fc-meta">${i + 1} / ${deck.length} · tap the card to flip</div><div class="fc-card" id="fc-card"><div class="fc-in"><div class="fc-f"><b>${esc(k)}</b><small>What does it mean?</small></div><div class="fc-b"><b>${esc(v.r)}</b><span>${esc(v.e)}</span></div></div></div><div class="fc-ctl"><button type="button" class="btn ghost sm" id="fc-no">Again</button><button type="button" class="btn sm" id="fc-yes">Got it</button><button type="button" class="btn ghost sm" id="fc-all">Add all words</button></div>`;
    $('#fc-card').addEventListener('click', () => { $('#fc-card').classList.toggle('flip'); if ($('#fc-card').classList.contains('flip')) say(k); });
    $('#fc-yes').addEventListener('click', () => { ok++; i++; show(); });
    $('#fc-no').addEventListener('click', () => { const c = deck.splice(i, 1)[0]; deck.splice(Math.min(deck.length, i + 3), 0, c); deck.push && 0; show(); });
    $('#fc-all').addEventListener('click', addAll);
    out.innerHTML = `You collected <b>${got().size} of ${VOCAB.size}</b> words on the way here.`;
  }
  function addAll() { [...VOCAB.keys()].forEach(k => collect(k, true)); build(); }
  document.addEventListener('ko-words', () => { if (!deck.length) build(); });
  build();
})();

/* ════ quiz ════ */
(() => {
  const el = $('#quiz'); if (!el) return;
  const Q = [['The US Foreign Service Institute’s estimate for an English speaker to reach professional Korean is about…', ['600 class hours', '2,200 class hours', '10,000 class hours', '24 weeks'], 1, '88 weeks, about 2,200 class hours, for diplomat-level Korean. Everyday conversation comes much sooner.'],
    ['Who created Hangeul?', ['Buddhist monks in the 7th century', 'King Sejong’s court, finished in 1443', 'Missionaries in the 1880s', 'The Japanese colonial government'], 1, 'Sejong finished it in 1443; the <i>Hunminjeongeum</i> was published in 1446. Hangeul Day is 9 October.'],
    ['What does ㅇ do at the start of a syllable block?', ['It sounds like “ng”', 'It’s silent: a placeholder for a vowel-first syllable', 'It makes the vowel long', 'It marks a question'], 1, 'At the start it’s silent (아 = a); at the bottom of a block it’s “ng” (강 = gang).'],
    ['Which object tag goes after 커피 (coffee)?', ['을', '를', '은', '이'], 1, '커피 ends in a vowel, so it takes 를: 커피를 마셔요.'],
    ['Your new colleague is a few years older than you. Your default speech level is…', ['반말 (casual)', '해요 (polite)', 'English only', 'No verb endings at all'], 1, '해요 is the safe default with anyone who isn’t a close friend or a child. Switch to 합니다 in meetings.'],
    ['How do you say 3:30 in Korean?', ['삼 시 삼십 분', '세 시 삼십 분', '세 시 서른 분', '삼 시 서른 분'], 1, 'Hours use native numbers (세 시), minutes use Sino-Korean (삼십 분). Or just 세 시 반.'],
    ['Hu and Nation’s research suggests you need to know roughly what share of the words to understand fiction comfortably?', ['50%', '75%', '90%', '98%'], 3, 'About 98%. That’s why choosing material at your level matters more than hours of noise.'],
    ['It’s the end of the day and your colleagues are packing up. What do you say?', ['잘 먹겠습니다', '수고하셨습니다', '대박', '사랑해요'], 1, '수고하셨습니다: “you’ve worked hard”, the all-purpose thanks for effort.']];
  let i = 0, s = 0;
  function show() {
    if (i >= Q.length) { el.innerHTML = `<div class="qz-q" style="text-align:center">${s} / ${Q.length}</div><p class="qz-why" style="text-align:center">${s >= 7 ? '한국어 잘하시네요! And you know the right answer: 아직 멀었어요.' : s >= 4 ? 'A solid start. Your notebook flashcards are above.' : 'Skim the chapters again; it will stick on the second pass.'}</p><div style="text-align:center"><button type="button" class="qz-next" id="qz-re">Try again</button></div>`; $('#qz-re').addEventListener('click', () => { i = 0; s = 0; show(); }); return; }
    const q = Q[i];
    el.innerHTML = `<div class="qz-top"><span>Question ${i + 1} of ${Q.length}</span><span>Score ${s}</span></div><p class="qz-q">${q[0]}</p><div class="qz-opts">${q[1].map((o, k) => `<button type="button" data-k="${k}">${o}</button>`).join('')}</div><div id="qz-after"></div>`;
    $$('.qz-opts button', el).forEach(b => b.addEventListener('click', () => { const k = +b.dataset.k, ok = k === q[2]; if (ok) s++; $$('.qz-opts button', el).forEach((x, j) => { x.disabled = true; if (j === q[2]) x.classList.add('right'); }); if (!ok) b.classList.add('wrong');
      $('#qz-after').innerHTML = `<p class="qz-why">${ok ? '<b>맞아요!</b> ' : ''}${q[3]}</p><button type="button" class="qz-next">${i + 1 < Q.length ? 'Next →' : 'See score'}</button>`; $('.qz-next', el).addEventListener('click', () => { i++; show(); }); }));
  }
  show();
})();

})();
