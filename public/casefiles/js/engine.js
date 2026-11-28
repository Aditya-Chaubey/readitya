// Casefiles engine — one engine, many cases. Cases are data; no case logic lives here.
import { normText, normTime, tryUnlock, decryptBundle, unveil, sha256hex, b64 } from './crypto.js';
import { renderEvidence, portraitHTML, esc, fmtClock, fmtDay } from './render.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const h = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); for (const k in attrs) { if (k === 'class') e.className = attrs[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]); else e.setAttribute(k, attrs[k]); } if (html) e.innerHTML = html; return e; };

const SAVE_VERSION = 1;
const params = new URLSearchParams(location.search);
const SLUG = (params.get('case') || '').replace(/[^a-z0-9-]/g, '');
const BASE = `cases/${SLUG}/`;

let CASE = null;        // public case.json
const DB = { people: {}, places: {}, evidence: {}, topics: {}, interviews: {}, actions: {}, tests: {}, records: [], timed: {}, chat: {}, hints: {}, devices: {}, cites: {}, reveal: null, final: null, ambient: {} };
let S = null;           // save state

// ---------------------------------------------------------------- state
function freshState() {
  return {
    v: SAVE_VERSION, slug: SLUG, t: CASE.start.t, act: 1, keys: {}, found: {}, people: {}, places: {}, topics: {}, flags: {},
    asked: {}, transcripts: {}, actions: {}, tests: {}, tokens: CASE.lab.tokens, fired: {}, chat: [], unread: 0,
    cp: {}, final: { tries: 0, done: false }, hintsUsed: {}, board: { cards: [], links: [], notes: [] }, notebook: '', timeline: [],
    settings: { hints: false, cursor: true, text: 1, sound: false }, here: 'DEPOT', views: {}, devices: {}, visits: 0, searches: 0,
    opened: {}, introSeen: false, log: []
  };
}
const saveKey = () => `casefiles:${SLUG}:v${SAVE_VERSION}`;
function save() { try { localStorage.setItem(saveKey(), JSON.stringify(S)); } catch (e) { console.warn(e); } }
function load() { try { const s = JSON.parse(localStorage.getItem(saveKey())); if (s && s.v === SAVE_VERSION) return s; } catch (e) {} return null; }

// ---------------------------------------------------------------- data merge
function merge(bundle) {
  for (const p of bundle.people || []) DB.people[p.id] = { ...(DB.people[p.id] || {}), ...p };
  for (const p of bundle.places || []) DB.places[p.id] = { ...(DB.places[p.id] || {}), ...p };
  for (const e of bundle.evidence || []) DB.evidence[e.id] = e;
  for (const t of bundle.topics || []) DB.topics[t.id] = t;
  for (const k in bundle.interviews || {}) {
    const cur = DB.interviews[k] || { intro: [], ask: {}, show: {}, default: [], observe: [] };
    const add = bundle.interviews[k];
    cur.intro = [...(add.intro || []), ...cur.intro];
    cur.default = add.default ? [...add.default, ...cur.default] : cur.default;
    cur.observe = [...cur.observe, ...(add.observe || [])];
    for (const t in add.ask || {}) cur.ask[t] = [...[].concat(add.ask[t]), ...(cur.ask[t] || [])];
    for (const t in add.show || {}) cur.show[t] = [...[].concat(add.show[t]), ...(cur.show[t] || [])];
    DB.interviews[k] = cur;
  }
  for (const a of bundle.actions || []) DB.actions[a.id] = a;
  for (const a of bundle.tests || []) DB.tests[a.id] = a;
  DB.records.unshift(...(bundle.records || []));
  for (const a of bundle.timed || []) DB.timed[a.id] = a;
  for (const c of bundle.chat || []) DB.chat[c.id] = c;
  for (const x of bundle.hints || []) DB.hints[x.id] = x;
  for (const d of bundle.devices || []) DB.devices[d.id] = d;
  Object.assign(DB.cites, bundle.cites || {});
  Object.assign(DB.ambient, bundle.ambient || {});
  if (bundle.final) DB.final = bundle.final;
  if (bundle.reveal) DB.reveal = bundle.reveal;
  if (bundle.checkpoints) CASE.checkpoints.push(...bundle.checkpoints.filter((c) => !CASE.checkpoints.find((x) => x.id === c.id)));
}

async function loadActs() {
  for (const n of ['2', '3', 'R']) {
    if (!S.keys[n]) continue;
    const blob = await fetchJSON(BASE + CASE.bundles[n]);
    merge(await decryptBundle(S.keys[n], blob));
  }
}
async function fetchJSON(u) { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error('load ' + u); return r.json(); }

// ---------------------------------------------------------------- conditions & grants
function has(id) {
  if (!id) return true;
  if (id[0] === '!') return !has(id.slice(1));
  if (id.startsWith('A')) return S.act >= +id.slice(1) || (id === 'AR' && !!S.keys.R);
  if (id.startsWith('@')) { const [d, hm] = id.slice(1).split(' '); const [hh, mm] = hm.split(':'); return S.t >= (d - 1) * 1440 + hh * 60 + +mm; }
  if (id.startsWith('F:')) return !!S.flags[id.slice(2)];
  if (id.startsWith('Q:')) { const [p, t] = id.slice(2).split('/'); return !!S.asked[p + '|' + t]; }
  if (id.startsWith('X:')) return !!(S.actions[id.slice(2)] || S.tests[id.slice(2)]);
  if (id[0] === 'E') return !!S.found[id];
  if (id[0] === 'P' || id === 'V') return !!S.people[id];
  if (id[0] === 'L') return !!S.places[id];
  if (id.startsWith('K:')) return !!S.topics[id];
  return false;
}
const ok = (req) => (req || []).every(has);

function grant(list, quiet = false) {
  const newly = [];
  for (const id of [].concat(list || [])) {
    if (id.startsWith('F:')) { S.flags[id.slice(2)] = true; continue; }
    if (id.startsWith('C:')) { pushChat(id.slice(2)); continue; }
    if (id[0] === 'E' && DB.evidence[id] && !S.found[id]) { S.found[id] = S.t; newly.push(DB.evidence[id]); }
    else if ((id[0] === 'P' || id === 'V') && DB.people[id] && !S.people[id]) { S.people[id] = S.t; }
    else if (id[0] === 'L' && DB.places[id] && !S.places[id]) { S.places[id] = S.t; }
    else if (id.startsWith('K:') && DB.topics[id] && !S.topics[id]) { S.topics[id] = S.t; }
  }
  if (newly.length && !quiet) toast(newly.map((e) => `<b>New:</b> ${esc(e.title)}`).join('<br>'));
  updateBadges();
  return newly;
}

function pushChat(cid, override, at) {
  const c = override || DB.chat[cid]; if (!c) return;
  if (!override && S.chat.find((x) => x.id === cid)) return;
  for (const m of [].concat(c.msgs || [{ from: c.from, text: c.text }])) S.chat.push({ id: cid, t: at ?? S.t, from: m.from, text: m.text });
  S.chat.sort((a, b) => a.t - b.t);
  S.unread += (c.msgs || [1]).length;
  updateBadges();
}

// ---------------------------------------------------------------- time
function advance(mins, why) {
  if (mins <= 0) return;
  S.t += mins;
  processTimed();
  renderTop();
  save();
}
function processTimed() {
  let fired = true;
  while (fired) {
    fired = false;
    for (const id in DB.timed) {
      const ev = DB.timed[id];
      if (S.fired[id]) continue;
      const at = ev.at != null ? ev.at : null;
      if (at != null && S.t < at) continue;
      if (!ok(ev.req)) continue;
      S.fired[id] = S.t; fired = true;
      grant(ev.grants || []);
      if (ev.chat) pushChat(id, ev.chat, at ?? S.t);
    }
    for (const id in S.actions) {
      const st = S.actions[id]; const a = DB.actions[id];
      if (!a || st.done || S.t < st.start + (a.wait || 0)) continue;
      st.done = S.t; fired = true; grant(a.grants || []);
      if (a.done) pushChat('act-' + id, { msgs: [].concat(a.done).map((x) => typeof x === 'string' ? { from: a.who, text: x } : x) }, st.start + (a.wait || 0));
    }
    for (const id in S.tests) {
      const st = S.tests[id]; const a = DB.tests[id];
      if (!a || st.done || S.t < st.start + (a.wait || 0)) continue;
      st.done = S.t; fired = true; grant(a.grants || []);
      pushChat('lab-' + id, { msgs: [{ from: 'bell', text: a.done || `Results for "${a.label}" are on your desk.` }] }, st.start + (a.wait || 0));
    }
  }
}
const dayOf = (t) => Math.floor(t / 1440) + 1;
const isNight = () => { const m = S.t % 1440; return m >= 21 * 60 + 30 || m < 7 * 60; };

// ---------------------------------------------------------------- UI shell
const SQUAD = {
  calloway: { name: 'Ruth Calloway', short: 'Calloway', color: '#8aa39b' },
  teo: { name: 'Teo Marchetti', short: 'Teo', color: '#c98b52' },
  wren: { name: 'Wren Halloran', short: 'wren', color: '#9d8ac9' },
  bell: { name: 'Dr. Augustin Bell', short: 'Bell', color: '#b9a46a' },
  june: { name: 'June Okafor', short: 'June', color: '#6aa5b9' },
  kofi: { name: 'Kofi Mensah', short: 'Kofi', color: '#7fb27a' },
  thorne: { name: 'Simon Thorne', short: 'Thorne', color: '#999' },
  sys: { name: 'Case file', short: '—', color: '#777' }
};

