#!/usr/bin/env node
// casefiles-build: turns a private case source (casefiles/_private/<slug>/source/build.mjs) into
// public files in public/casefiles/cases/<slug>/: case.json (Act 1 + hashed gates) and encrypted
// later-act bundles. Usage: node scripts/casefiles-build.mjs <slug>
// The private source module must export default { meta, act1, checkpoint1, bundles: { '2': {...}, '3': {...}, R: {...} },
//   gates: { C1: [answers], C2: [...], FINAL: [...] }, cites: { C1: [[...]], C2: [[...]] }, devicePins: { D1: '0000' } }
import { webcrypto as wc } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const subtle = wc.subtle;
const enc = new TextEncoder();
const b64 = (u8) => Buffer.from(u8).toString('base64');
const rnd = (n) => wc.getRandomValues(new Uint8Array(n));
const sha256hex = async (s) => Buffer.from(await subtle.digest('SHA-256', enc.encode(s))).toString('hex');
const ITER = 60000;

async function kek(secret, salt) {
  const base = await subtle.importKey('raw', enc.encode(secret), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
}
async function aesEnc(key, bytes) { const iv = rnd(12); const ct = await subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes); return { iv: b64(iv), data: b64(new Uint8Array(ct)) }; }

async function makeGate(answers, rawKey) {
  const salt = b64(rnd(12));
  const variants = [];
  for (const a of answers) {
    const s = rnd(16); const k = await kek(a, s); const w = await aesEnc(k, rawKey);
    variants.push({ h: await sha256hex(salt + '|' + a), s: b64(s), iv: w.iv, wk: w.data });
  }
  variants.sort((x, y) => x.h.localeCompare(y.h)); // order leaks nothing
  return { salt, variants };
}
async function encBundle(obj, rawKey) {
  const key = await subtle.importKey('raw', rawKey, 'AES-GCM', false, ['encrypt']);
  return aesEnc(key, enc.encode(JSON.stringify(obj)));
}
const veil = (s, k) => { const b = Buffer.from(s, 'utf8'); for (let i = 0; i < b.length; i++) b[i] ^= k.charCodeAt(i % k.length); return b.toString('base64'); };

async function main() {
  const slug = process.argv[2];
  if (!slug) { console.error('usage: node scripts/casefiles-build.mjs <slug>'); process.exit(1); }
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
  const src = path.join(root, 'casefiles', '_private', slug, 'source', 'build.mjs');
  const out = path.join(root, 'public', 'casefiles', 'cases', slug);
  const C = (await import(pathToFileURL(src).href)).default;
  fs.mkdirSync(out, { recursive: true });

  const keys = { '2': rnd(32), '3': rnd(32), R: rnd(32) };
  const keyB64 = Object.fromEntries(Object.entries(keys).map(([k, v]) => [k, b64(v)]));

  // devices: hash PINs
  for (const bundle of Object.values(C.bundles)) for (const d of bundle.devices || []) {
    if (C.devicePins[d.id]) d.pinHash = await sha256hex(d.pinSalt + C.devicePins[d.id]);
  }

  // Act 1 hints: veil
  const act1 = structuredClone(C.act1);
  for (const hnt of act1.hints || []) if (hnt.enc) hnt.tiers = (act1.hintPlain[hnt.id] || []).map((t) => veil(t, 'corrigan'));
  delete act1.hintPlain;

  const cp1 = { ...C.checkpoint1, gate: await makeGate(C.gates.C1.map((a) => 'C1|' + a), keys['2']) };
  const cp2 = { ...C.checkpoint2, gate: await makeGate(C.gates.C2.map((a) => 'C2|' + a), keys['3']) };
  const finalGate = await makeGate(C.gates.FINAL.map((a) => 'FINAL|' + a), keys.R);

  const b2 = { ...C.bundles['2'], checkpoints: [cp2], cites: { C1: C.cites.C1 } };
  const b3 = { ...C.bundles['3'], cites: { C2: C.cites.C2 } };
  const bR = C.bundles.R;

  const files = { '2': 'act2.json', '3': 'act3.json', R: 'reveal.json' };
  fs.writeFileSync(path.join(out, files['2']), JSON.stringify(await encBundle(b2, keys['2'])));
  fs.writeFileSync(path.join(out, files['3']), JSON.stringify(await encBundle(b3, keys['3'])));
  fs.writeFileSync(path.join(out, files.R), JSON.stringify(await encBundle(bR, keys.R)));

  const pub = {
    ...C.meta,
    act1,
    checkpoints: [cp1],
    final: { ...C.meta.final, gate: finalGate, fallback: veil(keyB64.R, 'thorne-noted') },
    bundles: files,
    builtAt: new Date().toISOString().slice(0, 10)
  };
  fs.writeFileSync(path.join(out, 'case.json'), JSON.stringify(pub));
  // private record of keys for testing (never public)
  fs.writeFileSync(path.join(root, 'casefiles', '_private', slug, 'build-keys.json'), JSON.stringify(keyB64, null, 1));
  const sz = (f) => (fs.statSync(path.join(out, f)).size / 1024).toFixed(0) + ' KB';
  console.log(`built ${slug}: case.json ${sz('case.json')}, act2 ${sz(files['2'])}, act3 ${sz(files['3'])}, reveal ${sz(files.R)}`);
}
main().catch((e) => { console.error(e); process.exit(1); });
