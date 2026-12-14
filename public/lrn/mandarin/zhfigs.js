/* lrn · No.44 · Ni Hao, Mandarin
 * zhfigs.js: figs 10–18 and the quiz. Helpers come from zh.js (window.__zh).
 */
(() => {
'use strict';
const Z = window.__zh; if (!Z) return;
const { $, $$, esc, clamp, lerp, seeded, shuffle, C, TC, F, fnt, mk, once, tween, label, segs, say, collect, addVocab, VOCAB, got, hbRender, hbSave, pyHtml, toneOf, hasVoice } = Z;
const zhLine = (zh, py, en) => `<b data-z="${esc(zh)}">${esc(zh)}</b><span class="p">${pyHtml(py)}</span><span class="e">${esc(en)}</span>`;

/* ════ FIG 10 · build a sentence ════ */
(function figOrder() {
  const S = [
    [['我', 'wǒ', 'I', 'W'], ['明天', 'míngtiān', 'tomorrow', 'T'], ['在北京', 'zài Běijīng', 'in Beijing', 'P'], ['吃', 'chī', 'eat', 'V'], ['烤鸭', 'kǎoyā', 'roast duck', 'O'], 'I will eat roast duck in Beijing tomorrow.'],
    [['他', 'tā', 'he', 'W'], ['今天晚上', 'jīntiān wǎnshang', 'tonight', 'T'], ['在家', 'zài jiā', 'at home', 'P'], ['看', 'kàn', 'watch', 'V'], ['电视', 'diànshì', 'TV', 'O'], 'He is watching TV at home tonight.'],
    [['我们', 'wǒmen', 'we', 'W'], ['下午', 'xiàwǔ', 'in the afternoon', 'T'], ['在饭店', 'zài fàndiàn', 'at a restaurant', 'P'], ['喝', 'hē', 'drink', 'V'], ['茶', 'chá', 'tea', 'O'], 'We drink tea at a restaurant in the afternoon.'],
    [['老板', 'lǎobǎn', 'the boss', 'W'], ['星期一', 'xīngqīyī', 'on Monday', 'T'], ['在工厂', 'zài gōngchǎng', 'at the factory', 'P'], ['等', 'děng', 'wait for', 'V'], ['你', 'nǐ', 'you', 'O'], 'The boss will wait for you at the factory on Monday.'],
  ];
  const box = $('#orderg'); let si = 0, line = [], pool = [], checked = false;
  S.forEach(s => s.slice(0, 5).forEach(c => addVocab(c[0], c[1], c[2])));
  const chip = (c, i, where) => `<button type="button" class="chip ${c[3]}" data-i="${i}" data-w="${where}">${esc(c[0])}<small>${esc(c[2])}</small></button>`;
  function start() { const s = S[si]; pool = shuffle([0, 1, 2, 3, 4], seeded(si * 7 + 3)); if (pool.join('') === '01234') pool.reverse(); line = []; checked = false; draw(); $('#order-read').innerHTML = `Build: <b>${esc(s[5])}</b>`; }
  function draw() {
    const s = S[si];
    box.innerHTML = `<div class="og-line">${line.map(i => chip(s[i], i, 'l')).join('')}</div><div class="og-pool">${pool.map(i => chip(s[i], i, 'p')).join('')}</div><div class="og-legend"><span><i style="background:var(--nb)"></i>who</span><span><i style="background:var(--ny)"></i>when</span><span><i style="background:var(--np)"></i>where</span><span><i style="background:var(--nr)"></i>do</span><span><i style="background:var(--ng)"></i>what</span></div><div class="og-btns"><button type="button" class="btn" data-a="check" ${line.length < 5 ? 'disabled style="opacity:.5"' : ''}>Check</button><button type="button" class="btn ghost" data-a="next">Next sentence</button></div>`;
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const s = S[si];
    if (b.dataset.a === 'next') { si = (si + 1) % S.length; start(); return; }
    if (b.dataset.a === 'check') {
      const ok = line.join('') === '01234', ok2 = line.join('') === '10234';
      if (ok || ok2) { const zh = line.map(i => s[i][0]).join(''); say(zh); $('#order-read').innerHTML = `<span class="g">正确 (zhèngquè: correct)!</span> <b class="hz">${esc(zh)}</b> ${pyHtml(line.map(i => s[i][1]).join(' '))}. ${ok2 ? 'Putting the time first works too: Chinese allows it, for emphasis.' : 'Who, when, where, do what. The "where" comes before the verb, never at the end like in English.'}`; }
      else { const first = line.findIndex((v, k) => v !== k); $('#order-read').innerHTML = `<span class="r">Not yet.</span> Look at chip ${first + 1}: Mandarin wants <b>${['who', 'when', 'where', 'the verb', 'the object'][first]}</b> there. Tap chips in the top row to send them back.`; }
      checked = true; return;
    }
    const i = +b.dataset.i;
    if (b.dataset.w === 'p') { pool = pool.filter(x => x !== i); line.push(i); } else { line = line.filter(x => x !== i); pool.push(i); }
    draw();
  });
  start();
})();

/* ════ FIG 11 · prices and fingers ════ */
(function figNum() {
  const o = mk('numcv', { mh: 420 }), rs = $('#r-num'); let hand = 8;
  const DG = '零一二三四五六七八九', PY = { 零: 'líng', 一: 'yī', 二: 'èr', 两: 'liǎng', 三: 'sān', 四: 'sì', 五: 'wǔ', 六: 'liù', 七: 'qī', 八: 'bā', 九: 'jiǔ', 十: 'shí', 百: 'bǎi', 千: 'qiān', 块: 'kuài' };
  function zh(n) {
    const d = String(n).padStart(4, '0').split('').map(Number), U = ['千', '百', '十', '']; let out = [], started = false, zero = false;
    d.forEach((v, k) => { if (!v) { if (started) zero = true; return; } if (zero) { out.push('零'); zero = false; }
      if (k === 2 && v === 1 && !started) out.push('十'); else { out.push(v === 2 && k < 2 ? '两' : DG[v]); if (U[k]) out.push(U[k]); } started = true; });
    return out;
  }
  function short(n) { if (n < 110) return null; const s = String(n), nz = s.replace(/0+$/, ''); if (nz.length !== 2) return null; return zh(n).slice(0, -1); }
  const pyOf = arr => arr.map((ch, i) => ch === '一' && (arr[i + 1] === '百' || arr[i + 1] === '千') ? 'yì' : PY[ch]);
  // fingers: thumb, index, middle, ring, little · 0 folded, 1 up, 2 hooked, 3 pinched
  const HANDS = { 6: [1, 0, 0, 0, 1], 7: [3, 3, 3, 0, 0], 8: [1, 1, 0, 0, 0], 9: [0, 2, 0, 0, 0], 10: 'x' };
  const HN = { 6: '六 liù: thumb and little finger out, like a phone', 7: '七 qī: fingertips of thumb, index and middle pinched together', 8: '八 bā: thumb and index finger out, like the character 八', 9: '九 jiǔ: index finger hooked', 10: '十 shí: index fingers crossed into a 十 (some people make a fist)' };
  function drawHand(c, cx, cy, s, g, col) {
    c.save(); c.translate(cx, cy); c.lineCap = 'round'; c.lineJoin = 'round';
    if (g === 'x') { c.strokeStyle = col; c.lineWidth = s * .2; c.beginPath(); c.moveTo(-s * .55, s * .55); c.lineTo(s * .55, -s * .6); c.moveTo(s * .55, s * .55); c.lineTo(-s * .55, -s * .6); c.stroke(); c.fillStyle = C.ink; c.font = fnt(900, s * .4, F.hz); c.textAlign = 'center'; c.restore(); return; }
    c.fillStyle = col; c.beginPath(); c.roundRect ? c.roundRect(-s * .42, -s * .1, s * .84, s * .78, s * .2) : c.rect(-s * .42, -s * .1, s * .84, s * .78); c.fill();
    const base = [[-s * .5, s * .32, -2.3], [-s * .3, -s * .1, -1.62], [-s * .06, -s * .12, -1.57], [s * .17, -s * .1, -1.52], [s * .36, -s * .06, -1.4]];
    const len = [s * .42, s * .62, s * .68, s * .62, s * .5];
    c.strokeStyle = col; c.lineWidth = s * .17;
    g.forEach((st, k) => { const [bx, by, a] = base[k]; c.beginPath(); c.moveTo(bx, by);
      if (st === 1) c.lineTo(bx + Math.cos(a) * len[k], by + Math.sin(a) * len[k]);
      else if (st === 0) c.lineTo(bx + Math.cos(a) * len[k] * .22, by + Math.sin(a) * len[k] * .22);
      else if (st === 2) { const mx = bx + Math.cos(a) * len[k] * .55, my = by + Math.sin(a) * len[k] * .55; c.lineTo(mx, my); c.lineTo(mx + s * .2, my + s * .05); }
      else if (st === 3) c.lineTo(-s * .12, -s * .55);
      c.stroke(); });
    c.restore();
  }
  o.draw = () => {
    const { c, W, H, sm } = o, n = +rs.value, arr = zh(n), py = pyOf(arr); c.clearRect(0, 0, W, H);
    const lw = sm ? W : W * .64, cx = lw / 2, cy = sm ? H * .2 : H * .38;
    const all = [...arr, '块'], pys = [...py, 'kuài'], cw = Math.min(sm ? 46 : 62, (lw - 30) / all.length);
    all.forEach((ch, i) => { const x = cx + (i - (all.length - 1) / 2) * cw; c.textAlign = 'center'; c.fillStyle = ch === '块' ? C.ax : C.ink; c.font = fnt(900, cw * .78, F.hz); c.fillText(ch, x, cy); c.font = fnt(700, Math.max(11, cw * .26)); c.fillStyle = TC[toneOf(pys[i])]; c.fillText(pys[i], x, cy + cw * .5); });
    c.font = fnt(500, 13); c.fillStyle = C.ax; c.textAlign = 'center'; c.fillText(`¥${n.toLocaleString('en-IN')} · written 元 yuán, said 块 kuài`, cx, cy + cw * .5 + 28);
    const sh = short(n); if (sh) label(c, `In a shop: ${sh.join('')} (${pyOf(sh).join(' ')})`, cx, cy + cw * .5 + 60, C.y, 'center');
    const hx = sm ? W / 2 : W * .82, hy = sm ? H * .73 : H * .5, hs = sm ? Math.min(90, H * .18) : Math.min(110, H * .32);
    c.strokeStyle = C.line; c.lineWidth = 1; if (!sm) { c.beginPath(); c.moveTo(W * .66, 20); c.lineTo(W * .66, H - 20); c.stroke(); }
    drawHand(c, hx, hy, hs, HANDS[hand], '#f1c9a5');
    c.font = fnt(900, 26, F.hz); c.fillStyle = C.y; c.textAlign = 'center'; c.fillText(HN[hand].split(' ')[0], hx, hy - hs * .95);
    $('#o-num').textContent = '¥' + n.toLocaleString('en-IN');
    const lucky = /8/.test(String(n)) ? ' It has an 8 in it: lucky.' : '', un = /4/.test(String(n)) ? ' It has a 4 in it, which sounds a bit like "death": sellers sometimes avoid such prices.' : '';
    $('#num-read').innerHTML = `<b class="hz">${arr.join('')}块</b> = ¥${n.toLocaleString('en-IN')}.${lucky}${un} Hand sign: <b>${esc(HN[hand])}</b>.`;
  };
  segs('hand-seg', v => { hand = +v; o.draw(); });
  rs.addEventListener('input', o.draw); o.cv.addEventListener('click', () => say(zh(+rs.value).join('') + '块'));
  ['零', '一', '二', '两', '三', '四', '五', '六', '七', '八', '九', '十', '百', '千', '块'].forEach(ch => addVocab(ch, PY[ch], { 零: 'zero', 一: 'one', 二: 'two', 两: 'two (of something)', 三: 'three', 四: 'four', 五: 'five', 六: 'six', 七: 'seven', 八: 'eight', 九: 'nine', 十: 'ten', 百: 'hundred', 千: 'thousand', 块: 'yuan (spoken)' }[ch]));
  o.draw();
})();

/* ════ FIG 12 · listening ladder ════ */
(function figLadder() {
  const R = {
    0: { story: [['vid', 'Mandarin Click', 'YouTube', 'Comprehensible-input stories for absolute beginners: slow Chinese, pictures and drawings, no English.', 'Watch one a day and don\'t pause. Understanding 50% is a win.'], ['vid', 'Slow & Clear Chinese', 'YouTube', 'Very slow, very clear speech with visual support.', 'Rewatch favourites; the second viewing is where words stick.']], teach: [['vid', 'Grace Mandarin Chinese / Yoyo Chinese', 'YouTube', 'Short lessons on every pinyin sound and the tone pairs.', 'Weeks 1–3: one sound video a day, copied out loud.'], ['app', 'Peking University, Chinese for Beginners', 'Coursera', 'A gentle university course taught in English.', 'Do one lesson a day alongside the videos.']], life: [['vid', 'Lazy Chinese (beginner episodes)', 'podcast', 'Calm, slow talk about everyday life in China.', 'Commute listening, at half value but every day.']] },
    1: { story: [['vid', 'Mandarin Click', 'YouTube', 'Move to the longer stories and the next level up.', 'Watch without English; look up only words that repeat.'], ['tv', 'Children\'s cartoons in Mandarin', 'YouTube', 'Simple shows with clear speech (look for the official channel of the show).', 'Pick one you\'d actually watch; 10 minutes is enough.']], teach: [['vid', 'Chinese Zero to Hero · HSK 1–2', 'YouTube', 'Grammar and vocabulary in the order the test uses.', 'Shadow the example sentences out loud.'], ['pod', 'Lazy Chinese', 'podcast', 'Teachers explaining culture and language in slow Chinese.', 'Read the transcript once, then listen twice.']], life: [['vid', 'Slow & Clear Chinese', 'YouTube', 'Everyday topics, slowly.', 'Turn on Chinese subtitles; mouth along.']] },
    2: { story: [['tv', 'Home with Kids 家有儿女', 'YouTube', 'A family sitcom full of everyday Beijing talk.', 'Chinese subtitles on. One episode, then rewatch a five-minute scene and shadow it.']], teach: [['vid', 'Mandarin Corner', 'YouTube', 'Interviews and explanations with Chinese and English subtitles.', 'Watch with both subtitles via Language Reactor, then again with Chinese only.'], ['pod', 'Lazy Chinese (intermediate)', 'podcast', 'Longer episodes on life and culture.', 'Perfect for walks and commutes.']], life: [['vid', 'Mandarin Corner street interviews', 'YouTube', 'Real people at natural speed, subtitled.', 'Note one phrase per video you could steal.'], ['vid', 'Dashu Mandarin', 'YouTube', 'Natural conversation and real-life topics.', 'Listen for the fillers: 那个 nèige, 就是 jiùshì.']] },
    3: { story: [['tv', 'C-dramas on official channels', 'YouTube', 'Youku, iQIYI and Tencent Video post many full dramas free (availability varies by drama and country).', 'Chinese subtitles only. Pick a modern drama; costume dramas use older language.'], ['tv', 'Animation: Ne Zha and friends', 'cinema/streaming', 'Big Chinese films and donghua (Chinese animation).', 'Watch once for fun, once for language.']], teach: [['vid', 'Mandarin Corner long-form', 'YouTube', 'Hour-long chats on business, culture and history.', 'Treat it like a podcast.']], life: [['vid', 'Dashu Mandarin', 'YouTube', 'Unscripted conversations about real life.', 'Pause and summarise out loud in Chinese.'], ['app', 'Language Reactor', 'browser extension', 'Dual subtitles and click-to-look-up on YouTube.', 'Save new words, then put the best ones into Anki.']] },
  };
  const box = $('#ladder'); let lvl = 0, taste = 'story';
  const ic = { vid: 'YT', pod: 'POD', tv: 'TV', app: 'APP' }, cls = { vid: '', pod: 'pod', tv: 'tv', app: 'app' };
  function draw() {
    const L = R[lvl], items = [...L[taste], ...Object.keys(L).filter(k => k !== taste).map(k => L[k][0])];
    box.innerHTML = items.map((r, i) => `<div class="rs" style="animation-delay:${i * 60}ms"><i class="${cls[r[0]]}">${ic[r[0]]}</i><div><h5>${esc(r[1])}<small>${esc(r[2])}</small></h5><p>${esc(r[3])} <em>${esc(r[4])}</em></p></div></div>`).join('') + `<p class="lad-tip">${['Day one: aim for 30 minutes of listening a day, even if it feels like noise.', 'A few months in: you should understand most of the beginner channels. If not, step down a rung.', 'You can chat a bit: start mixing in one fun show per easy hour.', 'Intermediate: live in Chinese media. Use English subtitles only for the parts you\'d rather enjoy.'][lvl]} The first card fits your taste; the others round out the week.</p>`;
  }
  segs('lad-lvl', v => { lvl = +v; draw(); }); segs('lad-taste', v => { taste = v; draw(); }); draw();
})();

/* ════ FIG 13 · dinner in Chengdu ════ */
(function figChat() {
  const N = {
    a: { t: ['欢迎光临！几位？', 'huānyíng guānglín! jǐ wèi?', 'Welcome! How many of you?'], o: [['一个人。', 'yí gè rén.', 'Just one.', 'b'], ['两个人。', 'liǎng gè rén.', 'Two people.', 'b2']] },
    b: { t: ['这边请。你要吃什么？', 'zhèbiān qǐng. nǐ yào chī shénme?', 'This way please. What would you like to eat?'], o: [['有菜单吗？', 'yǒu càidān ma?', 'Is there a menu?', 'm'], ['我要这个。', 'wǒ yào zhège.', 'I want this one. (pointing at the next table)', 'p'], ['我要麻婆豆腐。', 'wǒ yào mápó dòufu.', "I'd like mapo tofu.", 's']] },
    b2: { t: ['这边请。你们要吃什么？', 'zhèbiān qǐng. nǐmen yào chī shénme?', 'This way please. What would you (both) like?'], o: [['有菜单吗？', 'yǒu càidān ma?', 'Is there a menu?', 'm'], ['我们要麻婆豆腐。', 'wǒmen yào mápó dòufu.', "We'd like mapo tofu.", 's']] },
    m: { t: ['扫这个二维码点菜。', 'sǎo zhège èrwéimǎ diǎn cài.', 'Scan this QR code to order.'], note: 'Very common in China now: the menu is a QR code on the table. Pictures help!', o: [['我要麻婆豆腐。', 'wǒ yào mápó dòufu.', "I'd like mapo tofu.", 's']] },
    p: { t: ['那是麻婆豆腐。很辣哦！', 'nà shì mápó dòufu. hěn là o!', "That's mapo tofu. It's very spicy!"], o: [['没关系，我要。', 'méi guānxi, wǒ yào.', "No problem, I'll have it.", 's']] },
    s: { t: ['要辣吗？', 'yào là ma?', 'Do you want it spicy?'], o: [['微辣。', 'wēi là.', 'A little spicy.', 'd'], ['不要辣。', 'bú yào là.', 'Not spicy.', 'nl'], ['特辣！', 'tè là!', 'Extra spicy!', 'x']] },
    nl: { t: ['麻婆豆腐不辣……不好吃哦。微辣，好吗？', 'mápó dòufu bú là… bù hǎochī o. wēi là, hǎo ma?', "Mapo tofu without spice… isn't good. A little spicy, OK?"], note: "In Sichuan, \"not spicy\" is a negotiation. The owner is being kind.", o: [['好的。', 'hǎo de.', 'OK.', 'd']] },
    x: { t: ['特辣？！你确定吗？', 'tè là?! nǐ quèdìng ma?', 'Extra spicy?! Are you sure?'], note: 'Sichuan "extra spicy" is no joke, even for someone raised on Kolhapuri food.', o: [['确定！', 'quèdìng!', 'Sure!', 'd'], ['算了，微辣吧。', 'suàn le, wēi là ba.', 'Never mind, a little spicy then.', 'd']] },
    d: { t: ['好的。喝什么？', 'hǎo de. hē shénme?', 'Sure. What to drink?'], o: [['一壶茶。', 'yì hú chá.', 'A pot of tea.', 'e'], ['一瓶啤酒。', 'yì píng píjiǔ.', 'A bottle of beer.', 'e'], ['一杯水就好。', 'yì bēi shuǐ jiù hǎo.', 'Just a glass of water.', 'e']] },
    e: { t: ['……（二十分钟以后）怎么样？好吃吗？', '… (èrshí fēnzhōng yǐhòu) zěnmeyàng? hǎochī ma?', '…(twenty minutes later) How is it? Tasty?'], o: [['太好吃了！买单。', 'tài hǎochī le! mǎidān.', 'Delicious! The bill, please.', 'f'], ['很好吃，但是好辣！', 'hěn hǎochī, dànshì hǎo là!', 'Very tasty, but so spicy!', 'e2']] },
    e2: { t: ['哈哈，四川菜就是这样！', 'hāhā, Sìchuān cài jiù shì zhèyàng!', "Haha, that's Sichuan food!"], o: [['买单。', 'mǎidān.', 'The bill, please.', 'f']] },
    f: { t: ['一共四十八块。', 'yígòng sìshíbā kuài.', 'That comes to 48 kuai.'], o: [['可以用支付宝吗？', 'kěyǐ yòng Zhīfùbǎo ma?', 'Can I use Alipay?', 'g'], ['给你现金。', 'gěi nǐ xiànjīn.', "Here's cash.", 'g']] },
    g: { t: ['可以！谢谢，下次再来！', 'kěyǐ! xièxie, xià cì zài lái!', 'Sure! Thanks, come again!'], o: [['谢谢，再见！', 'xièxie, zàijiàn!', 'Thanks, bye!', 'end']] },
  };
  Object.values(N).forEach(n => { addVocab(n.t[0], n.t[1], n.t[2]); n.o.forEach(o => addVocab(o[0], o[1], o[2])); });
  const box = $('#chat'); let msgs = [];
  function render(id) {
    const n = N[id];
    const seen = render.n || 0; render.n = msgs.length;
    box.innerHTML = msgs.map((m, j) => `<div class="msg ${m.k}${j >= seen ? ' nw' : ''}">${m.k === 'note' ? esc(m.t) : zhLine(...m.t)}</div>`).join('') + (n ? `<div class="chat-opts">${n.o.map((o, i) => `<button type="button" data-i="${i}" data-n="${id}"><b>${esc(o[0])}</b>${pyHtml(o[1])} · ${esc(o[2])}</button>`).join('')}</div>` : `<div class="chat-opts"><button type="button" data-a="again"><b>再来</b> zài lái · start again</button></div>`);
  }
  function go(id) {
    if (id === 'end') { msgs.push({ k: 'note', t: 'You did it: a whole meal in Mandarin. Every line here is in your red envelope.' }); render(null); return; }
    const n = N[id]; msgs.push({ k: 'them', t: n.t }); if (n.note) msgs.push({ k: 'note', t: n.note }); render(id); say(n.t[0].replace(/（.*?）|……/g, ''), .85);
  }
  box.addEventListener('click', e => {
    const z = e.target.closest('b[data-z]'); if (z && !e.target.closest('button')) { say(z.dataset.z, .8); return; }
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.a === 'again') { msgs = []; render.n = 0; go('a'); return; }
    const o = N[b.dataset.n].o[+b.dataset.i]; msgs.push({ k: 'me', t: [o[0], o[1], o[2]] }); collect(o[0], true); go(o[3]);
  });
  once(box, () => go('a'), .3);
  msgs = []; render(null); box.innerHTML = '';
})();