const VIEWS = {};
let current = 'depot', currentArg = null;

function shell() {
  document.body.innerHTML = `
  <div id="app" class="text-${S.settings.text}">
    <header id="top">
      <a class="brand" href="./" title="Case library">CASEFILES</a>
      <div class="case-title">${esc(CASE.title)}</div>
      <div class="clock" id="clock"></div>
      <button class="ghost" id="btn-settings" title="Settings">⚙</button>
    </header>
    <nav id="nav">
      ${[['depot', 'The Depot', '⌂'], ['map', 'Map', '◎'], ['evidence', 'Evidence', '▤'], ['people', 'People', '☺'], ['phone', 'Phone', '✆'], ['requests', 'Squad', '✎'], ['board', 'Board', '⌗'], ['office', "Calloway", '⚖']]
        .map(([k, l, i]) => `<button data-v="${k}"><span class="ni">${i}</span><span class="nl">${l}</span><span class="badge" id="b-${k}"></span></button>`).join('')}
    </nav>
    <main id="main"></main>
    <div id="toasts"></div>
    <div id="modal" class="hidden"><div class="modal-box"><button class="modal-x" aria-label="Close">×</button><div class="modal-body"></div></div></div>
  </div>`;
  $$('#nav button').forEach((b) => b.addEventListener('click', () => go(b.dataset.v)));
  $('#btn-settings').addEventListener('click', settingsModal);
  $('#modal .modal-x').addEventListener('click', closeModal);
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  applySettings();
}

function go(view, arg) {
  current = view; currentArg = arg;
  $$('#nav button').forEach((b) => b.classList.toggle('on', b.dataset.v === view || (view === 'place' && b.dataset.v === 'map') || (view === 'interview' && b.dataset.v === 'people')));
  const m = $('#main'); m.innerHTML = ''; m.scrollTop = 0;
  (VIEWS[view] || VIEWS.depot)(m, arg);
  renderTop(); save();
}
function rerender() { go(current, currentArg); }

function renderTop() {
  const c = $('#clock'); if (!c) return;
  const here = S.here === 'DEPOT' ? 'The Depot' : (DB.places[S.here]?.name || '');
  c.innerHTML = `<span class="day">${fmtDay(S.t, CASE.days)}</span> <span class="time">${fmtClock(S.t)}</span> <span class="here">· ${esc(here)}</span>`;
}
function updateBadges() {
  const set = (k, n) => { const b = $('#b-' + k); if (b) { b.textContent = n ? n : ''; b.style.display = n ? '' : 'none'; } };
  set('phone', S.unread);
  const newEv = Object.keys(S.found).filter((id) => !S.opened[id]).length; set('evidence', newEv);
}

function toast(html, ms = 3800) {
  const t = h('div', { class: 'toast' }, html); $('#toasts').append(t);
  setTimeout(() => t.classList.add('out'), ms); setTimeout(() => t.remove(), ms + 600);
}
function modal(html, cls = '') {
  const m = $('#modal'); m.className = cls; $('.modal-body', m).innerHTML = ''; if (typeof html === 'string') $('.modal-body', m).innerHTML = html; else $('.modal-body', m).append(html);
  m.classList.remove('hidden'); $('.modal-box', m).scrollTop = 0; return $('.modal-body', m);
}
function closeModal() { $('#modal').classList.add('hidden'); if (current === 'evidence' || current === 'depot') updateBadges(); }

function squadLine(who, text) {
  const s = SQUAD[who] || SQUAD.sys;
  return `<div class="sq"><span class="sq-av" style="--c:${s.color}">${esc(s.short[0].toUpperCase())}</span><div><div class="sq-n">${esc(s.name)}</div><div class="sq-t ${who === 'wren' ? 'lc' : ''}">${String(text).replace(/\*([^*]+)\*/g, '<i>$1</i>')}</div></div></div>`;
}

// ---------------------------------------------------------------- views: Depot
VIEWS.depot = (m) => {
  if (S.here !== 'DEPOT') { /* the depot view is always reachable as an overview; travel back costs time */ }
  const pending = [...Object.entries(S.actions).filter(([id, s]) => !s.done).map(([id, s]) => ({ who: DB.actions[id]?.who, label: DB.actions[id]?.label, eta: s.start + (DB.actions[id]?.wait || 0) })),
    ...Object.entries(S.tests).filter(([id, s]) => !s.done).map(([id, s]) => ({ who: 'bell', label: DB.tests[id]?.label, eta: s.start + (DB.tests[id]?.wait || 0) }))];
  const acts = CASE.acts.map((a, i) => `<div class="act ${S.act > i + 1 ? 'done' : S.act === i + 1 ? 'cur' : ''}"><b>${esc(a.name)}</b><span>${esc(a.sub)}</span></div>`).join('');
  const recent = Object.entries(S.found).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id]) => DB.evidence[id]).filter(Boolean);
  m.innerHTML = `
  <section class="depot">
    <div class="depot-hero" style="background-image:url('${BASE}${CASE.depotImage}')">
      <div class="board-flap">
        <div class="flap-row"><span>CASE</span><b>${esc(CASE.caseNo)}</b></div>
        <div class="flap-row"><span>SUBJECT</span><b>${esc(CASE.subject)}</b></div>
        <div class="flap-row"><span>STATUS</span><b>${esc(CASE.acts[S.act - 1]?.status || 'OPEN')}</b></div>
      </div>
    </div>
    <div class="acts">${acts}</div>
    <div class="depot-grid">
      <div class="card">
        <h3>Where you are</h3>
        <p>${S.here === 'DEPOT' ? 'At the Depot. The stove ticks. Mo\'s old ticket window is stacked with June\'s files.' : `Out at <b>${esc(DB.places[S.here]?.name)}</b>. Teo has the Duchess idling.`}</p>
        <div class="row">${S.here !== 'DEPOT' ? `<button class="btn" id="gohere">Back to ${esc(DB.places[S.here]?.name)}</button><button class="btn ghost" id="godepot">Drive back to the Depot</button>` : `<button class="btn" id="gomap">Open the county map</button>`}
        <button class="btn ghost" id="sleep">Call it a night</button></div>
      </div>
      <div class="card">
        <h3>In progress</h3>
        ${pending.length ? `<ul class="plain">${pending.map((p) => `<li><b>${esc(SQUAD[p.who]?.short || p.who)}</b> · ${esc(p.label)} <span class="muted">— expected ${fmtDay(p.eta, CASE.days)} ${fmtClock(p.eta)}</span></li>`).join('')}</ul>` : '<p class="muted">Nothing out with the squad.</p>'}
        <p class="muted small">Lab tokens left: <b>${S.tokens}</b></p>
      </div>
      <div class="card">
        <h3>Latest additions</h3>
        ${recent.length ? `<ul class="plain evlist">${recent.map((e) => `<li><a href="#" data-ev="${e.id}">${esc(e.title)}</a></li>`).join('')}</ul>` : '<p class="muted">Nothing yet.</p>'}
      </div>
      <div class="card">
        <h3>The briefing</h3>
        <div class="briefing">${CASE.briefing}</div>
        <button class="btn ghost small" id="replay">Replay the cold open</button>
      </div>
    </div>
  </section>`;
  $('#gohere')?.addEventListener('click', () => go('place', S.here));
  $('#godepot')?.addEventListener('click', () => travel('DEPOT'));
  $('#gomap')?.addEventListener('click', () => go('map'));
  $('#sleep').addEventListener('click', sleepNight);
  $('#replay').addEventListener('click', () => coldOpen(true));
  $$('[data-ev]', m).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); openEvidence(a.dataset.ev); }));
};

function sleepNight() {
  const m = S.t % 1440; const target = (dayOf(S.t) - (m < 6 * 60 ? 1 : 0)) * 1440 + 8 * 60;
  if (m >= 6 * 60 && m < 17 * 60) {
    if (!confirm('It\'s still daytime. End the day and skip to tomorrow morning?')) return;
  }
  const next = m < 6 * 60 ? (dayOf(S.t) - 1) * 1440 + 8 * 60 : dayOf(S.t) * 1440 + 8 * 60;
  S.here = 'DEPOT';
  advance(next - S.t);
  const line = CASE.morningLines[(dayOf(S.t) - 2) % CASE.morningLines.length];
  if (line) pushChat('morning-' + dayOf(S.t), { msgs: [line] });
  toast(`<b>${fmtDay(S.t, CASE.days)}</b>, 08:00. Back at the Depot.`);
  go('depot');
}

