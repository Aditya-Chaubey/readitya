/* lrn · No.36 · Out There — figures 9–16 */
(() => {
'use strict';
const { $, $$, esc, clamp, lerp, TAU, ease, C, F, fnt, mk, ptr, tween, label, rr, dashed, segs } = window.__ot;
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

/* ════ FIG 9: easy door or hard door? ════ */
(() => {
  const box = $('#op-sorter'), rd = $('#op-read'); if (!box) return;
  const CARDS = [
    ['These wheels are much harder than they look.', 1, 'A friendly comment about what you’re both doing. Easy to agree with, easy to build on.'],
    ['So, tell me about yourself.', 0, 'All the work lands on them, with no hook. Even confident people stall on this.'],
    ['Is this your first class here?', 1, 'About the shared situation, answerable in one word, open to more.'],
    ['I love the colour you picked.', 1, 'A small, specific compliment about a choice they made. Feels good, invites a story.'],
    ['What’s your salary like in that job?', 0, 'Too personal, too soon. Money, religion and relationships wait until you know someone.'],
    ['Do you know if we bring our own clay?', 1, 'A practical question: people like being helpful, and it starts a natural exchange.'],
    ['You look bored. Are you okay?', 0, 'Makes them self-conscious and puts them on the defensive.'],
    ['How long have you been doing this? Yours looks great.', 1, 'A compliment plus an easy question about their experience.'],
    ['What do you think the meaning of life is?', 0, 'Deep questions are wonderful, later. As an opener it’s a pop quiz.'],
    ['I’m Rohan, by the way. I’m new.', 1, 'Simple and warm. Giving your name first makes it easy for them to give theirs.'],
  ];
  let sel = null; const placed = {};
  function render() {
    const pool = CARDS.map((c, i) => i).filter(i => placed[i] == null);
    const bin = b => CARDS.map((c, i) => i).filter(i => placed[i] === b);
    box.innerHTML = `<div class="s-pool">${pool.map(i => `<button type="button" class="s-card${sel === i ? ' sel' : ''}" data-i="${i}">${esc(CARDS[i][0])}</button>`).join('') || '<span style="opacity:.6;font:600 14px var(--ui)">All sorted.</span>'}</div>` +
      [1, 0].map(b => `<div class="s-bin" role="button" tabindex="0" data-b="${b}"><h5 style="color:${b ? C.green : C.pink}">${b ? 'Easy door' : 'Hard door'}</h5>${bin(b).map(i => `<button type="button" class="s-card ${CARDS[i][1] === b ? 'ok' : 'no'}" data-i="${i}">${esc(CARDS[i][0])}</button><div class="why">${CARDS[i][1] === b ? '✓ ' : '✗ Actually a ' + (CARDS[i][1] ? 'easy' : 'hard') + ' door. '}${esc(CARDS[i][2])}</div>`).join('')}</div>`).join('');
    $$('.s-pool .s-card', box).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); sel = +b.dataset.i; render(); }));
    $$('.s-bin', box).forEach(b => { const go = () => { if (sel == null) return; placed[sel] = +b.dataset.b; sel = null; render(); }; b.addEventListener('click', go); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); });
    $$('.s-bin .s-card', box).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); delete placed[+b.dataset.i]; sel = +b.dataset.i; render(); }));
    const n = Object.keys(placed).length, ok = Object.entries(placed).filter(([i, b]) => CARDS[i][1] === b).length;
    rd.innerHTML = n < CARDS.length ? (sel != null ? 'Now tap a bin.' : `Tap a card to pick it up. Sorted <b>${n} of ${CARDS.length}</b>.`) : `<b>${ok} of ${CARDS.length}</b> right. The easy doors have one thing in common: they are about the moment you share, and they let the other person decide how much to say.`;
  }
  render();
})();