/* ════ FIG 14 · cramming vs spacing ════ */
(function figForget() {
  const o = mk('forgetcv', { mh: 300 }); let day = 9;
  const REV = [1, 2, 4, 8, 16];
  const cram = d => d < 1 ? 0 : .05 + .95 * Math.exp(-(d - 1) / 1.8);
  function spaced(d) { if (d < 1) return 0; let S = 1.1, last = 1; for (let k = 1; k < REV.length; k++) { if (d >= REV[k]) { S *= 2.2; last = REV[k]; } } return .05 + .95 * Math.exp(-(d - last) / S); }
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    const L = sm ? 38 : 52, R = W - 18, T = 20, B = H - 34, X = d => L + (R - L) * (d - 0) / 30, Y = v => B - v * (B - T);
    c.font = fnt(500, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'right';
    [0, .5, 1].forEach(v => { c.strokeStyle = C.grid; c.beginPath(); c.moveTo(L, Y(v)); c.lineTo(R, Y(v)); c.stroke(); c.fillText(Math.round(v * 100) + '%', L - 8, Y(v) + 4); });
    c.textAlign = 'center'; for (let d = 1; d <= 30; d += sm ? 7 : 3) c.fillText('day ' + d, X(d), B + 20);
    REV.forEach(d => { c.strokeStyle = 'rgba(111,211,154,.25)'; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(X(d), T); c.lineTo(X(d), B); c.stroke(); c.setLineDash([]); });
    [[cram, C.r], [spaced, C.g]].forEach(([f, col]) => { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); for (let d = 1; d <= 30.001; d += .05) { const x = X(d), y = Y(f(d)); d === 1 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); });
    c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(day), T); c.lineTo(X(day), B); c.stroke();
    const vc = cram(day), vs = spaced(day);
    [[vc, C.r], [vs, C.g]].forEach(([v, col]) => { c.fillStyle = col; c.beginPath(); c.arc(X(day), Y(v), 6, 0, 7); c.fill(); });
    const al = X(day) > W * .7 ? 'right' : 'left', dx = al === 'right' ? -12 : 12;
    label(c, `spaced: ${Math.round(vs * 20)}/20`, X(day) + dx, Y(vs) - 10, C.g, al); label(c, `crammed: ${Math.round(vc * 20)}/20`, X(day) + dx, Math.max(Y(vc) - 10, Y(vs) + 22), C.r, al);
    $('#forget-read').innerHTML = `On <b>day ${Math.round(day)}</b>, the crammer remembers about <b class="r">${Math.round(vc * 20)}</b> of the 20 words; the spacer about <b class="g">${Math.round(vs * 20)}</b>. Both did exactly five reviews. Only the timing differs. (Green dashed lines are the review days.)`;
  };
  const at = e => { const b = o.cv.getBoundingClientRect(), L = o.sm ? 38 : 52; day = clamp(1 + ((e.clientX - b.left) - L) / (b.width - L - 18) * 30, 1, 30); o.draw(); };
  let dn = false; o.cv.addEventListener('pointerdown', e => { dn = true; at(e); }); o.cv.addEventListener('pointermove', e => { if (dn || e.pointerType === 'mouse') at(e); }); addEventListener('pointerup', () => dn = false);
  o.cv.style.touchAction = 'pan-y'; o.draw();
  once(o.cv, () => tween(1800, t => { day = lerp(1, 20, t); o.draw(); }));
})();