// ---------------------------------------------------------------- Map & travel
VIEWS.map = (m) => {
  const places = Object.values(DB.places).filter((p) => S.places[p.id] && p.xy);
  m.innerHTML = `<section class="mapview"><h2>Corrigan County</h2><p class="muted">Teo drives. Distances are real; logging trucks are always out.</p>
  <div class="map-wrap"><img src="${BASE}${CASE.mapImage}" alt="Map of Corrigan County" class="map-img">
  ${places.map((p) => `<button class="pin ${S.here === p.id ? 'here' : ''}" style="left:${p.xy[0]}%;top:${p.xy[1]}%" data-p="${p.id}"><span>${esc(p.short || p.name)}</span></button>`).join('')}
  <button class="pin depotpin ${S.here === 'DEPOT' ? 'here' : ''}" style="left:${CASE.depotXY[0]}%;top:${CASE.depotXY[1]}%" data-p="DEPOT"><span>The Depot</span></button>
  </div>
  <div class="placelist">${places.map((p) => `<button class="placebtn" data-p="${p.id}"><b>${esc(p.name)}</b><span>${esc(p.area || '')} · ${S.here === p.id ? 'you are here' : travelMins(S.here, p.id) + ' min'}</span></button>`).join('')}</div></section>`;
  $$('[data-p]', m).forEach((b) => b.addEventListener('click', () => { const id = b.dataset.p; if (id === S.here) go(id === 'DEPOT' ? 'depot' : 'place', id); else travel(id); }));
};
function xyOf(id) { return id === 'DEPOT' ? CASE.depotXY : DB.places[id]?.xy || CASE.depotXY; }
function travelMins(a, b) {
  if (a === b) return 0;
  const A = xyOf(a), B = xyOf(b); const d = Math.hypot(A[0] - B[0], (A[1] - B[1]) * 0.75);
  return Math.round((8 + d * 0.55) / 5) * 5;
}
function travel(to) {
  const mins = travelMins(S.here, to);
  const line = CASE.driveLines[S.visits % CASE.driveLines.length];
  S.visits++; S.here = to;
  advance(mins);
  toast(`${mins} min on the road. <i>${esc(line)}</i>`, 4500);
  go(to === 'DEPOT' ? 'depot' : 'place', to);
}

// ---------------------------------------------------------------- Place
VIEWS.place = (m, id) => {
  const p = DB.places[id]; if (!p) return go('map');
  if (S.here !== id) { return travel(id); }
  const firstVisit = !S.flags['visited:' + id];
  if (firstVisit) { S.flags['visited:' + id] = true; grant(p.onArrive || []); }
  const views = (p.views || []).filter((v) => ok(v.req));
  const ppl = Object.values(DB.people).filter((x) => (x.at || []).includes(id) && ok(x.atReq) && DB.interviews[x.id]);
  const acts = (p.actions || []).filter((a) => ok(a.req) && !(a.once && S.flags['pa:' + a.id]));
  const arriveText = [...(p.arrive || [])].reverse().find((a) => ok(a.req))?.text || p.desc || '';
  m.innerHTML = `<section class="place">
    <div class="place-hero" style="background-image:url('${BASE}${p.image}')"><div class="ph-cap"><h2>${esc(p.name)}</h2><span>${esc(p.area || '')}</span></div></div>
    <div class="place-body">
      <div class="place-desc">${arriveText}</div>
      ${views.length ? `<h3>Look around</h3><div class="tiles">${views.map((v) => `<button class="tile" data-view="${v.id}" style="background-image:url('${BASE}${v.thumb || v.image}')"><span>${esc(v.label)}</span></button>`).join('')}</div>` : ''}
      ${ppl.length ? `<h3>People here</h3><div class="tiles people">${ppl.map((x) => `<button class="ptile" data-person="${x.id}">${portraitHTML(x, BASE, 'sm')}<span><b>${esc(x.name)}</b><i>${esc(x.role)}</i></span></button>`).join('')}</div>` : ''}
      ${acts.length ? `<h3>Do</h3><div class="actions">${acts.map((a) => `<button class="btn ghost" data-pa="${a.id}">${esc(a.label)}</button>`).join('')}</div>` : ''}
    </div></section>`;
  $$('[data-view]', m).forEach((b) => b.addEventListener('click', () => openScene(id, b.dataset.view)));
  $$('[data-person]', m).forEach((b) => b.addEventListener('click', () => go('interview', b.dataset.person)));
  $$('[data-pa]', m).forEach((b) => b.addEventListener('click', () => {
    const a = acts.find((x) => x.id === b.dataset.pa); S.flags['pa:' + a.id] = true;
    advance(a.cost || 10); const ng = grant(a.grants || []);
    modal(`<div class="narr">${a.text || ''}</div>${a.who ? squadLine(a.who, a.say || '') : ''}${ng.length ? `<p class="muted small">Added: ${ng.map((e) => esc(e.title)).join(', ')}</p>` : ''}`);
    rerender();
  }));
};

function openScene(placeId, viewId) {
  const p = DB.places[placeId]; const v = p.views.find((x) => x.id === viewId);
  if (!S.views[viewId]) { S.views[viewId] = S.t; advance(v.cost ?? 10); }
  const box = modal('', 'scene-modal');
  box.innerHTML = `<div class="scene-head"><h3>${esc(v.label)}</h3><span class="muted small">${esc(v.note || 'Click anything that catches your eye.')}</span></div>
  <div class="scene ${S.settings.cursor ? 'cursor' : ''}"><img src="${BASE}${v.image}" alt="${esc(v.label)}" draggable="false">
  ${(v.hotspots || []).filter((hs) => ok(hs.req)).map((hs, i) => `<button class="hs" data-i="${i}" style="left:${hs.x}%;top:${hs.y}%;width:${hs.w}%;height:${hs.h}%" aria-label="${esc(hs.label || 'detail')}"></button>`).join('')}
  </div><div class="scene-note" id="scene-note"><span class="muted">Look closely. Nothing here is labelled for you.</span></div>`;
  const hsList = (v.hotspots || []).filter((hs) => ok(hs.req));
  $$('.hs', box).forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation(); const hs = hsList[+b.dataset.i];
    const ng = grant(hs.grants || [], true);
    $('#scene-note').innerHTML = `<b>${esc(hs.label || '')}</b> ${hs.text || ''}${(hs.grants || []).filter((g) => g[0] === 'E' && DB.evidence[g]).map((g) => ` <a href="#" class="evlink" data-ev="${g}">[${esc(DB.evidence[g].title)}]</a>`).join('')}`;
    if (ng.length) toast(ng.map((e) => `<b>Bagged:</b> ${esc(e.title)}`).join('<br>'));
    $$('.evlink', box).forEach((a) => a.addEventListener('click', (ev) => { ev.preventDefault(); openEvidence(a.dataset.ev); }));
    save();
  }));
}

// ---------------------------------------------------------------- Interviews
VIEWS.people = (m) => {
  const ppl = Object.values(DB.people).filter((p) => S.people[p.id]);
  m.innerHTML = `<section><h2>People</h2><p class="muted">Everyone you've met or heard of. Interviews happen in person, so go where they are.</p>
  <div class="peoplegrid">${ppl.map((p) => `<button class="pcard" data-person="${p.id}">${portraitHTML(p, BASE, 'md')}<div><b>${esc(p.name)}</b><i>${esc(p.role)}</i>${p.age ? `<span class="muted small">${p.age}</span>` : ''}</div></button>`).join('')}</div></section>`;
  $$('[data-person]', m).forEach((b) => b.addEventListener('click', () => personModal(b.dataset.person)));
};

function personModal(pid) {
  const p = DB.people[pid]; const iv = DB.interviews[pid];
  const where = (p.at || []).filter((l) => S.places[l] && ok(p.atReq)).map((l) => DB.places[l]);
  const tr = S.transcripts[pid] || [];
  const box = modal(`<div class="person">
    <div class="person-head">${portraitHTML(p, BASE, 'lg')}<div><h2>${esc(p.name)}</h2><div class="role">${esc(p.role)}${p.age ? ' · ' + p.age : ''}</div><p>${p.desc || ''}</p>
    ${iv?.observe?.length ? `<details class="obs"><summary>What you notice</summary><ul>${iv.observe.filter((o) => ok(o.req)).map((o) => `<li>${o.text || o}</li>`).join('')}</ul></details>` : ''}
    ${where.length ? `<div class="row">${where.map((l) => `<button class="btn small" data-goto="${l.id}">${S.here === l.id ? 'Talk now' : 'Go to ' + esc(l.name)}</button>`).join('')}</div>` : (iv ? '<p class="muted small">You don\'t know where to find them right now.</p>' : '')}
    </div></div>
    ${tr.length ? `<h3>Transcript</h3><div class="transcript">${tr.map(trLine).join('')}</div>` : ''}
  </div>`);
  $$('[data-goto]', box).forEach((b) => b.addEventListener('click', () => { closeModal(); if (S.here === b.dataset.goto) go('interview', pid); else { travel(b.dataset.goto); } }));
}
const trLine = (l) => l.q ? `<div class="tq">${esc(l.q)}</div>` : `<div class="ta">${l.a}</div>`;

function pickLine(entries) {
  for (const e of [].concat(entries || [])) { if (typeof e === 'string') return { say: e }; if (ok(e.req)) return e; }
  return null;
}