/* ════ FIG 10: spot the follow-up ════ */
(() => {
  const box = $('#fu'), rd = $('#fu-read'); if (!box) return;
  const T = { F: 'Follow-up', P: 'Partial switch', S: 'Full switch' };
  const R = [
    ['Six! What went wrong with them?', 'F', 'Picks up her exact words and invites the funny story.'],
    ['Ha, I can barely make Maggi. Do you cook a lot?', 'P', 'Related, warm, and a little self-revealing, but it leaves the dosa story behind.'],
    ['Did you watch the match yesterday?', 'S', 'She just told you something; this ignores it entirely.'],
    ['Who taught you, or was it YouTube?', 'F', 'Stays on her project and shows curiosity.'],
    ['What finally worked on number seven?', 'F', 'The best of the lot: it assumes success and asks for the triumphant ending.'],
    ['Are you from the south originally?', 'P', 'Connected to dosa, but moves to her background. Fine later, a bit of a swerve now.'],
    ['Cool. So what do you do for work?', 'S', 'The "cool" signals you were waiting for your turn.'],
    ['My mum makes amazing dosa.', 'P', 'Related, but it turns the spotlight to you. Better after a follow-up or two.'],
  ];
  let done = 0, right = 0;
  box.innerHTML = R.map((r, i) => `<div class="fu-row" data-i="${i}"><q>${esc(r[0])}</q><div class="opts">${Object.entries(T).map(([k, v]) => `<button type="button" data-k="${k}">${v}</button>`).join('')}</div><div class="note">${esc(r[2])}</div></div>`).join('');
  $$('.fu-row', box).forEach(row => { const r = R[+row.dataset.i]; $$('button', row).forEach(b => b.addEventListener('click', () => { if (row.classList.contains('done')) return; row.classList.add('done'); const k = b.dataset.k; if (k === r[1]) { b.classList.add('right'); right++; } else { b.classList.add('wrong'); $(`button[data-k="${r[1]}"]`, row).classList.add('right'); } done++; upd(); })); });
  function upd() { rd.innerHTML = done < R.length ? `Labelled <b>${done} of ${R.length}</b>.` : `<b>${right} of ${R.length}</b> right. Three of the eight are true follow-ups, and those are the replies Priya is most likely to remember warmly. Huang’s team found that follow-ups, more than any other kind of question, predicted being liked.`; }
  upd();
})();