/* ════ FIG 15 · trip phrasebook ════ */
(function figPhrase() {
  const P = {
    'Basics': [['你好', 'nǐ hǎo', 'hello'], ['谢谢', 'xièxie', 'thank you'], ['不客气', 'bú kèqi', "you're welcome"], ['对不起', 'duìbuqǐ', 'sorry'], ['我听不懂', 'wǒ tīng bu dǒng', "I don't understand"], ['我是印度人', 'wǒ shì Yìndù rén', "I'm Indian"]],
    'Food': [['我要这个', 'wǒ yào zhège', 'I want this one'], ['不要辣', 'bú yào là', 'not spicy, please'], ['我不吃肉', 'wǒ bù chī ròu', "I don't eat meat"], ['有素菜吗', 'yǒu sùcài ma', 'do you have vegetarian dishes?'], ['买单', 'mǎidān', 'the bill, please'], ['好吃', 'hǎochī', 'delicious']],
    'Getting around': [['厕所在哪儿', 'cèsuǒ zài nǎr', "where's the toilet?"], ['地铁站在哪儿', 'dìtiě zhàn zài nǎr', "where's the metro station?"], ['去这里', 'qù zhèlǐ', 'go here (show the address on your phone)'], ['在这儿停', 'zài zhèr tíng', 'stop here'], ['多远', 'duō yuǎn', 'how far?'], ['一张票', 'yì zhāng piào', 'one ticket']],
    'Shopping': [['多少钱', 'duōshao qián', 'how much is it?'], ['太贵了', 'tài guì le', 'too expensive'], ['便宜一点', 'piányi yìdiǎn', 'a bit cheaper?'], ['可以用支付宝吗', 'kěyǐ yòng Zhīfùbǎo ma', 'can I use Alipay?'], ['我看看', 'wǒ kànkan', "I'm just looking"], ['不要了，谢谢', 'bú yào le, xièxie', "I'll leave it, thanks"]],
    'Help': [['请帮我', 'qǐng bāng wǒ', 'please help me'], ['我迷路了', 'wǒ mílù le', "I'm lost"], ['请慢一点', 'qǐng màn yìdiǎn', 'slower, please'], ['请再说一遍', 'qǐng zài shuō yí biàn', 'please say it again'], ['能写下来吗', 'néng xiě xiàlai ma', 'can you write it down?'], ['我对花生过敏', 'wǒ duì huāshēng guòmǐn', "I'm allergic to peanuts"]],
  };
  Object.values(P).flat().forEach(p => addVocab(p[0], p[1], p[2]));
  const sg = $('#ph-seg'), box = $('#phr'), btn = $('#ph-drill'); let cur = 'Basics', drill = null;
  sg.innerHTML = Object.keys(P).map((k, i) => `<button type="button" class="${i ? '' : 'on'}" data-v="${esc(k)}">${esc(k)}</button>`).join('');
  function draw() { box.innerHTML = P[cur].map((p, i) => `<button type="button" data-i="${i}"><b>${esc(p[0])}</b><span class="p">${pyHtml(p[1])}</span><span class="e">${esc(p[2])}</span></button>`).join(''); }
  function stop() { if (drill) { clearTimeout(drill.t); drill = null; } btn.textContent = 'Drill this list'; $$('button', box).forEach(b => b.classList.remove('hide', 'on')); }
  function step() {
    if (!drill) return; const bs = $$('button', box); if (drill.i >= bs.length) { stop(); $('#ph-read').innerHTML = `<span class="g">Drill done.</span> Say them again tomorrow; the second time is when they stick.`; return; }
    const b = bs[drill.i], p = P[cur][drill.i]; bs.forEach(x => x.classList.remove('on')); b.classList.add('hide', 'on'); b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    $('#ph-read').innerHTML = `Say it in Chinese: <b>${esc(p[2])}</b> …`;
    drill.t = setTimeout(() => { if (!drill) return; b.classList.remove('hide'); say(p[0], .75); collect(p[0], true); $('#ph-read').innerHTML = `<b class="hz">${esc(p[0])}</b> ${pyHtml(p[1])}. Say it once more, out loud.`; drill.t = setTimeout(() => { if (!drill) return; drill.i++; step(); }, 2600); }, 3200);
  }
  btn.addEventListener('click', () => { if (drill) { stop(); return; } drill = { i: 0 }; btn.textContent = 'Stop drill'; step(); });
  box.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (!b || drill) return; const p = P[cur][+b.dataset.i]; say(p[0], .72); collect(p[0], true); $$('button', box).forEach(x => x.classList.toggle('on', x === b)); $('#ph-read').innerHTML = `<b class="hz">${esc(p[0])}</b> ${pyHtml(p[1])} · ${esc(p[2])}`; });
  segs('ph-seg', v => { stop(); cur = v; draw(); $('#ph-read').textContent = 'Tap a phrase to hear it, or start the drill.'; });
  draw(); $('#ph-read').textContent = 'Tap a phrase to hear it, or start the drill.';
})();