VIEWS.interview = (m, pid) => {
  const p = DB.people[pid]; const iv = DB.interviews[pid];
  if (!p || !iv) return go('people');
  if (!(p.at || []).includes(S.here)) { personModal(pid); return go('people'); }
  if (isNight() && !p.night) { modal(`<div class="narr">It's ${fmtClock(S.t)}. Nobody in Corrigan County opens the door to state agents at this hour, and Teo won't knock. Call it a night.</div>`); return go('place', S.here); }
  const tr = S.transcripts[pid] = S.transcripts[pid] || [];
  const visitKey = pid + '@' + dayOf(S.t) + S.here;
  if (!S.flags['met:' + visitKey]) {
    S.flags['met:' + visitKey] = true; advance(10); grant([pid], true);
    const intro = pickLine(iv.intro);
    if (intro) { tr.push({ q: `— ${fmtDay(S.t, CASE.days)} ${fmtClock(S.t)}, ${DB.places[S.here].name} —` }); tr.push({ a: intro.say }); grant(intro.grants || []); }
  }
  const topics = allTopics(pid);
  const evs = Object.keys(S.found).map((id) => DB.evidence[id]).filter(Boolean).sort((a, b) => a.title.localeCompare(b.title));
  m.innerHTML = `<section class="interview">
    <div class="iv-side">${portraitHTML(p, BASE, 'xl')}<h2>${esc(p.name)}</h2><div class="role">${esc(p.role)}</div>
      ${iv.observe?.length ? `<details class="obs" open><summary>What you notice</summary><ul>${iv.observe.filter((o) => ok(o.req)).map((o) => `<li>${o.text || o}</li>`).join('')}</ul></details>` : ''}
      <button class="btn ghost small" id="leave">Leave</button></div>
    <div class="iv-main">
      <div class="transcript live" id="tr">${tr.map(trLine).join('')}</div>
      <div class="iv-controls">
        <div class="iv-tabs"><button class="on" data-tab="ask">Ask about…</button><button data-tab="show">Show evidence…</button></div>
        <div class="iv-pane" id="pane-ask"><input type="search" placeholder="Filter topics" id="tfilter"><div class="chips">${topics.map((t) => `<button class="chip ${S.asked[pid + '|' + t.id] ? 'asked' : ''}" data-t="${t.id}">${esc(t.label)}</button>`).join('')}</div></div>
        <div class="iv-pane hidden" id="pane-show"><input type="search" placeholder="Filter evidence" id="efilter"><div class="chips">${evs.map((e) => `<button class="chip ${S.asked[pid + '|' + e.id] ? 'asked' : ''}" data-e="${e.id}">${esc(e.title)}</button>`).join('')}</div></div>
      </div>
    </div></section>`;
  const trEl = $('#tr'); trEl.scrollTop = trEl.scrollHeight;
  $('#leave').addEventListener('click', () => go('place', S.here));
  $$('.iv-tabs button', m).forEach((b) => b.addEventListener('click', () => { $$('.iv-tabs button', m).forEach((x) => x.classList.toggle('on', x === b)); $('#pane-ask').classList.toggle('hidden', b.dataset.tab !== 'ask'); $('#pane-show').classList.toggle('hidden', b.dataset.tab !== 'show'); }));
  const filt = (inp, sel) => inp.addEventListener('input', () => { const q = inp.value.toLowerCase(); $$(sel, m).forEach((c) => c.style.display = c.textContent.toLowerCase().includes(q) ? '' : 'none'); });
  filt($('#tfilter'), '#pane-ask .chip'); filt($('#efilter'), '#pane-show .chip');
  $$('[data-t]', m).forEach((b) => b.addEventListener('click', () => ask(pid, b.dataset.t, 'ask')));
  $$('[data-e]', m).forEach((b) => b.addEventListener('click', () => ask(pid, b.dataset.e, 'show')));
};

function allTopics(pid) {
  const list = [];
  for (const id in S.people) if (id !== pid && DB.people[id]) list.push({ id, label: DB.people[id].name });
  for (const id in S.places) if (DB.places[id]) list.push({ id, label: DB.places[id].name });
  for (const id in S.topics) if (DB.topics[id]) list.push({ id, label: DB.topics[id].label });
  return list.sort((a, b) => a.label.localeCompare(b.label));
}

function ask(pid, topic, mode) {
  const iv = DB.interviews[pid]; const key = pid + '|' + topic;
  const entries = mode === 'show' ? iv.show[topic] : iv.ask[topic];
  let line = pickLine(entries);
  const label = mode === 'show' ? `[shows: ${DB.evidence[topic].title}]` : `Ask about ${(DB.people[topic] || DB.places[topic] || DB.topics[topic]).name || DB.topics[topic]?.label}`;
  if (!line) { const d = iv.default; line = { say: d[(Object.keys(S.asked).length + topic.length) % d.length] }; }
  const sig = key + '#' + (line.id || line.say.length);
  if (!S.asked[sig]) advance(mode === 'show' ? 5 : 4);
  S.asked[key] = true; S.asked[sig] = true;
  const tr = S.transcripts[pid];
  tr.push({ q: label }); tr.push({ a: line.say });
  if (line.grants) grant(line.grants);
  save(); go('interview', pid);
}

// ---------------------------------------------------------------- Evidence archive
VIEWS.evidence = (m) => {
  const items = Object.keys(S.found).map((id) => DB.evidence[id]).filter(Boolean);
  const types = [...new Set(items.map((e) => e.type))].sort();
  const sort = S.flags.evSort || 'time';
  const sorted = items.sort((a, b) => sort === 'title' ? a.title.localeCompare(b.title) : S.found[a.id] - S.found[b.id]);
  m.innerHTML = `<section><h2>Evidence locker</h2><p class="muted">${items.length} items. Nothing in here is ranked; that's your job.</p>
    <div class="ev-tools"><input type="search" id="evq" placeholder="Search titles and text"><select id="evt"><option value="">All types</option>${types.map((t) => `<option>${esc(t)}</option>`).join('')}</select>
    <select id="evs"><option value="time" ${sort === 'time' ? 'selected' : ''}>Order found</option><option value="title" ${sort === 'title' ? 'selected' : ''}>A–Z</option></select></div>
    <div class="evgrid">${sorted.map((e) => `<button class="evcard ${S.opened[e.id] ? '' : 'unread'}" data-ev="${e.id}" data-type="${esc(e.type)}" data-text="${esc((e.title + ' ' + (e.summary || '') + ' ' + (e.search || '')).toLowerCase())}">
      <span class="evtype">${esc(e.type)}</span><b>${esc(e.title)}</b><span class="evsum">${esc(e.summary || '')}</span><span class="evmeta">${fmtDay(S.found[e.id], CASE.days)} ${fmtClock(S.found[e.id])}${e.from ? ' · via ' + esc(SQUAD[e.from]?.short || e.from) : ''}</span></button>`).join('')}</div></section>`;
  const apply = () => { const q = $('#evq').value.toLowerCase(), t = $('#evt').value; $$('.evcard', m).forEach((c) => c.style.display = (!q || c.dataset.text.includes(q)) && (!t || c.dataset.type === t) ? '' : 'none'); };
  $('#evq').addEventListener('input', apply); $('#evt').addEventListener('change', apply);
  $('#evs').addEventListener('change', (e) => { S.flags.evSort = e.target.value; rerender(); });
  $$('[data-ev]', m).forEach((b) => b.addEventListener('click', () => openEvidence(b.dataset.ev)));
};

function openEvidence(id) {
  const e = DB.evidence[id]; if (!e) return;
  S.opened[id] = true; save(); updateBadges();
  const box = modal('', 'ev-modal');
  box.innerHTML = `<div class="ev-head"><span class="evtype">${esc(e.type)}</span><h3>${esc(e.title)}</h3>
    <div class="ev-actions"><button class="btn small ghost" id="pin">${S.board.cards.find((c) => c.id === id) ? 'On board ✓' : 'Pin to board'}</button><span class="muted small">${esc(id)}</span></div></div>
    <div class="ev-body"></div>`;
  renderEvidence(e, $('.ev-body', box), { base: BASE, onLink: openEvidence, has, S, DB });
  $('#pin').addEventListener('click', () => { pinCard(id); $('#pin').textContent = 'On board ✓'; });
  if (e.onOpen) grant(e.onOpen);
}

// ---------------------------------------------------------------- Phone (squad chat + devices)
VIEWS.phone = (m) => {
  S.unread = 0; updateBadges();
  const devs = Object.values(DB.devices).filter((d) => ok(d.req));
  const msgs = S.chat.slice().reverse();
  m.innerHTML = `<section class="phoneview">
    <div class="phone-frame mine"><div class="ph-status"><span>${fmtClock(S.t)}</span><span>${CASE.signal || '▂▄▆ 1 bar'}</span></div>
      <div class="ph-title">Depot · squad</div>
      <div class="chatlog">${msgs.map((c) => { const s = SQUAD[c.from] || SQUAD.sys; return `<div class="cmsg ${c.from}"><span class="cfrom" style="color:${s.color}">${esc(s.short)}</span><span class="ctime">${fmtDay(c.t, CASE.days).slice(0, 3)} ${fmtClock(c.t)}</span><div class="ctext ${c.from === 'wren' ? 'lc' : ''}">${c.text}</div></div>`; }).join('') || '<p class="muted">No messages.</p>'}</div>
    </div>
    <div class="devices"><h3>Devices in evidence</h3>${devs.length ? devs.map((d) => `<button class="btn" data-dev="${d.id}">${esc(d.name)}</button>`).join('') : '<p class="muted">No devices extracted yet.</p>'}</div>
  </section>`;
  $$('[data-dev]', m).forEach((b) => b.addEventListener('click', () => openDevice(b.dataset.dev)));
};