/* ════ FIG 11: a conversation at the quiz night ════ */
(() => {
  const box = $('#chat'), rd = $('#chat-read'); if (!box) return;
  const POT = { m: 'College friends. He was exactly this competitive at nineteen. I teach pottery on weekends now, so I’m the arts round.', o: [
    ['Pottery! How did you get into that?', 12, 'pottery', 'A follow-up on the most interesting new fact.'],
    ['Do you sell what you make?', 6, 'pottery', 'Curious, though a slightly businesslike angle.'],
    ['Cool. I’m in software.', -3, 'end_ok', '"Cool" plus a turn to yourself closes the thread.'],
  ] };
  const N = {
    start: { m: 'Vikram says you’re the new cricket expert.', o: [
      ['Ha, only because nobody else knew. Do you follow it?', 10, 'samosa', 'Light, modest, and hands her the turn.'],
      ['Yeah, I know pretty much everything about cricket.', -6, 'brag', 'A brag leaves her nowhere to go.'],
      ['(Shrug and look at your phone.)', -14, 'phone', 'The phone says "I’d rather not". She’ll believe it.'],
    ] },
    samosa: { m: 'Not at all. I come for the samosas and to watch Vikram get furious at wrong answers.', o: [
      ['He gets furious? What happened last time?', 12, 'story', 'A follow-up on the funniest thing she said.'],
      ['How do you know him?', 5, 'college', 'A partial switch: polite, safe, a little flat.'],
      ['So what do you do for work?', -2, 'work', 'A full switch away from a fun thread.'],
    ] },
    brag: { m: 'Oh. I don’t really follow it.', o: [
      ['Honestly, I only knew those because my dad shouts at the TV. What brings you here?', 12, 'college', 'Recovered: a small confession and a question.'],
      ['It’s easy, I can explain the rules.', -10, 'end_bad', 'Explaining cricket to someone who just said she doesn’t follow it.'],
      ['So what do you do for work?', -2, 'work', 'A safe switch, but the mood stays cool.'],
    ] },
    phone: { m: '…right.', o: [
      ['Sorry, that was rude, a work message. I’m Rohan. I just moved here.', 14, 'college', 'A quick, honest repair goes a long way.'],
      ['(Keep scrolling.)', -20, 'end_bad', 'Nothing wrong with quiet, but this reads as "go away".'],
    ] },
    story: { m: 'He argued with the quizmaster for five minutes that Pluto is still a planet. We lost two points. I’m Meghna, by the way.', o: [
      ['Rohan. I’m on Pluto’s side, but not for two points. Do you two go back a long way?', 10, 'college', 'Your name, a callback to her joke, then a question.'],
      ['Ha. Nice.', -4, 'work', 'She offered a story and her name; this gives back nothing.'],
    ] },
    college: POT,
    work: { m: 'Accounts, at a logistics firm. It’s fine. On weekends I teach pottery; that’s the fun part.', o: [
      ['The fun part sounds better. How did you get into pottery?', 12, 'pottery', 'Follows her energy, not just her words.'],
      ['Accounts, nice. Which firm?', -3, 'end_ok', 'Stays on the thread she just called boring.'],
    ] },
    pottery: { m: 'A bad breakup and a free trial class, honestly. Three years later I have my own students. You should come; the first class is free.', o: [
      ['I might, actually. I’d be terrible. The round’s starting, but tell me where it is after?', 12, 'end_great', 'Warm, a little self-deprecating, and a clean pause with a next step.'],
      ['Maybe. I’m not really the creative type.', -5, 'end_ok', 'A soft no to a real invitation.'],
    ] },
    end_great: { e: 'The round starts. Afterwards Meghna writes the studio’s name on a napkin. Next Saturday, Rohan goes.' },
    end_ok: { e: 'The round starts. It was pleasant; you’ll nod at each other next week. Try again to find a warmer path.' },
    end_bad: { e: 'Meghna turns to talk to Vikram. No disaster, but no connection either. Try again.' },
  };
  let meter = 45, log = [];
  box.innerHTML = `<div class="chat-log" id="chat-log" aria-live="polite"></div><div class="meter" aria-hidden="true"><em>Her</em><span id="chat-m"></span></div><div class="chat-opts" id="chat-opts"></div>`;
  const logEl = $('#chat-log'), optEl = $('#chat-opts'), mEl = $('#chat-m');
  function go(id) {
    const nd = N[id];
    if (nd.e) { log.push(['n', nd.e]); paint(); optEl.innerHTML = `<button type="button" id="chat-again">↺ Start again</button>`; $('#chat-again').addEventListener('click', reset); rd.innerHTML = `Final meter: <b>${Math.round(meter)}%</b>. ${meter >= 80 ? 'This is what a conversation feels like from her side when you ask the second question.' : 'Look back at the notes: the warmest replies picked up on what she had just said.'}`; return; }
    log.push(['m', nd.m]); paint();
    optEl.innerHTML = nd.o.map((o, k) => `<button type="button" data-k="${k}">${esc(o[0])}</button>`).join('');
    $$('button', optEl).forEach(b => b.addEventListener('click', () => { const o = nd.o[+b.dataset.k]; log.push(['r', o[0]]); meter = clamp(meter + o[1], 5, 100); rd.innerHTML = `${o[1] >= 0 ? '▲' : '▼'} ${esc(o[3])}`; go(o[2]); }));
  }
  function paint() { logEl.innerHTML = log.map(([k, t]) => `<div class="msg ${k}">${esc(t)}</div>`).join(''); logEl.scrollTop = logEl.scrollHeight; mEl.style.height = meter + '%'; }
  function reset() { meter = 45; log = []; rd.textContent = 'Pick a reply.'; go('start'); }
  reset();
})();