/* ════ FIG 16 · haggle at a Yiwu stall ════ */
(function figHaggle() {
  const box = $('#haggle');
  // each option: [zh, py, en, priceDelta, moodDelta, sellerReply [zh,py,en], next, flag]
  const ROUNDS = [
    { s: ['这个饭盒二十八块一个。', 'zhège fànhé èrshíbā kuài yí gè.', 'These lunchboxes are 28 kuai each.'], o: [
      ['太贵了！', 'tài guì le!', 'Too expensive!', -2, 8, ['那你说多少？', 'nà nǐ shuō duōshao?', 'Then you name a price.']],
      ['起订量是多少？', 'qǐdìngliàng shì duōshao?', "What's the minimum order?", 0, -5, ['三百个起。你要多少？', 'sānbǎi gè qǐ. nǐ yào duōshao?', 'From 300. How many do you need?']],
      ['十块！', 'shí kuài!', 'Ten kuai!', -1, 30, ['十块？不可能！', 'shí kuài? bù kěnéng!', 'Ten? Impossible!']] ] },
    { s: null, o: [
      ['我要五百个，能便宜一点吗？', 'wǒ yào wǔbǎi gè, néng piányi yìdiǎn ma?', 'I want 500. Can you go a bit cheaper?', -5, -5, ['五百个……二十三吧。', 'wǔbǎi gè… èrshísān ba.', '500… let\'s say 23.']],
      ['别的店更便宜。', 'bié de diàn gèng piányi.', 'Other shops are cheaper.', -3, 18, ['那你去别的店看看。', 'nà nǐ qù bié de diàn kànkan.', 'Then go and look at other shops.']],
      ['好，就这个价。', 'hǎo, jiù zhège jià.', 'OK, that price it is.', 0, -10, ['好！', 'hǎo!', 'Great!'], 'deal'] ] },
    { s: null, o: [
      ['二十块，我们长期合作。', 'èrshí kuài, wǒmen chángqī hézuò.', "20 kuai, and we'll work together long-term.", -3, 0, ['二十一，不能再低了。', 'èrshíyī, bù néng zài dī le.', "21. Can't go any lower."], 'deal', 21],
      ['先看看样品吧。', 'xiān kànkan yàngpǐn ba.', 'Let me see a sample first.', -1, -10, ['好，你看，质量很好。二十二。', 'hǎo, nǐ kàn, zhìliàng hěn hǎo. èrshí\'èr.', 'Here, look, great quality. 22.'], 'deal', 22],
      ['那我再看看。', 'nà wǒ zài kànkan.', "Then I'll keep looking.", 0, 0, null, 'walk'] ] },
  ];
  ROUNDS.forEach(r => { if (r.s) addVocab(r.s[0], r.s[1], r.s[2]); r.o.forEach(o => { addVocab(o[0], o[1], o[2]); if (o[5]) addVocab(o[5][0], o[5][1], o[5][2]); }); });
  let price, mood, round, log, done;
  function reset() { draw.n = 0; price = 28; mood = 30; round = 0; log = [{ k: 'them', t: ROUNDS[0].s }]; done = null; draw(); }
  function draw() {
    const seen = draw.n || 0; draw.n = log.length;
    const opts = done ? `<button type="button" data-a="again"><b>再来一次</b>zài lái yí cì · try again</button>` : ROUNDS[round].o.map((o, i) => `<button type="button" data-i="${i}"><b>${esc(o[0])}</b>${pyHtml(o[1])} · ${esc(o[2])}</button>`).join('');
    box.innerHTML = `<div class="hg"><div class="hg-log">${log.map((m, j) => `<div class="msg ${m.k}${j >= seen ? ' nw' : ''}">${m.k === 'note' ? m.t : zhLine(...m.t)}</div>`).join('')}</div><div class="hg-side"><div class="hg-meter"><small>Price per piece</small><b>¥${price}</b><small>500 pcs = ¥${(price * 500).toLocaleString('en-IN')}</small></div><div class="hg-meter"><small>Seller's patience used</small><div class="hg-face"><span style="width:${clamp(mood, 0, 100)}%"></span></div></div><div class="hg-opts">${opts}</div></div></div>`;
    const lg = $('.hg-log', box); lg.scrollTop = lg.scrollHeight;
  }
  function finish(kind, p) {
    if (p) price = p; done = kind;
    const saved = (28 - price) * 500;
    log.push({ k: 'note', t: kind === 'deal' ? `Deal at <b>¥${price}</b> a piece: you saved ¥${saved.toLocaleString('en-IN')} on the order, and the seller kept face.` : kind === 'angry' ? `The seller is offended and stops negotiating. In China, pushing too hard costs face (面子 miànzi) and the relationship (关系 guānxi).` : `You walk away at <b>¥${price}</b>. Sometimes that's the right move.` });
    $('#haggle-read').innerHTML = kind === 'deal' ? (price <= 21 ? '<span class="g">Strong deal.</span> Volume plus a long-term promise is how real Yiwu buyers do it.' : 'Decent. Mentioning volume and a long-term relationship usually gets the last few kuai.') : kind === 'angry' ? '<span class="r">Too pushy.</span> Polite firmness beats insults. Try again.' : 'Walking away is a real tool, but you gave up the 500-piece price.';
    draw();
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'again') { reset(); $('#haggle-read').textContent = ''; return; }
    const o = ROUNDS[round].o[+b.dataset.i]; log.push({ k: 'me', t: [o[0], o[1], o[2]] }); collect(o[0], true);
    price = Math.max(18, price + o[3]); mood += o[4];
    if (o[5]) { log.push({ k: 'them', t: o[5] }); say(o[5][0], .85); }
    if (mood >= 75) return finish('angry');
    if (o[6] === 'deal') return finish('deal', o[7]);
    if (o[6] === 'walk') { if (mood < 50) { const r = ['好好好，二十块！', 'hǎo hǎo hǎo, èrshí kuài!', 'OK, OK, OK: 20 kuai!']; addVocab(...r); log.push({ k: 'them', t: r }); say(r[0]); return finish('deal', 20); } return finish('walk'); }
    round++; if (round >= ROUNDS.length) return finish('deal');
    draw();
  });
  reset(); $('#haggle-read').innerHTML = 'Choose a line. Watch the seller\'s patience meter.';
})();