async function openDevice(did, app) {
  const d = DB.devices[did]; const st = S.devices[did] = S.devices[did] || { tries: 0, open: false };
  const box = modal('', 'device-modal');
  if (!st.open) {
    box.innerHTML = `<div class="phone-frame dev"><div class="ph-status"><span>${esc(d.lockTime || '')}</span><span>${esc(d.battery || '')}</span></div>
      <div class="lock"><div class="lock-time">${esc(d.lockTime || '')}</div><div class="lock-date">${esc(d.lockDate || '')}</div>
      ${d.lockNotes ? `<div class="lock-notes">${d.lockNotes.map((n) => `<div class="lnote"><b>${esc(n.app)}</b> ${esc(n.text)}</div>`).join('')}</div>` : ''}
      <p class="small">${esc(d.lockHint || 'Enter passcode')}</p><div class="pin-dots" id="dots"></div>
      <div class="pinpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map((k) => `<button data-k="${k}" ${k === '' ? 'disabled' : ''}>${k}</button>`).join('')}</div>
      <p class="muted small" id="pinmsg">${st.tries ? `${st.tries} failed attempt${st.tries > 1 ? 's' : ''}.` : ''}</p></div></div>
      ${squadLine('wren', d.wrenNote || '')}`;
    let code = '';
    const draw = () => $('#dots').innerHTML = [0, 1, 2, 3].map((i) => `<i class="${i < code.length ? 'f' : ''}"></i>`).join('');
    draw();
    $$('.pinpad button', box).forEach((b) => b.addEventListener('click', async () => {
      const k = b.dataset.k; if (k === '⌫') code = code.slice(0, -1); else if (code.length < 4) code += k; draw();
      if (code.length === 4) {
        const hsh = await sha256hex(d.pinSalt + code);
        if (hsh === d.pinHash) { st.open = true; save(); openDevice(did); }
        else { st.tries++; save(); code = ''; draw(); $('#pinmsg').textContent = st.tries >= (d.maxTries || 6) ? d.lockoutText : `Wrong passcode. ${st.tries} failed attempt${st.tries > 1 ? 's' : ''}.`; if (st.tries >= (d.maxTries || 6)) { st.tries = 0; advance(d.lockoutCost || 180); } }
      }
    }));
    return;
  }
  const apps = d.apps.filter((a) => ok(a.req));
  if (!app) {
    box.innerHTML = `<div class="phone-frame dev"><div class="ph-status"><span>${esc(d.lockTime)}</span><span>${esc(d.battery || '')}</span></div><div class="ph-title">${esc(d.name)}</div>
    <div class="appgrid">${apps.map((a) => `<button class="app" data-app="${a.id}"><span class="appicon" style="--c:${a.color || '#567'}">${a.icon || '▢'}</span><span>${esc(a.label)}</span></button>`).join('')}</div></div>`;
    $$('[data-app]', box).forEach((b) => b.addEventListener('click', () => openDevice(did, b.dataset.app)));
    return;
  }
  const a = apps.find((x) => x.id === app);
  grant(a.grants || []);
  box.innerHTML = `<div class="phone-frame dev app-open"><div class="ph-status"><span>${esc(d.lockTime)}</span><span>${esc(d.battery || '')}</span></div><div class="ph-title"><button class="ph-back">‹</button> ${esc(a.label)}</div><div class="ph-app"></div></div>`;
  $('.ph-back', box).addEventListener('click', () => openDevice(did));
  const ev = DB.evidence[a.evidence];
  if (ev) { S.opened[ev.id] = true; renderEvidence(ev, $('.ph-app', box), { base: BASE, onLink: openEvidence, has, S, DB, inPhone: true }); }
}

// ---------------------------------------------------------------- Squad requests: records, field, lab
VIEWS.requests = (m) => {
  const acts = Object.values(DB.actions).filter((a) => ok(a.req) && !S.actions[a.id]);
  const byWho = {}; for (const a of acts) (byWho[a.who] = byWho[a.who] || []).push(a);
  const tests = Object.values(DB.tests).filter((t) => ok(t.req) && !S.tests[t.id]);
  const order = ['june', 'wren', 'teo', 'kofi', 'bell'];
  const blurbs = CASE.squadBlurbs;
  m.innerHTML = `<section class="requests"><h2>The squad</h2>
  <div class="sqgrid">
    <div class="card sqcard"><div class="sqhead">${squadLine('june', blurbs.june)}</div>
      <form id="rec"><input id="recq" placeholder="A name, address, plate, company, parcel, phone number, topic…" autocomplete="off"><button class="btn">Search the records</button></form>
      <div id="recout" class="recout"></div>
      ${(byWho.june || []).map(actBtn).join('')}</div>
    ${order.filter((w) => w !== 'june' && w !== 'bell').map((w) => `<div class="card sqcard"><div class="sqhead">${squadLine(w, blurbs[w])}</div>${(byWho[w] || []).map(actBtn).join('') || '<p class="muted small">Nothing to ask for right now.</p>'}</div>`).join('')}
    <div class="card sqcard"><div class="sqhead">${squadLine('bell', blurbs.bell)}</div>
      <p class="small">Lab tokens: <b>${S.tokens}</b> of ${CASE.lab.tokens}. The state lab won't take more.</p>
      ${tests.map((t) => `<div class="test"><b>${esc(t.label)}</b><p class="small">${t.desc}</p><button class="btn small" data-test="${t.id}" ${S.tokens < 1 ? 'disabled' : ''}>Send it (1 token)</button></div>`).join('') || '<p class="muted small">Nothing to send yet.</p>'}
      ${(byWho.bell || []).map(actBtn).join('')}
    </div>
  </div></section>`;
  $('#rec').addEventListener('submit', (e) => { e.preventDefault(); recordSearch($('#recq').value); });
  $$('[data-act]', m).forEach((b) => b.addEventListener('click', () => requestAction(b.dataset.act)));
  $$('[data-test]', m).forEach((b) => b.addEventListener('click', () => requestTest(b.dataset.test)));
};
const actBtn = (a) => `<div class="test"><b>${esc(a.label)}</b>${a.desc ? `<p class="small">${a.desc}</p>` : ''}<button class="btn small" data-act="${a.id}">Ask</button></div>`;

function requestAction(id) {
  const a = DB.actions[id];
  S.actions[id] = { start: S.t }; advance(a.cost ?? 5);
  modal(squadLine(a.who, a.ack || 'On it.') + (a.wait ? `<p class="muted small">Expected around ${fmtDay(S.actions[id].start + a.wait, CASE.days)} ${fmtClock(S.actions[id].start + a.wait)}.</p>` : ''));
  processTimed(); rerender();
}
function requestTest(id) {
  const t = DB.tests[id]; if (S.tokens < 1) return;
  if (!confirm(`Spend a lab token on "${t.label}"? You have ${S.tokens}.`)) return;
  S.tokens--; S.tests[id] = { start: S.t }; advance(5);
  modal(squadLine('bell', t.ack || 'Off to the state lab it goes. I shall telephone.') + `<p class="muted small">Expected around ${fmtDay(S.t + t.wait, CASE.days)} ${fmtClock(S.tests[id].start + t.wait)}.</p>`);
  rerender();
}

function recordSearch(q) {
  const n = normText(q); if (!n) return;
  S.searches++; advance(10);
  const hit = DB.records.find((r) => r.keys.some((k) => { const kk = normText(k); return n === kk || (kk.length > 3 && n.includes(kk)) || (n.length > 4 && kk.includes(n) && n.length >= kk.length * 0.6); }) && ok(r.req));
  const out = $('#recout');
  let html;
  if (!hit) html = squadLine('june', CASE.juneMisses[S.searches % CASE.juneMisses.length].replace('%Q', esc(q)));
  else if (hit.deny && !ok(hit.deny.need)) html = squadLine('june', hit.deny.say);
  else { const ng = grant(hit.grants || []); html = squadLine('june', hit.say) + (ng.length ? `<p class="small">${ng.map((e) => `<a href="#" data-ev="${e.id}">${esc(e.title)}</a>`).join(' · ')}</p>` : ''); }
  out.innerHTML = `<div class="recq">“${esc(q)}”</div>` + html + out.innerHTML;
  $$('[data-ev]', out).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); openEvidence(a.dataset.ev); }));
}