/* ════ FIG 12: two people, two exits ════ */
(() => {
  const o = mk('leavecv', { mh: 220 }), rm = $('#r-me'), rt = $('#r-them'), rd = $('#leave-read'); if (!o) return;
  let mode = 0; segs('leave-mode', v => { mode = +v; o.draw(); });
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    const a = +rm.value, b = +rt.value; $('#o-me').textContent = a + ' min'; $('#o-them').textContent = b + ' min';
    const end = mode ? Math.min(a, b) : Math.max(a, b), MAX = 30;
    const X0 = sm ? 52 : 80, X1 = W - 16, sx = v => X0 + v / MAX * (X1 - X0), rows = [['You', a, C.amber], ['Them', b, C.blue]];
    c.font = fnt(500, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; for (let v = 0; v <= MAX; v += 5) { c.fillText(v + (v === MAX ? ' min' : ''), Math.min(sx(v), X1 - 14), H - 10); c.strokeStyle = C.grid; c.beginPath(); c.moveTo(sx(v), 20); c.lineTo(sx(v), H - 26); c.stroke(); }
    const bh = Math.min(38, (H - 70) / 2.6);
    rows.forEach(([n, wish, col], i) => {
      const y = 30 + i * (bh + 22);
      c.fillStyle = C.ink; c.font = fnt(800, 13); c.textAlign = 'right'; c.fillText(n, X0 - 10, y + bh / 2 + 5);
      const happy = Math.min(wish, end);
      c.fillStyle = C.green; rr(c, sx(0), y, sx(happy) - sx(0), bh, 6); c.fill();
      if (end > wish) { c.fillStyle = C.pink; c.globalAlpha = .85; rr(c, sx(wish), y, sx(end) - sx(wish), bh, 6); c.fill(); c.globalAlpha = 1; if (sx(end) - sx(wish) > 70) { c.fillStyle = C.bg; c.font = fnt(800, 11); c.textAlign = 'center'; c.fillText('WISHING TO LEAVE', (sx(wish) + sx(end)) / 2, y + bh / 2 + 4); } }
      if (end < wish) { c.strokeStyle = C.amber; c.setLineDash([4, 4]); c.lineWidth = 2; rr(c, sx(end), y + 3, sx(wish) - sx(end), bh - 6, 6); c.stroke(); c.setLineDash([]); if (sx(wish) - sx(end) > 70) { c.fillStyle = C.amber; c.font = fnt(800, 11); c.textAlign = 'center'; c.fillText('WANTS MORE', (sx(end) + sx(wish)) / 2, y + bh / 2 + 4); } }
    });
    dashed(c, sx(end), 16, sx(end), H - 24, C.ink, 2, [2, 3]); label(c, 'ends ' + end + ' min', sx(end), 16, C.ink, sx(end) > W - 90 ? 'right' : 'center');
    const wa = Math.max(0, end - a), wb = Math.max(0, end - b);
    rd.innerHTML = mode ? (a === b ? `You both wanted to leave at <b>${a} minutes</b>, and you did: the rare 2 per cent.` : `The first person to want out says so warmly at <b>${end} minutes</b>. Nobody spends a minute wishing they were elsewhere, and ${a > b ? 'you are' : 'they are'} left wanting <b>${Math.abs(a - b)} more minutes</b>, which is the feeling that makes people glad to see you next time.`) : (a === b ? `You both wanted to leave at <b>${a} minutes</b>: the rare 2 per cent of conversations that end on time.` : `Nobody says anything, so it runs to <b>${end} minutes</b>. ${wa ? 'You' : 'They'} spend <b>${wa || wb} minutes</b> wishing to leave, ${Math.round((wa || wb) / end * 100)}% of the conversation. Mastroianni found gaps of about half a conversation were typical.`);
  };
  rm.addEventListener('input', o.draw); rt.addEventListener('input', o.draw); o.draw();
})();