/* ════ FIG 17 · first-year road map ════ */
(function figRoad() {
  const KEY = 'lrn-mandarin-road', rs = $('#r-road'), box = $('#road');
  let done; try { done = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { done = new Set(); }
  const PH = [
    [0, 25, 'Sounds', ['Learn pinyin with a sound video a day (Grace Mandarin / Yoyo Chinese)', 'Drill the four tones and the 20 tone pairs', 'Install Pleco and Anki; add your first 50 words', 'Start PKU <em>Chinese for Beginners</em> on Coursera']],
    [25, 100, 'HSK 1 foundations', ['Finish PKU Chinese for Beginners', 'Chinese Zero to Hero HSK 1 playlist with shadowing', 'Learn your first 150 characters with their parts', '30 minutes of beginner comprehensible input a day']],
    [100, 200, 'Survival and HSK 2', ['Start the PKU HSK series (HSK 1, then HSK 2)', 'Learn the trip phrasebook (Fig. 15) by heart', 'First HelloTalk or Tandem partner: voice notes', 'Read the Chinese Grammar Wiki A1 patterns']],
    [200, 350, 'Real conversations (HSK 3)', ['Weekly conversation (partner or tutor)', 'Move up to Mandarin Corner and Lazy Chinese', 'Type all your messages with the pinyin keyboard', 'First episode of <em>Home with Kids</em> with Chinese subtitles']],
    [350, 600, 'Towards HSK 4', ['One fun show plus one easy hour, every day', 'Read graded readers or 1688 product pages', 'Book a mock HSK 3 test', 'Business words: 批发, 起订量, 样品, 发票']],
  ];
  function draw() {
    const m = +rs.value, hpm = m * 30 / 60; $('#o-road').textContent = m + ' min';
    let html = '';
    PH.forEach((p, pi) => { const s = p[0] / hpm, e = p[1] / hpm; if (s >= 12) return; const sm = Math.floor(s) + 1, em = Math.min(12, Math.ceil(e));
      html += `<div class="ph"><div class="ph-when">${e > 12 ? 'from month' : 'months'}<b>${sm === em || e > 12 ? sm : sm + '–' + em}${e > 12 ? '+' : ''}</b></div><div><h5>${esc(p[2])}</h5><ul>${p[3].map((t, ti) => { const id = pi + '.' + ti; return `<li><label><input type="checkbox" data-id="${id}" ${done.has(id) ? 'checked' : ''}><span>${t}</span></label></li>`; }).join('')}</ul></div></div>`; });
    box.innerHTML = html;
    const yr = Math.round(hpm * 12), stage = PH.filter(p => p[0] < yr).pop();
    $('#road-read').innerHTML = `At <b>${m} minutes a day</b>, your first year adds up to about <b>${yr} hours</b>, enough to reach the "${esc(stage[2])}" stage. ${done.size ? `You've ticked off <b>${done.size}</b> step${done.size > 1 ? 's' : ''}.` : 'Tick steps as you go; they\'re saved on this device.'}`;
  }
  box.addEventListener('change', e => { const c = e.target.closest('input[data-id]'); if (!c) return; c.checked ? done.add(c.dataset.id) : done.delete(c.dataset.id); try { localStorage.setItem(KEY, JSON.stringify([...done])); } catch (er) {} draw(); });
  rs.addEventListener('input', draw); $('#road-print').addEventListener('click', () => print()); draw();
})();

/* ════ FIG 18 · red-envelope flashcards ════ */
(function figCards() {
  const KEY = 'lrn-mandarin-cards', box = $('#cards');
  let known; try { known = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { known = new Set(); }
  let deck = [], i = 0, flipped = false;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...known])); } catch (e) {} };
  function build() { const g = got(); deck = shuffle([...g].filter(k => VOCAB.has(k) && !known.has(k)), seeded(Date.now() % 1e6 + 1)); i = 0; flipped = false; draw(); }
  function draw() {
    const g = got(), total = [...g].filter(k => VOCAB.has(k)).length;
    if (!total) { box.innerHTML = `<div class="fc-ctl"><button type="button" class="btn" data-a="all">Add all ${VOCAB.size} words</button></div>`; $('#cards-read').innerHTML = 'Your red envelope is empty. Tap red Chinese words in the article, or add all of them.'; return; }
    if (i >= deck.length) { box.innerHTML = `<div class="fc-ctl"><button type="button" class="btn" data-a="again">Review again</button><button type="button" class="btn ghost" data-a="reset">Forget my progress</button><button type="button" class="btn ghost" data-a="all">Add all words</button></div>`; $('#cards-read').innerHTML = `<b>${[...known].filter(k => g.has(k)).length}</b> of ${total} words marked as known. ${deck.length ? 'Deck finished.' : 'Nothing left to review.'} 加油 (jiāyóu: keep going)!`; return; }
    const k = deck[i], v = VOCAB.get(k);
    box.innerHTML = `<p class="fc-meta">Card ${i + 1} of ${deck.length} · ${total} words in your envelope</p><div class="fc-card ${flipped ? 'flip' : ''}" role="button" tabindex="0" aria-label="Flip card"><div class="fc-in"><div class="fc-f"><b>${esc(k)}</b><small>tap to flip</small></div><div class="fc-b"><b>${pyHtml(v.p)}</b><span>${esc(v.e)}</span></div></div></div><div class="fc-ctl"><button type="button" class="btn ghost" data-a="again1">Again</button><button type="button" class="btn" data-a="know">I knew it</button><button type="button" class="btn ghost" data-a="all">Add all words</button></div>`;
    $('#cards-read').innerHTML = 'Try to recall the sound and meaning before you flip.';
  }
  box.addEventListener('click', e => {
    const card = e.target.closest('.fc-card'); if (card) { flipped = !flipped; card.classList.toggle('flip', flipped); if (flipped) say(deck[i]); return; }
    const b = e.target.closest('button[data-a]'); if (!b) return; const a = b.dataset.a;
    if (a === 'all') { const g = got(); VOCAB.forEach((_, k) => g.add(k)); hbSave(); hbRender(false); build(); return; }
    if (a === 'again' ) { build(); return; }
    if (a === 'reset') { known.clear(); save(); build(); return; }
    if (a === 'know') { known.add(deck[i]); save(); i++; flipped = false; draw(); return; }
    if (a === 'again1') { deck.push(deck[i]); i++; flipped = false; draw(); }
  });
  box.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.fc-card')) { e.preventDefault(); e.target.click(); } });
  document.addEventListener('zh-words', () => { if (!deck.length || i >= deck.length) build(); });
  build();
})();

/* ════ QUIZ ════ */
(function quiz() {
  const Q = [
    ['How many main tones does Mandarin have (plus the light "neutral" tone)?', ['Two', 'Four', 'Six', 'Nine'], 1, 'Four tones (high, rising, dipping, falling) plus a light neutral tone. Cantonese is the one with six or more.'],
    ['What does 吗 (ma) do at the end of a sentence?', ['Makes it past tense', 'Makes it polite', 'Turns it into a yes/no question', 'Makes it plural'], 2, '你是印度人吗？ "Are you Indian?" Statement + 吗, no word-swapping.'],
    ['In pinyin, how does the x in 谢谢 xièxie sound?', ['Like "ks"', 'Like "z"', 'Like a smiling "sh"', 'Like "k"'], 2, 'x is between s and sh, with the lips spread: "shyeh-shyeh".'],
    ['你好 is written nǐ hǎo, but how is it actually said?', ['nǐ hǎo', 'ní hǎo', 'nǐ háo', 'nì hào'], 1, 'Two third tones in a row: the first rises. ní hǎo.'],
    ['Roughly how many characters cover 90% of everyday text?', ['About 100', 'About 1,000', 'About 8,000', 'About 47,000'], 1, 'About 960 characters cover 90%. 47,035 is the number in the Kangxi Dictionary, almost all rare.'],
    ['Why is 8 the lucky number?', ['It\'s the Emperor\'s number', '八 bā sounds like 发 fā, "to prosper"', 'It looks like a lotus', 'Eight is a holy number in Buddhism'], 1, 'Sound-alikes matter: 八 sounds like 发. And 四 sì (four) sounds like 死 sǐ, "death".'],
    ['Where does "in Beijing" go in 我明天在北京吃烤鸭 ("I\'ll eat roast duck in Beijing tomorrow")?', ['At the end, like English', 'Before the verb', 'At the very start', 'Anywhere'], 1, 'Who · when · where · do what. The place comes before the verb.'],
    ['Who was Dwarkanath Kotnis, 柯棣华?', ['A merchant in Yiwu', 'An Indian doctor who went to China in 1938 and is still remembered there', 'A monk who carried texts to Nalanda', 'Tagore\'s translator'], 1, 'He went with the Indian medical mission in 1938 and died in China in 1942, aged 32.'],
  ];
  const box = $('#quiz'); let i = 0, score = 0;
  function draw() {
    if (i >= Q.length) { box.innerHTML = `<p class="qz-q">${score} / ${Q.length}. ${score >= 7 ? '太棒了 (tài bàng le: amazing)! You\'re ready to start.' : score >= 5 ? 'Good. Skim the chapters you missed, then start Week 1.' : 'Read the chapters again; you\'ll get there.'}</p><button type="button" class="qz-next" data-a="again">Try again</button>`; return; }
    const q = Q[i]; box.innerHTML = `<div class="qz-top"><span>Question ${i + 1} of ${Q.length}</span><span>Score ${score}</span></div><p class="qz-q">${esc(q[0])}</p><div class="qz-opts">${q[1].map((o, k) => `<button type="button" data-k="${k}">${esc(o)}</button>`).join('')}</div><div class="qz-after"></div>`;
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.a === 'again') { i = 0; score = 0; draw(); return; }
    if (b.dataset.a === 'next') { i++; draw(); return; }
    const q = Q[i], k = +b.dataset.k, ok = k === q[2]; if (ok) score++;
    $$('.qz-opts button', box).forEach((x, j) => { x.disabled = true; if (j === q[2]) x.classList.add('right'); else if (j === k) x.classList.add('wrong'); });
    $('.qz-after', box).innerHTML = `<p class="qz-why">${ok ? '<b>Right.</b> ' : '<b>Not quite.</b> '}${esc(q[3])}</p><button type="button" class="qz-next" data-a="next">${i + 1 < Q.length ? 'Next' : 'See score'}</button>`;
  });
  draw();
})();
})();