// ---------------------------------------------------------------- Board & timeline & notes
function pinCard(id) { if (!S.board.cards.find((c) => c.id === id)) { const n = S.board.cards.length; S.board.cards.push({ id, x: 30 + (n % 6) * 170, y: 30 + Math.floor(n / 6) * 120 }); save(); } }
VIEWS.board = (m) => {
  m.innerHTML = `<section class="boardview"><div class="board-tabs"><button class="on" data-bt="board">Corkboard</button><button data-bt="timeline">Timeline</button><button data-bt="notes">Notebook</button></div><div id="bt"></div></section>`;
  const tabs = { board: boardTab, timeline: timelineTab, notes: notesTab };
  $$('[data-bt]', m).forEach((b) => b.addEventListener('click', () => { $$('[data-bt]', m).forEach((x) => x.classList.toggle('on', x === b)); S.flags.bt = b.dataset.bt; tabs[b.dataset.bt]($('#bt')); }));
  const t = S.flags.bt || 'board'; $$('[data-bt]', m).forEach((x) => x.classList.toggle('on', x.dataset.bt === t)); tabs[t]($('#bt'));
};
function boardTab(el) {
  el.innerHTML = `<div class="board-tools"><button class="btn small" id="addnote">+ Note</button><button class="btn small ghost" id="addppl">+ Person</button><button class="btn small ghost" id="linkmode">Link cards</button><button class="btn small ghost" id="clearlinks">Clear links</button><span class="muted small">Pin evidence from any item. Drag to arrange. Link mode: click two cards.</span></div>
  <div class="cork" id="cork"><svg class="links" id="links"></svg></div>`;
  const cork = $('#cork', el); let linkMode = false, first = null;
  const draw = () => {
    $$('.bcard', cork).forEach((c) => c.remove());
    const all = [...S.board.cards.map((c) => ({ ...c, kind: c.id[0] === 'P' || c.id === 'V' ? 'person' : 'ev' })), ...S.board.notes.map((n) => ({ ...n, kind: 'note' }))];
    for (const c of all) {
      const title = c.kind === 'note' ? '' : c.kind === 'person' ? DB.people[c.id]?.name : DB.evidence[c.id]?.title;
      const d = h('div', { class: `bcard ${c.kind}`, 'data-id': c.id, style: `left:${c.x}px;top:${c.y}px` },
        c.kind === 'note' ? `<textarea>${esc(c.text || '')}</textarea><button class="bx">×</button>` : `${c.kind === 'person' ? portraitHTML(DB.people[c.id], BASE, 'xs') : `<span class="evtype">${esc(DB.evidence[c.id]?.type || '')}</span>`}<b>${esc(title || c.id)}</b><button class="bx">×</button>`);
      cork.append(d);
    }
    drawLinks();
    $$('.bcard', cork).forEach(bindCard);
  };
  const pos = (id) => { const c = S.board.cards.find((x) => x.id === id) || S.board.notes.find((x) => x.id === id); return c; };
  const drawLinks = () => { const svg = $('#links', cork); svg.innerHTML = S.board.links.map(([a, b]) => { const A = pos(a), B = pos(b); if (!A || !B) return ''; return `<line x1="${A.x + 75}" y1="${A.y + 30}" x2="${B.x + 75}" y2="${B.y + 30}"/>`; }).join(''); };
  const bindCard = (d) => {
    const id = d.dataset.id; const rec = pos(id);
    $('.bx', d).addEventListener('click', (e) => { e.stopPropagation(); S.board.cards = S.board.cards.filter((x) => x.id !== id); S.board.notes = S.board.notes.filter((x) => x.id !== id); S.board.links = S.board.links.filter((l) => !l.includes(id)); save(); draw(); });
    const ta = $('textarea', d); if (ta) { ta.addEventListener('input', () => { rec.text = ta.value; save(); }); ta.addEventListener('pointerdown', (e) => e.stopPropagation()); }
    d.addEventListener('dblclick', () => { if (id[0] === 'E') openEvidence(id); else if (DB.people[id]) personModal(id); });
    d.addEventListener('pointerdown', (e) => {
      if (e.target.classList.contains('bx')) return;
      if (linkMode) { if (!first) { first = id; d.classList.add('sel'); } else if (first !== id) { S.board.links.push([first, id]); first = null; save(); draw(); } return; }
      const sx = e.clientX, sy = e.clientY, ox = rec.x, oy = rec.y; d.setPointerCapture(e.pointerId);
      const mv = (ev) => { rec.x = Math.max(0, ox + ev.clientX - sx); rec.y = Math.max(0, oy + ev.clientY - sy); d.style.left = rec.x + 'px'; d.style.top = rec.y + 'px'; drawLinks(); };
      const up = () => { d.removeEventListener('pointermove', mv); d.removeEventListener('pointerup', up); save(); };
      d.addEventListener('pointermove', mv); d.addEventListener('pointerup', up);
    });
  };
  $('#addnote', el).addEventListener('click', () => { S.board.notes.push({ id: 'n' + Date.now(), x: 40, y: 40, text: '' }); save(); draw(); });
  $('#addppl', el).addEventListener('click', () => {
    const ppl = Object.keys(S.people).filter((id) => DB.people[id] && !S.board.cards.find((c) => c.id === id));
    const box = modal(`<h3>Pin a person</h3><div class="chips">${ppl.map((id) => `<button class="chip" data-pp="${id}">${esc(DB.people[id].name)}</button>`).join('') || '<p class="muted">Everyone is already pinned.</p>'}</div>`);
    $$('[data-pp]', box).forEach((b) => b.addEventListener('click', () => { pinCard(b.dataset.pp); closeModal(); draw(); }));
  });
  $('#linkmode', el).addEventListener('click', (e) => { linkMode = !linkMode; first = null; e.target.classList.toggle('on', linkMode); e.target.textContent = linkMode ? 'Linking… (click to stop)' : 'Link cards'; draw(); });
  $('#clearlinks', el).addEventListener('click', () => { if (confirm('Remove all strings from the board?')) { S.board.links = []; save(); draw(); } });
  draw();
}
function timelineTab(el) {
  const rows = S.timeline.slice().sort((a, b) => (a.when || '').localeCompare(b.when || ''));
  el.innerHTML = `<div class="tl"><p class="muted small">Your own timeline. Nothing is filled in for you. Use “Wed 21:40” style times so it sorts.</p>
  <form id="tlf" class="tlf"><input id="tlw" placeholder="When (e.g. Wed 23:52)"><input id="tlt" placeholder="What happened / what you think happened"><select id="tle"><option value="">(evidence)</option>${Object.keys(S.found).map((id) => `<option value="${id}">${esc(DB.evidence[id]?.title || id)}</option>`).join('')}</select><button class="btn small">Add</button></form>
  <ol class="tlrows">${rows.map((r) => `<li><span class="tlw">${esc(r.when)}</span><span class="tlt">${esc(r.text)}</span>${r.ev ? `<a href="#" data-ev="${r.ev}">${esc(DB.evidence[r.ev]?.title || r.ev)}</a>` : ''}<button class="bx" data-del="${r.id}">×</button></li>`).join('')}</ol></div>`;
  $('#tlf', el).addEventListener('submit', (e) => { e.preventDefault(); const w = $('#tlw').value.trim(), t = $('#tlt').value.trim(); if (!t) return; S.timeline.push({ id: 't' + Date.now(), when: w, text: t, ev: $('#tle').value }); save(); timelineTab(el); });
  $$('[data-del]', el).forEach((b) => b.addEventListener('click', () => { S.timeline = S.timeline.filter((r) => r.id !== b.dataset.del); save(); timelineTab(el); }));
  $$('[data-ev]', el).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); openEvidence(a.dataset.ev); }));
}
function notesTab(el) {
  el.innerHTML = `<textarea class="notebook" id="nb" placeholder="What do you know? What do you think? Different columns.">${esc(S.notebook)}</textarea>`;
  $('#nb', el).addEventListener('input', (e) => { S.notebook = e.target.value; save(); });
}

// ---------------------------------------------------------------- Calloway's office: checkpoints, hints, final report
VIEWS.office = (m) => {
  const cps = CASE.checkpoints.filter((c) => ok(c.req));
  const next = cps.find((c) => !S.cp[c.id]?.done);
  const hintList = S.settings.hints ? Object.values(DB.hints).filter((x) => ok(x.req) && !ok(x.until || ['F:__never'])) : [];
  m.innerHTML = `<section class="office"><div class="office-hero" style="background-image:url('${BASE}${CASE.officeImage}')"></div>
  <h2>Calloway's office</h2>
  ${cps.filter((c) => S.cp[c.id]?.done).map((c) => `<div class="card done"><b>${esc(c.title)}</b> — filed ${fmtDay(S.cp[c.id].at, CASE.days)} ${fmtClock(S.cp[c.id].at)}. <span class="muted">${esc(c.doneNote || '')}</span></div>`).join('')}
  ${next ? cpForm(next) : finalBlock()}
  ${S.settings.hints ? `<div class="card hints"><h3>Ask Calloway a question</h3><p class="muted small">Hints cost score. Calloway answers with questions.</p>${hintList.map((x) => hintRow(x)).join('') || '<p class="muted small">Nothing to ask right now.</p>'}</div>` : `<p class="muted small">Hints are off. (Settings ⚙)</p>`}
  </section>`;
  if (next) bindCpForm(m, next);
  else bindFinal(m);
  $$('[data-hint]', m).forEach((b) => b.addEventListener('click', () => {
    const [id, tier] = b.dataset.hint.split(':'); const x = DB.hints[id];
    if (!confirm(`This hint costs ${CASE.hintCost[tier]} points. Ask?`)) return;
    S.hintsUsed[id] = Math.max(S.hintsUsed[id] || 0, +tier + 1); save(); rerender();
  }));
};
function hintText(x, i) { return x.enc ? unveil(x.tiers[i]) : x.tiers[i]; }
function hintRow(x) {
  const used = S.hintsUsed[x.id] || 0;
  return `<div class="hint"><b>${esc(x.label)}</b>${[0, 1, 2].map((i) => i < used ? `<div class="hint-q">${squadLine('calloway', esc(hintText(x, i)))}</div>` : '').join('')}
  ${used < 3 ? `<button class="btn small ghost" data-hint="${x.id}:${used}">${['Nudge', 'Direction', 'Answer'][used]} (−${CASE.hintCost[used]})</button>` : ''}</div>`;
}

