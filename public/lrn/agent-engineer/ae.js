/* lrn · No.47 · The Agent Engineer — core: helpers, chrome, XP/levels, hero, quiz, glossary, videos.
 * Figures live in aefigs.js and use the helpers exported on window.AE. */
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
function seeded(s) { s = s % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

/* theme colours are read from CSS custom properties of the figure's act */
function pal(el) { const cs = getComputedStyle(el); const g = k => cs.getPropertyValue(k).trim(); return { bg: g('--fbg'), ink: g('--fink'), mute: g('--fmute'), grid: g('--fgrid'), a: g('--fa'), b: g('--fb'), c: g('--fc'), d: g('--fd'), pill: g('--fpill') }; }
const F = { ui: '"Inter Tight", system-ui, sans-serif', mono: '"JetBrains Mono", ui-monospace, monospace' };
const fnt = (w, s, f = F.ui) => `${w} ${s}px ${f}`;

/* responsive canvases */
const figs = [];
function mk(id, opt = {}) {
  const cv = document.getElementById(id); if (!cv) return null;
  const c = cv.getContext('2d'), aw = +cv.getAttribute('width'), ah = +cv.getAttribute('height');
  const o = { cv, c, W: aw, H: ah, sm: false, draw: null, P: pal(cv) };
  o.fit = () => { const w = cv.clientWidth || aw, sm = w < 620, h = Math.round(sm ? Math.max(w * ah / aw, opt.mh || 280) : (opt.fixed ? ah : w * ah / aw)), dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + 'px'; c.setTransform(dpr, 0, 0, dpr, 0, 0); o.W = w; o.H = h; o.sm = sm; o.P = pal(cv); };
  o.fit(); figs.push(o); return o;
}
let rzW = innerWidth, rzT; addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { if (Math.abs(innerWidth - rzW) < 2) return; rzW = innerWidth; figs.forEach(o => { o.fit(); o.draw && o.draw(); }); }, 160); });

/* animation */
const loops = []; const vio = new IntersectionObserver(es => es.forEach(e => { const o = e.target._loop; if (o) o.vis = e.isIntersecting; }), { rootMargin: '100px 0px' });
function loop(el, fn) { const o = { fn, vis: false }; el._loop = o; loops.push(o); vio.observe(el); }
let lastT = performance.now(); (function fr(now) { const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; loops.forEach(o => o.vis && o.fn(now / 1000, dt)); requestAnimationFrame(fr); })(lastT);
function once(el, fn, th = .4) { new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th }).observe(el); }
function tween(ms, fn, done) { if (RM) { fn(1); done && done(); return; } const t0 = performance.now(); (function f(now) { const t = Math.min(1, (now - t0) / ms); fn(t); if (t < 1) requestAnimationFrame(f); else done && done(); })(t0); }

/* drawing helpers */
function label(c, txt, x, y, col, align = 'left', bg, size = 12) { c.font = fnt(700, size); const w = c.measureText(txt).width; let lx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; c.fillStyle = bg || 'rgba(0,0,0,.75)'; c.beginPath(); rr(c, lx - 6, y - size - 2, w + 12, size + 9, 5); c.fill(); c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(txt, lx, y + 1); }
function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function box(c, x, y, w, h, r, fill, stroke, lw = 1.5) { c.beginPath(); rr(c, x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } }
function alpha(col, a) { if (!col) return `rgba(255,255,255,${a})`; if (col.startsWith('#')) { let h = col.slice(1); if (h.length === 3) h = [...h].map(x => x + x).join(''); const n = parseInt(h, 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; } if (col.startsWith('rgba')) return col.replace(/[\d.]+\)$/, a + ')'); if (col.startsWith('rgb')) return col.replace('rgb', 'rgba').replace(')', `,${a})`); return col; }
function ticks(min, max, n = 5) { const st0 = (max - min) / n, mag = Math.pow(10, Math.floor(Math.log10(st0))), r = st0 / mag, st = (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * mag, out = []; for (let v = Math.ceil(min / st) * st; v <= max + 1e-9; v += st) out.push(Math.abs(v) < 1e-9 ? 0 : +v.toPrecision(12)); return out; }
function gridY(c, P, X0, X1, ys, sy, fmt) { c.font = fnt(500, 11, F.mono); c.textAlign = 'right'; c.textBaseline = 'middle'; ys.forEach(v => { const y = sy(v); c.strokeStyle = P.grid; c.lineWidth = 1; c.beginPath(); c.moveTo(X0, y); c.lineTo(X1, y); c.stroke(); c.fillStyle = P.mute; c.fillText(fmt(v), X0 - 7, y); }); c.textBaseline = 'alphabetic'; }
function xt(c, t, x, X0, X1, y) { const w = c.measureText(t).width; c.textAlign = x + w / 2 > X1 + 4 ? 'right' : x - w / 2 < X0 - 4 ? 'left' : 'center'; c.fillText(t, c.textAlign === 'right' ? Math.min(x, X1 + 4) : x, y); c.textAlign = 'center'; }
function segs(id, fn) { const el = document.getElementById(id); if (!el) return () => null; const bs = $$('button', el); bs.forEach(b => b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); })); return () => $('button.on', el)?.dataset.v; }
const usd = v => v === 0 ? '$0' : v >= 100 ? '$' + Math.round(v).toLocaleString('en-US') : v >= .1 ? '$' + v.toFixed(2) : v >= .01 ? '$' + v.toFixed(3) : '$' + v.toFixed(4);
const inr = v => '₹' + Math.round(v).toLocaleString('en-IN');
const rs = v => { const a = Math.abs(v); if (a >= 1e7) return '₹' + (a / 1e7).toFixed(2) + ' crore'; if (a >= 1e5) return '₹' + (a / 1e5).toFixed(2).replace(/\.?0+$/, '') + ' lakh'; return '₹' + Math.round(a).toLocaleString('en-IN'); };
const kt = v => v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + 'M' : v >= 1e3 ? Math.round(v / 1e3) + 'k' : String(Math.round(v));