/* ════ FIG 13: your rings ════ */
(() => {
  const o = mk('ringcv', { mh: 360 }), rd = $('#ring-read'), inp = $('#ring-name'), sel = $('#ring-layer'); if (!o) return;
  const KEY = 'lrn-out-there-rings', CAP = [5, 10, 35, 100], NAMES = ['Inner 5', 'Close 15', 'Good 50', 'Wider 150'], COLS = [C.amber, C.pink, C.green, C.blue];
  let list = store.get(KEY, []), demo = false, hits = [];
  const DEMO = [['Mum', 0, 1], ['Neha', 0, 1], ['Arjun', 0, 1], ['Papa', 1, 1], ['Vikram', 1, 1], ['Meghna', 1, 0], ['Shruti', 1, 1], ['Kabir', 1, 0], ['Ananya', 2, 1], ['Raj', 2, 0], ['Anjali', 2, 1], ['Dev', 2, 0], ['Run club', 3, 1], ['Quiz team', 3, 1], ['Old team', 3, 0]].map(([n, l, t]) => ({ n, l, t }));
  const cur = () => demo ? DEMO : list;
  const save = () => { if (!demo) store.set(KEY, list); };
  function add() { const n = inp.value.trim(); if (!n) return; if (demo) { demo = false; } list.push({ n, l: +sel.value, t: 0 }); inp.value = ''; save(); o.draw(); inp.focus(); }
  $('#ring-btn').addEventListener('click', add); inp.addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
  $('#ring-demo').addEventListener('click', () => { demo = !demo; $('#ring-demo').textContent = demo ? 'Back to mine' : 'Show Rohan’s'; o.draw(); });
  $('#ring-clear').addEventListener('click', () => { if (demo) { demo = false; $('#ring-demo').textContent = 'Show Rohan’s'; } else list = []; save(); o.draw(); });
  o.cv.addEventListener('click', e => { const p = ptr(o, e); const h = hits.find(h => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h); if (h) { const it = cur()[h.i]; it.t = it.t ? 0 : 1; save(); o.draw(); } });
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); hits = [];
    const cx = W / 2, cy = H / 2, R = Math.min(W * .48, H * .48), rad = [R * .26, R * .5, R * .74, R * .98];
    for (let l = 3; l >= 0; l--) { c.fillStyle = COLS[l]; c.globalAlpha = .08 + (3 - l) * .03; c.beginPath(); c.arc(cx, cy, rad[l], 0, TAU); c.fill(); c.globalAlpha = 1; c.strokeStyle = COLS[l]; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, rad[l], 0, TAU); c.stroke(); }
    c.fillStyle = C.amber; c.beginPath(); c.arc(cx, cy, 8, 0, TAU); c.fill(); c.fillStyle = C.ink; c.font = fnt(800, 11); c.textAlign = 'center'; c.fillText('YOU', cx, cy + 22);
    const L = cur();
    for (let l = 0; l < 4; l++) {
      const items = L.map((it, i) => [it, i]).filter(([it]) => it.l === l), r0 = l ? (rad[l - 1] + rad[l]) / 2 : rad[0] * .62;
      c.fillStyle = COLS[l]; c.font = fnt(800, 10, F.mono); c.textAlign = 'left'; c.fillText(`${NAMES[l].toUpperCase()} · ${items.length}`, cx + 6, cy - rad[l] + 13);
      items.forEach(([it, i], k) => {
        const ang = -Math.PI / 2 + .5 + (k + .5) / Math.max(items.length, 1) * (TAU - 1), x = cx + Math.cos(ang) * r0, y = cy + Math.sin(ang) * r0 * .92;
        c.font = fnt(700, sm ? 11 : 12.5); const w = c.measureText(it.n).width + 16, h = 22;
        c.fillStyle = it.t ? COLS[l] : 'rgba(34,26,61,.92)'; rr(c, x - w / 2, y - h / 2, w, h, 11); c.fill(); c.strokeStyle = COLS[l]; c.lineWidth = 1.5; c.stroke();
        c.fillStyle = it.t ? C.bg : C.ink; c.textAlign = 'center'; c.fillText(it.n, x, y + 4.5); hits.push({ x: x - w / 2, y: y - h / 2, w, h, i });
      });
    }
    const counts = [0, 1, 2, 3].map(l => L.filter(it => it.l === l).length);
    const stale = L.filter(it => it.l <= 1 && !it.t).map(it => it.n);
    if (!L.length) rd.innerHTML = 'Add a few names to begin. Start with the inner ring: the people you would call at 2 a.m.';
    else rd.innerHTML = `${demo ? 'Rohan at week 12: ' : ''}<b>${counts[0]}</b> inner, <b>${counts[1]}</b> close, <b>${counts[2]}</b> good friends, <b>${counts[3]}</b> wider contacts. ${stale.length ? `Not talked to this month in your closest rings: <b>${stale.slice(0, 3).map(esc).join(', ')}</b>${stale.length > 3 ? ' and others' : ''}. Message one of them today.` : 'Everyone in your closest rings has heard from you this month. Nicely kept.'} ${counts[0] + counts[1] < 4 ? 'Thin inner rings are normal in a new city; they fill with hours.' : ''}`;
  };
  o.draw();
})();