function fieldInput(f, i) {
  const opts = (kind) => kind === 'place' ? Object.keys(S.places).map((id) => [id, DB.places[id]?.name]) : Object.keys(S.people).map((id) => [id, DB.people[id]?.name]);
  if (f.kind === 'time') return `<label>${esc(f.label)}<input data-f="${i}" placeholder="e.g. 21:40"></label>`;
  if (f.kind === 'place' || f.kind === 'person') return `<label>${esc(f.label)}<select data-f="${i}"><option value="">—</option>${f.allowNone ? '<option value="none">Nobody</option>' : ''}${opts(f.kind).filter((o) => o[1]).sort((a, b) => a[1].localeCompare(b[1])).map(([id, n]) => `<option value="${id}">${esc(n)}</option>`).join('')}</select></label>`;
  return `<label>${esc(f.label)}<input data-f="${i}" placeholder="${esc(f.placeholder || '')}"></label>`;
}
function citePicker(key, label, min) {
  const evs = Object.keys(S.found).map((id) => DB.evidence[id]).filter(Boolean).sort((a, b) => a.title.localeCompare(b.title));
  return `<div class="cites" data-cite="${key}"><div class="cl">${esc(label)} <span class="muted small">(cite ${min ? 'at least ' + min : 'any'})</span></div><input type="search" class="cf" placeholder="Filter"><div class="chips">${evs.map((e) => `<button type="button" class="chip" data-c="${e.id}">${esc(e.title)}</button>`).join('')}</div></div>`;
}
function bindCites(m) {
  $$('.cites', m).forEach((c) => {
    $$('.chip', c).forEach((ch) => ch.addEventListener('click', () => ch.classList.toggle('sel')));
    $('.cf', c).addEventListener('input', (e) => { const q = e.target.value.toLowerCase(); $$('.chip', c).forEach((ch) => ch.style.display = ch.textContent.toLowerCase().includes(q) || ch.classList.contains('sel') ? '' : 'none'); });
  });
}
const citedIn = (m, key) => $$(`.cites[data-cite="${key}"] .chip.sel`, m).map((c) => c.dataset.c);
function normField(f, v) {
  if (f.kind === 'time') return normTime(v) || '';
  if (f.kind === 'set') { const al = f.aliases || {}; return normText(v).split(/ and | \+ |,| & | /).map((x) => x.trim()).filter(Boolean).map((x) => al[x] || x).filter((x) => !(f.ignore || []).includes(x)).filter((x, i, a) => a.indexOf(x) === i).sort().join('+'); }
  if (f.kind === 'text') return normText(v);
  return v || '';
}

function cpForm(c) {
  const st = S.cp[c.id] || { tries: 0 };
  return `<div class="card cp"><h3>${esc(c.title)}</h3>${squadLine('calloway', c.prompt)}
  <form id="cpf">${c.fields.map(fieldInput).join('')}${citePicker('cp', c.citeLabel || 'Evidence', c.minCites)}
  <div class="row"><button class="btn">File it</button><span class="muted small">${st.tries ? `${st.tries} rejected filing${st.tries > 1 ? 's' : ''}.` : esc(c.wants || '')}</span></div></form><div id="cpout"></div></div>`;
}
function bindCpForm(m, c) {
  bindCites(m);
  $('#cpf').addEventListener('submit', async (e) => {
    e.preventDefault();
    const vals = c.fields.map((f, i) => normField(f, $(`[data-f="${i}"]`, m).value));
    const cites = citedIn(m, 'cp');
    if (vals.some((v) => !v)) return toast('Fill in every field. Calloway won\'t read half a filing.');
    if (cites.length < (c.minCites || 0)) return toast(`Cite at least ${c.minCites} pieces of evidence.`);
    const st = S.cp[c.id] = S.cp[c.id] || { tries: 0 };
    const key = await tryUnlock(c.gate, c.id + '|' + vals.join('|'));
    let bundle = null;
    if (key) { try { bundle = await decryptBundle(key, await fetchJSON(BASE + CASE.bundles[c.unlocks])); } catch (err) { console.error(err); } }
    const rules = bundle?.cites?.[c.id];
    const citesOk = rules ? rules.every((group) => group.some((id) => cites.includes(id))) : false;
    if (!bundle || !citesOk) {
      st.tries++; save();
      $('#cpout').innerHTML = squadLine('calloway', c.reject[(st.tries - 1) % c.reject.length]);
      return;
    }
    S.keys[c.unlocks] = key; S.act = +c.unlocks; st.done = true; st.at = S.t; st.citeOk = true;
    merge(bundle);
    advance(15);
    grant(c.grants || []);
    processTimed(); save();
    modal(`<div class="act-card"><div class="act-n">${esc(CASE.acts[S.act - 1].name)}</div><h2>${esc(CASE.acts[S.act - 1].sub)}</h2>${squadLine('calloway', c.accept)}<div class="narr">${bundle.actIntro || ''}</div></div>`, 'act-modal');
    rerender();
  });
}