/* ════ XP, levels, skill tree ════ */
const KEY = 'lrn-agent-engineer-xp';
let S = { ch: {}, fig: {}, quiz: 0 };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const RANKS = [[0, 'Curious Human'], [120, 'Prompt Tinkerer'], [260, 'Loop Builder'], [420, 'Context Engineer'], [600, 'Retrieval Wrangler'], [780, 'Tool Smith'], [950, 'Orchestrator'], [1120, 'Harness Engineer'], [1280, 'Eval Scientist'], [1440, 'Red Teamer'], [1600, 'Production Engineer'], [1760, 'Agent Architect']];
const NODES = [
  ['Foundations', 'What a model is and the loop', ['ch-llm', 'ch-loop'], '#ff2bd6'],
  ['Lineage & patterns', 'History, workflows vs agents', ['ch-history', 'ch-patterns'], '#22e1ff'],
  ['Reliability maths', "Lusser's law, pass^k, horizons", ['ch-reliable'], '#c6ff3d'],
  ['Briefing', 'Prompts at the right altitude', ['ch-prompt'], '#e4421d'],
  ['Context engineering', 'The desk, caching, compaction', ['ch-context'], '#ff8a1f'],
  ['Retrieval & memory', 'Hybrid search, notes, dreaming', ['ch-rag', 'ch-memory'], '#7fb0ff'],
  ['Tools & protocols', 'ACI, MCP, code, skills', ['ch-tools', 'ch-mcp', 'ch-code'], '#ffd23f'],
  ['Orchestration', 'Judges and multi-agent teams', ['ch-plan', 'ch-multi'], '#63d471'],
  ['Durable harnesses', 'Long runs and frameworks', ['ch-long', 'ch-frameworks'], '#4fc3f7'],
  ['Measurement', 'Evals, traces, error analysis', ['ch-evals', 'ch-observe', 'ch-flywheel'], '#0f8a5f'],
  ['Security', 'Injection, containment, law', ['ch-inject', 'ch-perm', 'ch-govern'], '#ffe600'],
  ['Shipping', 'Cost, enterprise, boardroom', ['ch-prod', 'ch-enterprise', 'ch-board'], '#5b5bff'],
];
const total = () => Object.keys(S.ch).length * 40 + Object.keys(S.fig).length * 25 + (S.quiz || 0) * 10;
function rank(x) { let i = 0; RANKS.forEach((r, k) => { if (x >= r[0]) i = k; }); return i; }
let toastT;
function toast(title, msg) { const t = $('#toast'); t.innerHTML = `<b>${esc(title)}</b>${esc(msg)}`; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
function hud(prevRank) {
  const x = total(), i = rank(x), lo = RANKS[i][0], hi = RANKS[i + 1] ? RANKS[i + 1][0] : lo + 200;
  $('#xp-lv').textContent = 'LV ' + (i + 1); $('#xp-rank').textContent = RANKS[i][1];
  $('#xp-bar').style.width = clamp((x - lo) / (hi - lo) * 100, 2, 100) + '%';
  $('#xp').title = x + ' XP · ' + RANKS[i][1];
  if (prevRank != null && i > prevRank) toast('Level up · LV ' + (i + 1), RANKS[i][1]);
  renderTree();
}
function award(kind, id, label) {
  const bag = kind === 'ch' ? S.ch : S.fig; if (bag[id]) return; const pr = rank(total()); bag[id] = 1; save();
  const nr = rank(total()); if (nr === pr) toast(kind === 'ch' ? '+40 XP · chapter read' : '+25 XP · figure played', label || ''); hud(pr);
}
function renderTree() {
  const html = NODES.map(n => { const on = n[2].every(id => S.ch[id]); return `<div class="node${on ? ' on' : ''}" style="--c:${n[3]}"><b>${on ? 'Unlocked' : 'Locked'}</b>${esc(n[0])}<small>${esc(n[1])}</small></div>`; }).join('');
  ['#tree', '#tree2'].forEach(s => { const el = $(s); if (el) el.innerHTML = html; });
  const tr = $('#tree-read'); if (tr) { const k = NODES.filter(n => n[2].every(id => S.ch[id])).length, f = Object.keys(S.fig).length; tr.innerHTML = `You have unlocked <b>${k} of 12</b> skills, played <b>${f}</b> figures and earned <b>${total()} XP</b>. Rank: <b>${RANKS[rank(total())][1]}</b>.${k === 12 ? ' Every node is lit. You are, by this guide\'s measure, an agent architect.' : ''}`; }
  $$('#toc a').forEach(a => { const id = a.getAttribute('href').slice(1); a.classList.toggle('done', !!S.ch[id]); });
}
$('#xp').addEventListener('click', () => { $('#skills').hidden = false; });
$('#skills-x').addEventListener('click', () => { $('#skills').hidden = true; });
$('#skills').addEventListener('click', e => { if (e.target.id === 'skills') $('#skills').hidden = true; });
/* a figure counts as played on its first real interaction */
function played(fig) { const id = fig.id; if (!id || S.fig[id]) return; const t = $('.fig-head', fig)?.textContent.replace(/^\s*\d+\s*/, '') || ''; award('fig', id, t); }
$$('.fig').forEach(f => { ['click', 'input', 'pointerdown'].forEach(ev => f.addEventListener(ev, e => { if (e.isTrusted) played(f); }, { passive: true })); });

/* ════ chrome: contents, masthead, progress, reveals, lightbox ════ */
const mast = $('#mast'), hero = $('#hero'), prog = $('#progress');
const tocItems = $$('section[data-ch], .part'), toc = $('#toc'), tocBtn = $('#toc-btn'); let n = 0;
toc.innerHTML = tocItems.map(s => s.classList.contains('part') ? `<a href="#${s.id}" class="tpart">${esc($('span', s).textContent)}: ${esc($('h2', s).textContent)}</a>` : `<a href="#${s.id}"><small>${s.id === 'ch-open' ? '00' : (s.id === 'ch-end' || s.id === 'ch-gloss') ? '—' : String(++n).padStart(2, '0')}</small>${esc(s.dataset.ch)}</a>`).join('');
const tocLinks = $$('a', toc); const closeToc = () => { toc.hidden = true; tocBtn.setAttribute('aria-expanded', 'false'); };
tocBtn.addEventListener('click', () => { const o = toc.hidden; toc.hidden = !o; tocBtn.setAttribute('aria-expanded', String(o)); });
tocLinks.forEach(a => a.addEventListener('click', closeToc));
document.addEventListener('click', e => { if (!toc.hidden && !toc.contains(e.target) && !tocBtn.contains(e.target)) closeToc(); });
const ACT = { 1: ['#0b0716', '#ece6ff', '#ff2bd6'], 2: ['#f3eee2', '#1b1814', '#e4421d'], 3: ['#0f3a6b', '#e9f2ff', '#ffd23f'], 4: ['#16110c', '#f3e7d0', '#ff8a1f'], 5: ['#fbfaf3', '#1d2a24', '#0f8a5f'], 6: ['#111111', '#f2f2f2', '#ffe600'], 7: ['#ffffff', '#0b0b12', '#5b5bff'], 8: ['#05060f', '#e8ecff', '#9be7ff'] };
const acts = $$('[class^="act-"], [class*=" act-"]').filter(e => e.tagName === 'DIV');
const chaps = $$('section[data-ch]');
let lastY = 0, curAct = 0;
function onScroll() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight;
  prog.style.width = (h > 0 ? y / h * 100 : 0) + '%';
  mast.classList.toggle('solid', y > hh - 80);
  if (y > hh && y > lastY + 4) mast.classList.add('hide'); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y;
  const mid = innerHeight * .45; let ci = -1; tocItems.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) ci = i; }); tocLinks.forEach((a, i) => a.classList.toggle('cur', i === ci));
  let a = 1; acts.forEach(el => { const r = el.getBoundingClientRect(); if (r.top < 60 && r.bottom > 60) a = +el.className.match(/act-(\d)/)[1]; });
  if (a !== curAct) { curAct = a; const v = ACT[a]; mast.style.setProperty('--mbg', v[0]); mast.style.setProperty('--mink', v[1]); mast.style.setProperty('--macc', v[2]); mast.style.setProperty('--mrule', a === 2 || a === 5 || a === 7 ? 'rgba(0,0,0,.1)' : 'rgba(255,255,255,.1)'); document.querySelector('meta[name=theme-color]').content = v[0]; }
}
/* a chapter counts as read once its end has stayed on screen for a moment (so a contents jump doesn't award everything it passes) */
const endOnScreen = s => { const r = s.getBoundingClientRect(); return r.bottom < innerHeight * .95 && r.bottom > 0 && r.height > 300; };
const pend = {};
setInterval(() => { const now = Date.now(); chaps.forEach(s => { if (S.ch[s.id]) return; if (endOnScreen(s)) { pend[s.id] = pend[s.id] || now; if (now - pend[s.id] > 1400) award('ch', s.id, s.dataset.ch); } else delete pend[s.id]; }); }, 500);
addEventListener('scroll', onScroll, { passive: true }); onScroll(); hud();
$$('.prose > p, .prose > h3, .photo, .pcard, .fig, .terms > div, .order li, .callout, .buildlog, .myth, .story-card, .code, .vid, .formula').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: .03 });
$$('.rv, .part').forEach(el => io.observe(el));
const lb = $('#lightbox');
$$('.zoomable img').forEach(img => img.addEventListener('click', () => { $('img', lb).src = img.src; $('img', lb).alt = img.alt; $('p', lb).textContent = (img.closest('figure').querySelector('figcaption')?.textContent || '').replace('Tap to enlarge', '').trim(); lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true);
addEventListener('keydown', e => { if (e.key === 'Escape') { lb.hidden = true; closeToc(); $('#skills').hidden = true; } });

/* videos: load YouTube only on click */
$$('.vid button[data-yt]').forEach(b => b.addEventListener('click', () => { const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0`; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.title = b.getAttribute('aria-label') || 'Video'; f.allowFullscreen = true; b.replaceWith(f); }));

/* ════ hero: a neon agent loop with tools orbiting ════ */
(() => {
  const cv = $('#herocanvas'); if (!cv) return; const c = cv.getContext('2d'); let W = 0, H = 0, mx = .7, my = .45;
  let G = { cx: 0, cy: 0, rx: 100, ry: 60 };
  function size() { const dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    /* fit the loop into the free space: below the masthead, above the title, left of the terminal */
    const inr = $('.hero-in'), term = $('.hero-term'), tv = term && getComputedStyle(term).display !== 'none';
    const top = 84, bot = (inr ? inr.offsetTop : H * .5) - 26, left = 24, right = tv ? term.offsetLeft - 30 : W - 24;
    const rx = clamp((right - left) / 2 - 70, 90, 330), ry = clamp((bot - top) / 2 - 24, 40, rx * .6);
    G = { cx: (left + right) / 2, cy: (top + bot) / 2, rx, ry }; }
  size(); addEventListener('resize', size);
  hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; my = (e.clientY - r.top) / r.height; });
  const R = seeded(47), parts = Array.from({ length: 140 }, () => ({ a: R() * TAU, s: .25 + R() * .5, o: (R() - .5) * 26, z: R() }));
  const NODES = [['THINK', '#ff2bd6'], ['ACT', '#22e1ff'], ['OBSERVE', '#c6ff3d']];
  const TOOLS = ['search', 'get_claim', 'code', 'email', 'policy', 'memory', 'browser', 'mcp'];
  const sparks = []; let lastSpark = 0;
  function draw(t) {
    c.clearRect(0, 0, W, H);
    const sm = W < 700, cx = G.cx + (mx - .5) * 16, cy = G.cy + (my - .5) * 10, rx = G.rx, ry = G.ry;
    /* synthwave floor */
    const hz = H * .74; c.save(); c.globalAlpha = .55;
    for (let i = 0; i < 14; i++) { const p = ((i + (t * .35) % 1) / 14), y = hz + Math.pow(p, 2.2) * (H - hz); c.strokeStyle = `rgba(255,43,214,${.05 + p * .25})`; c.lineWidth = 1; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    for (let i = -16; i <= 16; i++) { c.strokeStyle = 'rgba(34,225,255,.12)'; c.beginPath(); c.moveTo(W / 2 + i * 14, hz); c.lineTo(W / 2 + i * W * .12, H); c.stroke(); }
    c.restore();
    /* ring */
    const ell = a => [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
    c.lineWidth = 2; c.strokeStyle = 'rgba(255,43,214,.25)'; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, TAU); c.stroke();
    c.lineWidth = 1; c.strokeStyle = 'rgba(34,225,255,.15)'; c.beginPath(); c.ellipse(cx, cy, rx * 1.32, ry * 1.45, 0, 0, TAU); c.stroke();
    /* particles flowing around the loop */
    parts.forEach(p => { const a = p.a + t * p.s * (RM ? 0 : 1); const [x, y] = ell(a); const ox = Math.cos(a) * p.o * .4, oy = Math.sin(a) * p.o * .4; const seg = ((a % TAU) + TAU) % TAU / TAU * 3 | 0; c.fillStyle = alpha(NODES[seg][1], .35 + p.z * .6); c.beginPath(); c.arc(x + ox, y + oy, 1 + p.z * 1.8, 0, TAU); c.fill(); });
    /* nodes */
    NODES.forEach((nd, i) => { const a = -Math.PI / 2 + i * TAU / 3, [x, y] = ell(a), pulse = .5 + .5 * Math.sin(t * 2.2 - i * 2.1); c.shadowColor = nd[1]; c.shadowBlur = 18 + pulse * 22; const bw = sm ? 80 : 104, bh = sm ? 28 : 34; box(c, x - bw / 2, y - bh / 2, bw, bh, 9, 'rgba(7,4,15,.92)', nd[1], 2); c.shadowBlur = 0; c.fillStyle = nd[1]; c.font = fnt(800, sm ? 11 : 13, F.mono); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nd[0], x, y + 1); });
    /* tool satellites + sparks */
    TOOLS.forEach((tn, i) => { const a = i / TOOLS.length * TAU + t * .05, x = cx + Math.cos(a) * rx * 1.32, y = cy + Math.sin(a) * ry * 1.45; c.fillStyle = 'rgba(236,230,255,.5)'; c.font = fnt(600, 11, F.mono); c.textAlign = 'center'; c.fillText(tn + '()', x, y); });
    if (!RM && t - lastSpark > .55) { lastSpark = t; const i = Math.floor((t * 7) % TOOLS.length); sparks.push({ i, t0: t }); }
    for (let k = sparks.length - 1; k >= 0; k--) { const s = sparks[k], u = (t - s.t0) / 1.4; if (u > 1) { sparks.splice(k, 1); continue; } const [ax, ay] = ell(-Math.PI / 2 + TAU / 3); const a2 = s.i / TOOLS.length * TAU + t * .05, bx = cx + Math.cos(a2) * rx * 1.32, by = cy + Math.sin(a2) * ry * 1.45; const go = u < .5, v = go ? u * 2 : (u - .5) * 2; const x = go ? lerp(ax, bx, ease(v)) : lerp(bx, ell(Math.PI / 2 + TAU / 6)[0], ease(v)), y = go ? lerp(ay, by, ease(v)) : lerp(by, ell(Math.PI / 2 + TAU / 6)[1], ease(v)); c.fillStyle = go ? '#22e1ff' : '#c6ff3d'; c.shadowColor = c.fillStyle; c.shadowBlur = 14; c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fill(); c.shadowBlur = 0; }
    /* centre */
    c.fillStyle = 'rgba(236,230,255,.85)'; c.font = fnt(800, sm ? 12 : 14, F.mono); c.textAlign = 'center'; c.fillText('while not done:', cx, cy - 4); if (!sm) { c.fillStyle = 'rgba(236,230,255,.45)'; c.font = fnt(500, 11, F.mono); c.fillText('model ⟲ tools ⟲ context', cx, cy + 16); }
    c.textBaseline = 'alphabetic';
  }
  loop(hero, t => { if (W !== cv.clientWidth || H !== cv.clientHeight) size(); draw(t); }); draw(0);
  /* terminal log */
  const log = $('#hero-log'); const L = [['k', '▸ user:'], ['', ' claim CLM-4471, rear-ended on FC Road, pics attached\n'], ['c', '▸ tool_use '], ['', 'get_claim({"claim_id":"CLM-2026-004471"})\n'], ['g', '◂ result '], ['', 'policy MOT-88213 · comprehensive · IDV ₹6.2L\n'], ['c', '▸ tool_use '], ['', 'search_policy("rear collision, third party")\n'], ['g', '◂ result '], ['', '§3.1 own damage · §4.2(b) exclusions…\n'], ['k', '▸ thinking '], ['', 'covered under §3.1; need surveyor report\n'], ['c', '▸ tool_use '], ['', 'request_documents(["surveyor_report"])\n'], ['g', '✓ end_turn '], ['', 'reply drafted · checker: agree\n']];
  let i = 0, j = 0, html = '';
  function typeTick() { if (i >= L.length) { setTimeout(() => { i = 0; j = 0; html = ''; log.innerHTML = ''; typeTick(); }, 3500); return; } const [cl, tx] = L[i]; j++; const part = tx.slice(0, j); log.innerHTML = html + (cl ? `<span class="${cl}">${esc(part)}</span>` : esc(part)); if (j >= tx.length) { html += cl ? `<span class="${cl}">${esc(tx)}</span>` : esc(tx); i++; j = 0; } setTimeout(typeTick, RM ? 0 : (j === 0 ? 120 : 16)); }
  if (log && innerWidth > 900) typeTick();
})();

/* ════ quiz ════ */
(() => {
  const el = $('#quiz'); if (!el) return;
  const Q = [
    ['What does a language model fundamentally do?', ['Looks up answers in a database', 'Predicts the next token, repeatedly', 'Runs the tools you give it', 'Remembers past conversations'], 1, 'Everything an agent does is built from next-token prediction in a loop. It cannot run tools or remember on its own.'],
    ['When the model “calls a tool”, who actually runs it?', ['The model, internally', 'The model provider, always', 'Your harness code', 'MCP automatically'], 2, 'The model emits a structured request and stops (stop_reason tool_use). Your harness executes it and returns the result. Server-side tools are the exception that proves the rule: they are run by the provider\'s harness.'],
    ['Each step of a 20-step task is 95% reliable. Roughly how often does the whole task succeed?', ['95%', '75%', '36%', '5%'], 2, "Lusser's law: 0.95^20 ≈ 0.36. This is why verification and recoverability matter so much."],
    ['A customer-service agent succeeds 75% of the time per attempt. What matters most for customers?', ['pass@3 ≈ 98%', 'pass^3 ≈ 42%', 'The average, 75%', 'The best single run'], 1, 'Each customer gets one try, so consistency (pass^k) is what they feel.'],
    ['Which is the best first fix for an agent whose context grows to 190k tokens per turn?', ['Switch to a model with a bigger window', 'Retrieve relevant chunks and clear old tool results', 'Add “be concise” to the prompt', 'Use more sub-agents'], 1, 'Context engineering: the smallest set of high-signal tokens. Bigger windows raise cost and thin attention.'],
    ['Why combine BM25 with embeddings in retrieval?', ['BM25 is cheaper', 'Embeddings miss exact terms like clause numbers and codes', 'It removes the need for chunking', 'Vector databases require it'], 1, 'Embeddings capture meaning; keyword search catches exact identifiers. Hybrid plus reranking beats either alone.'],
    ['Which tool design is better for an agent?', ['list_claims, get_claim, list_notes', 'get_claim_context returning the essentials with names', 'A generic call_api(endpoint, json) tool', 'One tool per database table'], 1, 'Fewer, consolidated tools that return high-signal, human-readable results.'],
    ['What changed in the 2026-07-28 MCP specification?', ['MCP became proprietary', 'The core became stateless: no handshake or sessions', 'Tools were removed', 'Only STDIO transport remains'], 1, 'Each request carries its own version and capabilities; servers ask for user input by returning input_required results.'],
    ['When does a multi-agent system usually pay off?', ['Tightly coupled coding tasks', 'Broad, parallelisable research', 'Any task, always', 'Simple factual lookups'], 1, 'Multi-agent systems spend many more tokens; that pays for parallel exploration, not for dependent step-by-step work.'],
    ['An agent reads untrusted emails, can access customer records, and can send email anywhere. What is this?', ['Best practice', 'The lethal trifecta', 'The Rule of Three', 'Fine with a good system prompt'], 1, 'Private data + untrusted content + a way out. Break one leg by design; prompts alone are not a defence.'],
    ['Users approve about 93% of permission prompts. What should you conclude?', ['Add more prompts', 'Approval fatigue: contain the blast radius and ask only for consequential actions', 'Remove all permissions', 'Users are careless and should be retrained'], 1, 'Containment beats supervision; save human attention for the actions that matter.'],
    ['What is the right way to roll out a new agent in a company?', ['Full autonomy on day one to prove ROI', 'Shadow → assist → supervised autonomy → autonomy with audit', 'Only after a perfect eval score', 'Replace the team, then tune'], 1, 'Climb the autonomy ladder with evidence at each rung, and measure outcomes rather than headcount.'],
  ];
  let right = 0, done = 0;
  el.innerHTML = Q.map((q, i) => `<div class="qz" data-i="${i}"><p>${i + 1}. ${esc(q[0])}</p><div class="opts">${q[1].map((o, k) => `<button type="button" data-k="${k}">${esc(o)}</button>`).join('')}</div><div class="ex">${esc(q[3])}</div></div>`).join('') + '<p class="qz-score" id="qz-score"></p>';
  $$('.qz', el).forEach(box => $$('button', box).forEach(b => b.addEventListener('click', () => { if (box.classList.contains('done')) return; const q = Q[+box.dataset.i], k = +b.dataset.k; box.classList.add('done'); $$('button', box)[q[2]].classList.add('right'); if (k !== q[2]) b.classList.add('wrong'); else right++; done++; const sc = $('#qz-score'); sc.textContent = `${right} / ${done} correct` + (done === Q.length ? (right >= 10 ? ' · Excellent. Agent Architect material.' : right >= 7 ? ' · Solid. Revisit the ones you missed.' : ' · Worth a second pass through the chapters you missed.') : ''); if (done === Q.length) { const pr = rank(total()); S.quiz = right; save(); hud(pr); } })));
})();

/* ════ glossary ════ */
(() => {
  const el = $('#gloss'), q = $('#gloss-q'); if (!el) return;
  const G = [['A2A', 'Agent2Agent protocol: lets agents discover each other (agent cards) and delegate tasks. Linux Foundation project, v1.0 in 2026.'], ['ACI', 'Agent-computer interface: the tools and formats an agent uses, designed for a model the way a UI is designed for people.'], ['Adaptive thinking', 'The model decides how much to reason before answering, steered by an effort level.'], ['Agent', 'A model using tools in a loop, directing its own process towards a goal.'], ['Agent Skills', 'Folders with a SKILL.md of instructions plus scripts and references, loaded only when relevant.'], ['AGENTS.md', 'A Markdown file in a repository telling coding agents how to work there.'], ['Approval fatigue', 'People rubber-stamp frequent permission prompts; the dangerous one slips through.'], ['Autonomy ladder', 'Shadow, assist, supervised autonomy, autonomy with audit: earn each rung with evidence.'], ['Blast radius', 'Likelihood of harm times the damage an agent could do; reduce it by containment.'], ['BM25', 'A classic keyword-ranking algorithm; good at exact terms that embeddings miss.'], ['Cache hit', 'Part of a request served from the prompt cache at a fraction of the input price.'], ['CaMeL', 'Google DeepMind design that compiles a plan into code and tracks where each value came from to block injected actions.'], ['Checkpoint', 'A saved point in a long run that lets it resume after failure.'], ['Chunking', 'Splitting documents into retrievable pieces, ideally along their natural structure.'], ["Cohen's kappa", 'Agreement between two graders corrected for chance; used to validate model judges.'], ['Compaction', 'Summarising a long context so the agent can continue in a fresh window.'], ['Computer use', 'An agent operating a GUI through screenshots, clicks and keystrokes.'], ['Context engineering', 'Curating the smallest set of high-signal tokens the model sees at each step.'], ['Context rot', 'Degradation of recall and focus as the context grows.'], ['Context window', 'The text a model can see in one call; up to about a million tokens on 2026 frontier models.'], ['Contextual retrieval', 'Prefixing each chunk with context about its source before embedding and indexing.'], ['Dreaming', 'An offline pass that reviews transcripts and repairs an agent\'s memory.'], ['Dual LLM', 'A privileged tool-using model that never sees untrusted text, plus a quarantined model that reads it.'], ['Durable execution', 'Running long workflows so they survive crashes and resume where they left off.'], ['Effort', 'A setting (low to max) controlling how much a model thinks and how many tokens it spends.'], ['Elicitation', 'A tool server asking the user for input mid-call; in MCP 2026 via input_required results.'], ['Embedding', 'A vector of numbers representing a text\'s meaning; similar meanings land nearby.'], ['Eval', 'A set of tasks with graders that measures an agent\'s performance.'], ['Evaluator-optimizer', 'One model generates, another judges and gives feedback, in a loop.'], ['Event log', 'Append-only record of everything in an agent run; the durable truth behind the context.'], ['Grader', 'Code, a model or a human that decides whether a trial passed.'], ['Guardrail', 'A check on inputs or outputs that blocks or flags unwanted behaviour.'], ['Hallucination', 'Fluent, confident output that is false.'], ['Harness', 'The code around a model: loop, tools, context management, limits, logging.'], ['Human-in-the-loop', 'A person approves, edits or reviews specific agent actions.'], ['Hybrid search', 'Combining keyword and vector search, usually followed by reranking.'], ['Idempotency key', 'An identifier that makes a retried action happen only once.'], ['Lethal trifecta', 'Private data + untrusted content + external communication: the recipe for data theft by injection.'], ['LLM-as-judge', 'Using a model with a rubric to grade outputs; must be calibrated against humans.'], ["Lusser's law", 'A chain\'s reliability is the product of its links\' reliabilities.'], ['Managed agents', 'Platforms where the provider hosts the loop, sandbox and session state.'], ['MCP', 'Model Context Protocol: a standard for agents to discover and call tools and read resources from servers.'], ['Memory tool', 'File-style tools that let an agent write and read persistent notes across sessions.'], ['Multi-agent system', 'Several agents, typically a lead and sub-agents, working on one goal.'], ['Orchestrator-workers', 'A lead model breaks down a task at run time and delegates to workers.'], ['OWASP ASI Top 10', 'OWASP\'s 2026 list of the top security risks for agentic applications.'], ['pass@k', 'Probability that at least one of k attempts succeeds.'], ['pass^k', 'Probability that all k attempts succeed: consistency.'], ['Plan-then-execute', 'Fix the plan before touching untrusted data, then carry it out.'], ['Programmatic tool calling', 'The model writes code that calls tools inside a sandbox, keeping intermediate results out of context.'], ['Progressive disclosure', 'Show summaries first and load details only when needed.'], ['Prompt caching', 'Reusing an identical request prefix at a steep discount.'], ['Prompt injection', 'Untrusted text that the model treats as instructions.'], ['RAG', 'Retrieval-augmented generation: fetch relevant data at run time and put it in context.'], ['ReAct', 'Reason-then-act loop introduced in 2022; the ancestor of modern agent loops.'], ['Regression eval', 'Tasks an agent must keep passing; catches breakage.'], ['Reranker', 'A model that re-scores retrieved candidates for relevance.'], ['RLHF', 'Reinforcement learning from human feedback; tunes models towards preferred answers.'], ['Router', 'A classifier step that sends each input to the right workflow, model or agent.'], ['Rule of Two', 'Meta\'s rule: an autonomous agent should have at most two of untrusted input, sensitive access and external actions.'], ['Sandbox', 'An isolated environment where agent code runs with limited access.'], ['Span', 'One timed operation within a trace: a model call or a tool call.'], ['Stop reason', 'Why the model stopped: end_turn, tool_use, max_tokens, refusal and others.'], ['Strict tools', 'Schema-enforced tool arguments, guaranteed to match the JSON Schema.'], ['Sub-agent', 'A helper agent with its own fresh context, returning a condensed result.'], ['Time horizon', 'METR\'s measure: the human-time length of task an agent completes with 50% reliability.'], ['Token', 'The unit models read and write, roughly three-quarters of an English word.'], ['Tool search', 'Letting the agent find relevant tool definitions on demand instead of loading all of them.'], ['Trace', 'The full tree of spans for one agent run.'], ['Workflow', 'Models and tools orchestrated through predefined code paths.']];
  const draw = () => { const s = (q.value || '').toLowerCase().trim(); el.innerHTML = G.filter(g => !s || (g[0] + ' ' + g[1]).toLowerCase().includes(s)).map(g => `<div><b>${esc(g[0])}</b> · ${esc(g[1])}</div>`).join('') || '<div>No match. Try a shorter word.</div>'; };
  q.addEventListener('input', draw); draw();
})();

window.AE = { $, $$, RM, esc, clamp, lerp, TAU, ease, seeded, pal, F, fnt, mk, loop, once, tween, label, rr, box, alpha, ticks, gridY, xt, segs, usd, inr, rs, kt };
})();