/* ════ FIG 14: write the message ════ */
(() => {
  const out = $('#msg-out'), rd = $('#msg-read'); if (!out) return;
  const OPEN = {
    new: { days: ['Hey, it’s Rohan from the quiz on Saturday. Still laughing about the Pluto argument.', 'Hi! Rohan here, from the run club. Good to meet you properly on Saturday.', 'Hey, it’s Rohan, we met at the pottery class. My bowl still looks like an ashtray.'], months: ['Hey, it’s Rohan, we met at Vikram’s quiz a while back. Hope you’ve been well!', 'Hi, Rohan here from the run club. It’s been a while, hope things are good!'], years: ['Hi, this is Rohan. We met ages ago through Vikram, and your name just popped up. Hope life’s been good!'] },
    old: { days: ['Hey! Really good talking the other day.', 'That call was the best part of my week.'], months: ['Hey, it’s been too long! Saw something today that reminded me of you.', 'Hi! Just thinking about you; it’s been months.'], years: ['Hey stranger! Saw a Maggi stall today and thought of the hostel. It’s been way too long.', 'This is out of the blue, but I was thinking about you today. How have you been?', 'Found an old photo of us from college and had to message. How are you?'] },
    work: { days: ['Hey, nice chatting at lunch today.', 'That meeting rant was the most fun I’ve had at work all week.'], months: ['Hey! Miss our lunch complaints since you switched teams.'], years: ['Hey, long time! I was thinking about our old team the other day. How’s the new place?'] },
  };
  const MID = { plan: ['I’m walking round Lalbagh on Sunday at 7. Want to come?', 'There’s a quiz night on Thursday at 8. Want to join our team?', 'I’m trying the dosa place near the metro on Saturday. Come along?'], hi: ['No agenda, just wanted to say hi. How are things?', 'How’s everything going with you?'], call: ['Free for a call this weekend? Would love to catch up properly.', 'Fancy a quick call on Sunday evening?'] };
  const END = { plan: ['No worries if not, there’ll be others.', 'Totally fine if you’re busy.'], hi: ['No need to reply quickly!', ''], call: ['Totally fine if it’s a busy week.', 'No pressure at all.'] };
  let k = 0;
  const gw = segs('msg-who', draw), gg = segs('msg-gap', draw), gn = segs('msg-want', draw);
  $('#msg-new').addEventListener('click', () => { k++; draw(); });
  $('#msg-copy').addEventListener('click', () => { const t = out.textContent; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { $('#msg-copy').textContent = 'Copied ✓'; setTimeout(() => $('#msg-copy').textContent = 'Copy', 1500); }).catch(() => { $('#msg-copy').textContent = 'Select and copy'; }); });
  function pickA(a, i) { return a[i % a.length]; }
  function draw() {
    const w = gw() || 'new', g = gg() || 'days', n = gn() || 'plan';
    out.textContent = [pickA(OPEN[w][g], k), pickA(MID[n], k + 1), pickA(END[n], k)].filter(Boolean).join(' ');
    const tip = g === 'years' ? 'The longer the silence, the bigger the surprise, and in Liu’s studies surprise is exactly what made people appreciate a message more.' : g === 'months' ? 'A few months is the easiest gap to fix and the easiest to let slide into years. Send it today.' : 'Following up within a week, while the memory is warm, is how acquaintances start becoming friends.';
    rd.innerHTML = `${tip} ${n === 'plan' ? 'A <b>specific</b> time and place is far more likely to happen than "let’s hang out sometime".' : n === 'call' ? 'Suggesting a <b>day</b> makes it easy to say yes.' : 'A no-pressure hello is a fine first step; the plan can come next.'}`;
  }
  draw();
})();