function finalBlock() {
  const F = CASE.final;
  if (S.final.done) return `<div class="card"><h3>Final report filed.</h3><button class="btn" id="seereveal">See the reconstruction</button></div>`;
  if (!ok(F.req)) return `<div class="card"><h3>Final report</h3><p class="muted">Not yet. ${esc(F.notYet)}</p></div>`;
  return `<div class="card cp final"><h3>${esc(F.title)}</h3>${squadLine('calloway', F.prompt)}${squadLine('thorne', F.thorne)}
  <form id="ff">${F.questions.map((q, qi) => `<fieldset><legend>${esc(q.label)}</legend>${q.fields.map((f, i) => fieldInput(f, qi + '-' + i)).join('')}${q.cite ? citePicker('q' + qi, 'Evidence for this', q.minCites || 1) : ''}</fieldset>`).join('')}
  <div class="row"><button class="btn">Present the report</button><span class="muted small">${3 - S.final.tries} presentation${3 - S.final.tries === 1 ? '' : 's'} left. Thorne checks the whole report at once.</span></div></form><div id="fout"></div></div>`;
}
function bindFinal(m) {
  $('#seereveal')?.addEventListener('click', showReveal);
  if (!$('#ff')) return; bindCites(m);
  const F = CASE.final;
  $('#ff').addEventListener('submit', async (e) => {
    e.preventDefault();
    const answers = F.questions.map((q, qi) => ({ vals: q.fields.map((f, i) => normField(f, $(`[data-f="${qi}-${i}"]`, m).value)), cites: citedIn(m, 'q' + qi) }));
    if (answers.some((a) => a.vals.some((v) => !v))) return toast('Thorne will not hear an incomplete report. Fill in every field.');
    if (!confirm('Present the report to Calloway and Thorne?')) return;
    const gateQ = F.gateQuestion;
    const key = await tryUnlock(F.gate, 'FINAL|' + answers[gateQ].vals.join('|'));
    S.final.tries++;
    if (!key) {
      if (S.final.tries >= 3) { await giveUp(answers); return; }
      save(); $('#fout').innerHTML = squadLine('thorne', F.reject[(S.final.tries - 1) % F.reject.length]) + squadLine('calloway', F.rejectCalloway);
      return;
    }
    S.keys.R = key; const bundle = await decryptBundle(key, await fetchJSON(BASE + CASE.bundles.R)); merge(bundle);
    finish(answers, true);
  });
}
async function giveUp(answers) {
  const key = unveil(CASE.final.fallback, 'thorne-noted');
  S.keys.R = key; merge(await decryptBundle(key, await fetchJSON(BASE + CASE.bundles.R)));
  finish(answers, false);
}
function finish(answers, gateOk) {
  const F = DB.final; let pts = 0; const res = [];
  CASE.final.questions.forEach((q, qi) => {
    const A = F.answers[qi]; const a = answers[qi];
    const right = qi === CASE.final.gateQuestion ? gateOk : A.accept.includes(a.vals.join('|'));
    const rules = A.cites || []; const citesOk = right && rules.length ? rules.every((g) => g.some((id) => a.cites.includes(id))) : right;
    const p = (right ? A.points : 0) + (citesOk && rules.length ? A.citePoints : 0);
    pts += p; res.push({ label: q.label, right, citesOk, p, truth: A.truth });
  });
  S.final.done = true; S.final.result = res; S.final.pts = pts; S.final.solved = gateOk; save();
  showReveal();
}
function scoreBreakdown() {
  const sc = CASE.scoring; const lines = [];
  let total = 0;
  for (const c of CASE.checkpoints) { const st = S.cp[c.id]; if (!st) continue; const p = st.done ? Math.max(sc.cpMin, sc.cp - sc.cpWrong * st.tries) : 0; lines.push([c.title, p, st.tries ? `${st.tries} rejected` : 'first time']); total += p; }
  lines.push(['Final report', S.final.pts || 0, S.final.tries > 1 ? `${S.final.tries} presentations` : 'first presentation']); total += S.final.pts || 0;
  const fp = Math.max(0, (S.final.tries - 1) * sc.finalWrong); if (fp) { lines.push(['Extra presentations', -fp, '']); total -= fp; }
  const hp = Object.values(S.hintsUsed).reduce((s, n) => s + [0, 1, 2].slice(0, n).reduce((a, i) => a + CASE.hintCost[i], 0), 0); if (hp) { lines.push(['Hints', -hp, '']); total -= hp; }
  const hours = Math.round((S.t - CASE.start.t) / 60); const eff = Math.max(0, Math.min(sc.effMax, Math.round(sc.effMax * (sc.idealHours / Math.max(hours, sc.idealHours)))));
  lines.push([`Efficiency (${hours} case hours; ideal ≈ ${sc.idealHours})`, eff, '']); total += eff;
  const tok = S.tokens * sc.tokenBonus; if (tok) { lines.push(['Unspent lab tokens', tok, '']); total += tok; }
  const rank = sc.ranks.filter((r) => total >= r[0]).pop()[1];
  return { lines, total, rank };
}
function showReveal() {
  const R = DB.reveal; if (!R) return;
  const sc = scoreBreakdown();
  const res = S.final.result || [];
  const m = $('#main'); current = 'reveal';
  m.innerHTML = `<section class="reveal">
    <div class="rv-hero" style="background-image:url('${BASE}${R.image}')"><h1>${esc(R.title)}</h1><p>${R.sub}</p></div>
    <div class="card"><h3>${S.final.solved ? 'Report accepted' : 'Report not accepted'}</h3>${squadLine('thorne', S.final.solved ? R.thorneYes : R.thorneNo)}
      <table class="score">${res.map((r) => `<tr><td>${esc(r.label)}</td><td>${r.right ? '✔' : '✘'}${r.citesOk ? ' + cited' : ''}</td><td class="muted small">${r.truth}</td><td>${r.p}</td></tr>`).join('')}</table>
      <table class="score">${sc.lines.map(([l, p, n]) => `<tr><td>${esc(l)}</td><td class="muted small">${esc(n)}</td><td>${p}</td></tr>`).join('')}<tr class="tot"><td>Total</td><td></td><td>${sc.total}</td></tr></table>
      <div class="rank">Rank: <b>${esc(sc.rank)}</b></div></div>
    <h2>What happened</h2>
    <div class="beats">${R.beats.map((b) => `<div class="beat"><div class="bt">${esc(b.time)}</div><div class="bb"><h4>${esc(b.title)}</h4>${b.img ? `<img src="${BASE}${b.img}" alt="">` : ''}<p>${b.text}</p>${b.ev?.length ? `<div class="bev">${b.ev.map((id) => `<a href="#" data-ev="${id}" class="${S.found[id] ? 'found' : 'missed'}">${esc(DB.evidence[id]?.title || id)}${S.found[id] ? '' : ' (missed)'}</a>`).join('')}</div>` : ''}</div></div>`).join('')}</div>
    <h2>Afterwards</h2><div class="epilogue">${R.epilogue.map((x) => `<div class="epi">${x.who && DB.people[x.who] ? portraitHTML(DB.people[x.who], BASE, 'sm') : ''}<div><b>${esc(x.name)}</b><p>${x.text}</p></div></div>`).join('')}</div>
    <div class="card">${R.squad.map((l) => squadLine(l.from, l.text)).join('')}</div>
    <div class="row"><a class="btn" href="./">Back to the case library</a><button class="btn ghost" id="rv-ev">Browse evidence</button></div>
  </section>`;
  $$('[data-ev]', m).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); if (DB.evidence[a.dataset.ev]) { S.found[a.dataset.ev] = S.found[a.dataset.ev] || S.t; openEvidence(a.dataset.ev); } }));
  $('#rv-ev').addEventListener('click', () => go('evidence'));
}

// ---------------------------------------------------------------- settings, cold open
function applySettings() {
  const a = $('#app'); if (!a) return; a.className = `text-${S.settings.text}`;
  ambient(S.settings.sound);
}
function settingsModal() {
  const s = S.settings;
  const box = modal(`<h2>Settings</h2>
  <label class="set"><input type="checkbox" id="s-h" ${s.hints ? 'checked' : ''}> Hints from Calloway (cost score)</label>
  <label class="set"><input type="checkbox" id="s-c" ${s.cursor ? 'checked' : ''}> Pointer changes over clickable scene details (turn off for a harder game)</label>
  <label class="set"><input type="checkbox" id="s-s" ${s.sound ? 'checked' : ''}> Ambient sound</label>
  <label class="set">Text size <select id="s-t">${[[1, 'Normal'], [2, 'Large'], [3, 'Larger']].map(([v, l]) => `<option value="${v}" ${s.text == v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
  <h3>Save</h3><p class="muted small">Progress saves automatically in this browser.</p>
  <div class="row"><button class="btn small" id="s-ex">Export save</button><label class="btn small ghost">Import save<input type="file" id="s-im" accept=".json" hidden></label><button class="btn small danger" id="s-reset">Reset case</button></div>`);
  $('#s-h').addEventListener('change', (e) => { s.hints = e.target.checked; save(); if (current === 'office') rerender(); });
  $('#s-c').addEventListener('change', (e) => { s.cursor = e.target.checked; save(); });
  $('#s-s').addEventListener('change', (e) => { s.sound = e.target.checked; save(); applySettings(); });
  $('#s-t').addEventListener('change', (e) => { s.text = +e.target.value; save(); applySettings(); });
  $('#s-ex').addEventListener('click', () => { const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })), download: `casefiles-${SLUG}-save.json` }); a.click(); });
  $('#s-im').addEventListener('change', async (e) => { try { const d = JSON.parse(await e.target.files[0].text()); if (d.slug !== SLUG || d.v !== SAVE_VERSION) throw 0; S = d; save(); location.reload(); } catch { alert('That save file doesn\'t belong to this case.'); } });
  $('#s-reset').addEventListener('click', () => { if (confirm('Erase all progress on this case? This cannot be undone.')) { localStorage.removeItem(saveKey()); location.reload(); } });
}

let audioCtx = null, ambNode = null;
function ambient(on) {
  if (!on) { if (ambNode) { ambNode.stop(); ambNode = null; } return; }
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (ambNode) return;
    const len = audioCtx.sampleRate * 4; const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate); const d = buf.getChannelData(0);
    let last = 0; for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }
    const src = audioCtx.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = audioCtx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520;
    const g = audioCtx.createGain(); g.gain.value = 0.18;
    const lfo = audioCtx.createOscillator(); lfo.frequency.value = 0.07; const lg = audioCtx.createGain(); lg.gain.value = 0.09; lfo.connect(lg); lg.connect(g.gain); lfo.start();
    src.connect(f); f.connect(g); g.connect(audioCtx.destination); src.start(); ambNode = { stop: () => { src.stop(); lfo.stop(); } };
  } catch (e) { console.warn(e); }
}

function coldOpen(replay) {
  const slides = CASE.coldOpen; let i = 0;
  const wrap = h('div', { class: 'coldopen' });
  const show = () => {
    const s = slides[i];
    wrap.innerHTML = `<div class="co-img" style="background-image:url('${BASE}${s.image}')"></div><div class="co-text">${s.who ? squadLine(s.who, s.text) : `<p>${s.text}</p>`}<div class="row"><button class="btn" id="co-next">${i < slides.length - 1 ? 'Continue' : 'Take the case'}</button>${i < slides.length - 1 ? '<button class="btn ghost" id="co-skip">Skip</button>' : ''}</div></div>`;
    $('#co-next', wrap).addEventListener('click', () => { i++; if (i >= slides.length) end(); else show(); });
    $('#co-skip', wrap)?.addEventListener('click', end);
  };
  const end = () => { wrap.remove(); if (!replay) { S.introSeen = true; grant(CASE.startGrants, true); for (const c of CASE.startChat) pushChat(c); S.here = CASE.startPlace; save(); go('place', CASE.startPlace); } };
  document.body.append(wrap); show();
}

// ---------------------------------------------------------------- boot
async function boot() {
  if (!SLUG) { location.href = './'; return; }
  try { CASE = await fetchJSON(BASE + 'case.json'); }
  catch { document.body.innerHTML = '<p style="padding:2rem;color:#ccc">Case not found.</p>'; return; }
  document.title = `${CASE.title} — Casefiles`;
  merge(CASE.act1);
  S = load() || freshState();
  try { await loadActs(); } catch (e) { console.error('act load failed', e); }
  shell(); updateBadges();
  if (!S.introSeen) { go('depot'); coldOpen(false); }
  else { processTimed(); go(S.final.done ? 'depot' : (S.here === 'DEPOT' ? 'depot' : 'place'), S.here); if (S.final.done) showReveal(); }
  if (params.has('debug')) window.__cf = { S: () => S, DB, grant, advance, has, go };
}
boot();
