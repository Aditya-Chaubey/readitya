#!/usr/bin/env node
/*
 * lrn image toolkit: find, review, download and credit Wikimedia Commons images
 * for an lrn story. See lrn/GUIDE.md §6.
 *
 * Work in a scratch folder (default: .lrn-work/<slug>/, gitignored). Steps:
 *
 *   1. search   node scripts/lrn-images.mjs search <slug> queries.json
 *               queries.json = [["key","search words"], ...]
 *               → .lrn-work/<slug>/results.json   (appends; re-run with new queries)
 *   2. sheet    node scripts/lrn-images.mjs sheet <slug>
 *               → .lrn-work/<slug>/sheet0.jpg, sheet1.jpg … numbered contact sheets
 *                 (open them with the Read tool and look; pick by number)
 *   3. pick     write .lrn-work/<slug>/pick.json = {"localname": 12, "other": 31}
 *               (numbers from the sheets; or the exact Commons file title as a string)
 *   4. download node scripts/lrn-images.mjs download <slug> [--wide name1,name2]
 *               → public/lrn/<slug>/img/<localname>.jpg (1100 px, or 1800 px for --wide)
 *                 and prints real sizes; small originals stay small, so check them.
 *   5. credits  node scripts/lrn-images.mjs credits <slug>
 *               → fixes width/height of every <img src="img/…"> in index.html to the
 *                 real file, fills <p id="credits"></p> with linked Commons titles for the
 *                 images the page actually uses, and lists unused files in img/.
 *
 * Commons rate-limits quick API calls: the script sleeps between requests and falls back
 * to thumbnail URLs after HTTP 429. Use a descriptive User-Agent; never put personal data in it.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const UA = { 'User-Agent': 'lrn-reading-notes/1.0 (personal learning site)' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const [, , cmd, slug, ...rest] = process.argv;
if (!cmd || !slug) { console.log('usage: node scripts/lrn-images.mjs <search|sheet|download|credits> <slug> [...]'); process.exit(1); }
const WORK = path.resolve('.lrn-work', slug);
const IMG = path.resolve('public/lrn', slug, 'img');
const HTML = path.resolve('public/lrn', slug, 'index.html');
fs.mkdirSync(WORK, { recursive: true });
const RES = path.join(WORK, 'results.json'), IDS = path.join(WORK, 'ids.json'), META = path.join(WORK, 'meta.json');
const readJ = (f, d) => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : d;

async function search() {
  const qs = readJ(path.resolve(rest[0] || ''), null); if (!qs) throw new Error('give a queries.json file');
  const out = readJ(RES, {});
  for (const [key, q] of qs) {
    const u = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=400&gsrsearch=' + encodeURIComponent(q);
    try {
      const t = await (await fetch(u, { headers: UA })).text();
      if (!t.startsWith('{')) { console.log(key, 'rate-limited, waiting'); await sleep(15000); continue; }
      const j = JSON.parse(t);
      out[key] = Object.values(j.query?.pages || {}).filter(p => p.imageinfo && /jpeg|png|tiff/.test(p.imageinfo[0].mime)).map(p => ({ t: p.title.replace('File:', ''), w: p.imageinfo[0].width, h: p.imageinfo[0].height, th: p.imageinfo[0].thumburl }));
      console.log(key.padEnd(16), out[key].length, 'results');
    } catch (e) { console.log(key, 'error', e.message); }
    await sleep(4000);
  }
  fs.writeFileSync(RES, JSON.stringify(out));
}

async function sheet() {
  const res = readJ(RES, {}); const list = []; const ids = {}; let n = 0;
  for (const [k, v] of Object.entries(res)) for (const p of v) { n++; ids[n] = p.t; list.push({ n, k, th: p.th, w: p.w }); }
  fs.writeFileSync(IDS, JSON.stringify(ids));
  const TH = path.join(WORK, 'thumbs'); fs.mkdirSync(TH, { recursive: true });
  for (const it of list) {
    const f = path.join(TH, it.n + '.jpg'); if (fs.existsSync(f)) continue;
    try { const r = await fetch(it.th, { headers: UA }); if (!r.ok) { console.log('thumb failed', it.n, r.status); await sleep(3000); continue; } await sharp(Buffer.from(await r.arrayBuffer())).resize(200, 150, { fit: 'contain', background: '#ddd' }).jpeg().toFile(f); } catch (e) { console.log('thumb error', it.n, e.message); }
    await sleep(250);
  }
  const C = 8, R = 6, W = 200, H = 170;
  for (let s = 0; s * C * R < list.length; s++) {
    const items = list.slice(s * C * R, (s + 1) * C * R), comp = [];
    items.forEach((it, i) => { const x = (i % C) * W, y = Math.floor(i / C) * H, f = path.join(TH, it.n + '.jpg'); if (fs.existsSync(f)) comp.push({ input: f, left: x, top: y }); comp.push({ input: Buffer.from(`<svg width="${W}" height="20"><rect width="${W}" height="20" fill="#000"/><text x="3" y="15" font-size="13" font-family="Arial" fill="#ff0">${it.n} ${it.k} ${it.w}px</text></svg>`), left: x, top: y + 150 }); });
    await sharp({ create: { width: C * W, height: R * H, channels: 3, background: '#fff' } }).composite(comp).jpeg({ quality: 80 }).toFile(path.join(WORK, `sheet${s}.jpg`));
    console.log('wrote', path.join(WORK, `sheet${s}.jpg`));
  }
}

async function download() {
  const ids = readJ(IDS, {}), pick = readJ(path.join(WORK, 'pick.json'), null); if (!pick) throw new Error('write ' + path.join(WORK, 'pick.json') + ' first');
  const wideArg = rest.indexOf('--wide'), wide = new Set(wideArg >= 0 ? (rest[wideArg + 1] || '').split(',') : []);
  const th = {}; for (const v of Object.values(readJ(RES, {}))) for (const p of v) th[p.t] = p.th;
  const meta = readJ(META, {}); fs.mkdirSync(IMG, { recursive: true });
  for (const [k, ref] of Object.entries(pick)) {
    const title = typeof ref === 'number' ? ids[ref] : ref; if (!title) { console.log(k, 'unknown pick', ref); continue; }
    const f = path.join(IMG, k + '.jpg'); const W = wide.has(k) ? 1800 : 1100;
    if (fs.existsSync(f)) { console.log(k, 'exists, skipped (delete it to re-download)'); meta[k] = { ...(meta[k] || {}), t: title }; continue; }
    const urls = ['https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(title.replace(/ /g, '_')) + '?width=' + W];
    if (th[title]) urls.push(th[title].replace(/\/\d+px-/, '/1280px-'), th[title].replace(/\/\d+px-/, '/960px-'));
    let ok = false;
    for (const u of urls) { try { const r = await fetch(u, { headers: UA }); const ct = r.headers.get('content-type') || ''; if (r.ok && ct.startsWith('image')) { await sharp(Buffer.from(await r.arrayBuffer())).flatten({ background: '#fff' }).resize({ width: W, withoutEnlargement: true }).jpeg({ quality: 78, mozjpeg: true }).toFile(f); ok = true; break; } } catch (e) { } await sleep(2500); }
    meta[k] = { ...(meta[k] || {}), t: title };
    console.log(k.padEnd(14), ok ? 'ok' : 'FAILED');
  }
  // licence + description, for captions and the credits line
  const keys = Object.keys(meta);
  for (let i = 0; i < keys.length; i += 12) {
    const ch = keys.slice(i, i + 12);
    try {
      const u = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=extmetadata&titles=' + encodeURIComponent(ch.map(k => 'File:' + meta[k].t).join('|'));
      const j = await (await fetch(u, { headers: UA })).json();
      for (const p of Object.values(j.query?.pages || {})) { const k = ch.find(k => 'File:' + meta[k].t === p.title || ('File:' + meta[k].t).replace(/_/g, ' ') === p.title); if (!k) continue; const e = p.imageinfo?.[0]?.extmetadata || {}; const s = x => (e[x]?.value || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 220); Object.assign(meta[k], { licence: s('LicenseShortName'), artist: s('Artist'), date: s('DateTimeOriginal'), desc: s('ImageDescription') }); }
    } catch (e) { console.log('metadata error', e.message); }
    await sleep(1500);
  }
  fs.writeFileSync(META, JSON.stringify(meta, null, 1));
  for (const f of fs.readdirSync(IMG)) { const m = await sharp(path.join(IMG, f)).metadata(); const k = f.replace(/\.\w+$/, ''); console.log(f.padEnd(22), `${m.width}x${m.height}`.padEnd(11), (meta[k]?.licence || '').padEnd(14), (meta[k]?.desc || '').slice(0, 90)); }
}

async function credits() {
  if (!fs.existsSync(HTML)) throw new Error('no ' + HTML);
  let h = fs.readFileSync(HTML, 'utf8'); const meta = readJ(META, {});
  for (const f of fs.existsSync(IMG) ? fs.readdirSync(IMG) : []) {
    const m = await sharp(path.join(IMG, f)).metadata(); const esc = f.replace(/[.]/g, '\\.');
    h = h.replace(new RegExp(`(<img[^>]*?src="img/${esc}"[^>]*?)width="\\d+"([^>]*?)height="\\d+"`, 'g'), `$1width="${m.width}"$2height="${m.height}"`);
  }
  const used = [...new Set([...h.matchAll(/img\/([a-z0-9_-]+)\.(?:jpe?g|png|webp)/gi)].map(x => x[1]))];
  const links = used.filter(k => meta[k]).map(k => `<a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(meta[k].t.replace(/ /g, '_')).replace(/%2C/g, ',')}">${meta[k].t.replace(/\.(jpe?g|png|tiff?)$/i, '').replace(/&/g, '&amp;')}</a>`);
  const other = used.filter(k => !meta[k]);
  const line = `<p id="credits">All images from Wikimedia Commons unless noted (public domain or Creative Commons; see each file page for author and licence): ${links.join(' · ')}.${other.length ? ' Other images: ' + other.join(', ') + ' (credit these by hand).' : ''}</p>`;
  if (/<p id="credits">[\s\S]*?<\/p>/.test(h)) h = h.replace(/<p id="credits">[\s\S]*?<\/p>/, line); else console.log('no <p id="credits"> in the page; add one to the sources section');
  fs.writeFileSync(HTML, h);
  const files = fs.existsSync(IMG) ? fs.readdirSync(IMG).map(f => f.replace(/\.\w+$/, '')) : [];
  console.log('used', used.length, '| credited from Commons', links.length, other.length ? '| needs manual credit: ' + other.join(', ') : '');
  const unused = files.filter(f => !used.includes(f)); if (unused.length) console.log('unused files in img/ (delete them):', unused.join(', '));
}

const run = { search, sheet, download, credits }[cmd];
if (!run) { console.log('unknown command', cmd); process.exit(1); }
run().catch(e => { console.error(e.message); process.exit(1); });