/* ════ FIG 15: build your ladder ════ */
(() => {
  const box = $('#ladder'), rd = $('#lad-read'); if (!box) return;
  const KEY = 'lrn-out-there-ladder';
  const STEPS = [
    ['Say good morning to a neighbour', 10], ['Ask a shopkeeper a question beyond the price', 15], ['Learn and use a barista’s or guard’s name', 20], ['Make a friendly comment to a stranger in a queue', 30],
    ['Message an old friend you’ve lost touch with', 35], ['Go to a class or club alone', 50], ['Stay after the class for chai', 55], ['Ask someone at the club for their number', 65],
    ['Invite an acquaintance to a specific plan', 70], ['Go to a party where you know one person', 75], ['Host a small dinner for three', 80], ['Introduce yourself to a group already talking', 90],
  ];
  const def = () => ({ v: STEPS.map(s => s[1]), d: STEPS.map(() => 0) });
  let st = store.get(KEY, null); if (!st || !st.v || st.v.length !== STEPS.length) st = def();
  function render() {
    const order = STEPS.map((s, i) => i).sort((a, b) => st.v[a] - st.v[b] || a - b);
    const next = order.find(i => !st.d[i]);
    box.innerHTML = order.map(i => `<div class="lrung${st.d[i] ? ' done' : ''}${i === next ? ' next' : ''}" data-i="${i}"><input type="checkbox" ${st.d[i] ? 'checked' : ''} aria-label="Done: ${esc(STEPS[i][0])}"><span>${esc(STEPS[i][0])}</span><input type="range" min="0" max="100" step="5" value="${st.v[i]}" aria-label="Fear rating for ${esc(STEPS[i][0])}"><output>${st.v[i]}</output></div>`).join('');
    $$('.lrung', box).forEach(row => {
      const i = +row.dataset.i, cb = $('input[type=checkbox]', row), rg = $('input[type=range]', row), out = $('output', row);
      cb.addEventListener('change', () => { st.d[i] = cb.checked ? 1 : 0; store.set(KEY, st); render(); });
      rg.addEventListener('input', () => { st.v[i] = +rg.value; out.textContent = rg.value; out.style.color = rg.value >= 70 ? C.pink : rg.value >= 40 ? C.amber : C.green; });
      rg.addEventListener('change', () => { store.set(KEY, st); render(); });
      out.style.color = st.v[i] >= 70 ? C.pink : st.v[i] >= 40 ? C.amber : C.green;
    });
    const nd = st.d.filter(Boolean).length;
    rd.innerHTML = next == null ? `All <b>12 rungs</b> climbed. Rate them again: the numbers will have dropped, and that drop is the whole point of the ladder.` : `${nd ? `<b>${nd}</b> of 12 done. ` : ''}Your next rung: <b>${esc(STEPS[next][0].toLowerCase())}</b> (rated ${st.v[next]}). ${st.v[next] > 60 ? 'That’s a big jump; consider adding a smaller step in between, or repeat an easier one first.' : 'Do it this week, ideally more than once.'}`;
  }
  $('#lad-reset').addEventListener('click', () => { st = def(); store.set(KEY, st); render(); });
  $('#lad-print').addEventListener('click', () => window.print());
  render();
})();

/* ════ FIG 16: quiz ════ */
(() => {
  const box = $('#quiz'); if (!box) return;
  const Q = [
    ['What did Jung mean by introversion?', ['Fear of people', 'An inward orientation: recharging through solitude and reflection', 'Being bad at conversation'], 1, 'Jung described an attitude, turning inward, not a fear or a lack of skill. Shyness is a separate thing.'],
    ['In Leikas and Ilmarinen’s study, what happened after people acted sociable?', ['They felt better at the time, and more tired about three hours later', 'Introverts felt worse immediately', 'Nothing measurable'], 0, 'Good mood now, fatigue later, for introverts and extraverts alike. Plan the recharge.'],
    ['Commuters asked to talk to a stranger on the train reported…', ['The least pleasant journey', 'The most pleasant journey', 'Being rejected most of the time'], 1, 'They predicted the opposite. Epley and Schroeder called the paper "Mistakenly Seeking Solitude".'],
    ['Why do weak ties matter, according to Granovetter?', ['They are more loyal than close friends', 'They bridge to circles and information you don’t already have', 'They take less time'], 1, 'Close friends know what you know. Acquaintances connect you to new jobs, flats and people.'],
    ['In the Westgate study, what predicted friendship most strongly?', ['Shared hobbies', 'Physical and functional closeness: next door, near the stairs', 'Income'], 1, 'About 41% of next-door neighbours became close friends, against roughly 10% at the far end of a corridor.'],
    ['About how many hours does Jeffrey Hall estimate it takes to become a close friend?', ['About 20', 'About 50', 'More than 200'], 2, 'Roughly 50 for a casual friend, 90 for a friend, 200+ for a close friend. Hours at work count less.'],
    ['Which kind of question did Huang’s team link most strongly to being liked?', ['Follow-up questions', 'Questions about work', 'Deep philosophical questions'], 0, 'Follow-ups show responsiveness: you heard what they said and want more of it.'],
    ['What share of conversations ended when both people wanted them to?', ['About half', 'About 2 per cent', 'About 30 per cent'], 1, 'Only about 2% (Mastroianni et al., 2021). Learn a warm, clean exit, and starting conversations gets cheaper.'],
  ];
  let right = 0, done = 0;
  box.innerHTML = Q.map((q, i) => `<div class="qz" data-i="${i}"><p>${i + 1}. ${esc(q[0])}</p><div class="opts">${q[1].map((o, k) => `<button type="button" data-k="${k}">${esc(o)}</button>`).join('')}</div><div class="ex">${esc(q[3])}</div></div>`).join('') + '<p class="qz-score" id="qz-score"></p>';
  $$('.qz', box).forEach(el => { const q = Q[+el.dataset.i]; $$('button', el).forEach(b => b.addEventListener('click', () => { if (el.classList.contains('done')) return; el.classList.add('done'); const k = +b.dataset.k; $$('button', el).forEach(x => x.disabled = true); if (k === q[2]) { b.classList.add('right'); right++; } else { b.classList.add('wrong'); $$('button', el)[q[2]].classList.add('right'); } done++; $('#qz-score').innerHTML = done < Q.length ? `${right} of ${done} so far.` : `You scored ${right} of ${Q.length}. ${right >= 7 ? 'Now close the tab and message someone.' : 'Skim the one-card summary above, then message someone anyway.'}`; })); });
})();

})();
