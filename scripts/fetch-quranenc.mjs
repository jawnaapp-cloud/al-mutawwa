#!/usr/bin/env node
// Optional: downloads a Quran translation or tafsir from QuranEnc.com for your own copy of the app.
// QuranEnc allows reuse on conditions: no change, addition or deletion; name the publisher and QuranEnc.com as the source; name the version;
// keep the version information; tell them about any remark; keep up with new versions. Read them first: https://quranenc.com/en/home/about/terms
// These texts are NOT under this repository's MIT licence. Do not commit them here.
//   node scripts/fetch-quranenc.mjs --list [language]      node scripts/fetch-quranenc.mjs english_saheeh french_hameedullah
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..'), OUT = join(ROOT, 'web/quran/data/tx'), API = 'https://quranenc.com/api/v1/';
const RTL = new Set(['ar', 'fa', 'ur', 'ps', 'ckb', 'ku', 'ug', 'sd', 'dv', 'he', 'prs']);
const get = async path => { const r = await fetch(API + path); if (!r.ok) throw new Error(`HTTP ${r.status}: ${path}`); return r.json(); };
const args = process.argv.slice(2);
const list = (await get('translations/list')).translations;
if (!args.length || args[0] === '--list') {
  for (const t of list) if (!args[1] || t.language_iso_code === args[1]) console.log(`${t.key}\t${t.language_iso_code}\tv${t.version}\t${t.title}`);
  process.exit(0);
}
const indexFile = join(OUT, 'index.json');
const index = JSON.parse(await readFile(indexFile, 'utf8').catch(() => '{"format":"Each <id>/NNN.json is an array of strings, one per ayah.","sources":[]}'));
for (const key of args) {
  const t = list.find(x => x.key === key); if (!t) throw new Error('No such translation: ' + key + ' (see --list)');
  const id = key.replace(/_/g, '-'), all = [];
  await mkdir(join(OUT, id), { recursive: true });
  for (let s = 1; s <= 114; s++) {
    const rows = (await get(`translation/sura/${key}/${s}`)).result.sort((a, b) => a.aya - b.aya);
    const text = rows.map(r => r.translation + (r.footnotes ? '\n' + r.footnotes : ''));   // exactly as published, footnotes below
    all.push(text); await writeFile(join(OUT, id, String(s).padStart(3, '0') + '.json'), JSON.stringify(text));
  }
  const count = all.reduce((n, x) => n + x.length, 0); if (count !== 6236) throw new Error(`${key}: ${count} verses, expected 6236`);
  await writeFile(join(OUT, id, '000.json'), JSON.stringify(all));
  const lang = t.language_iso_code, credit = `${t.title}. ${t.description || ''} QuranEnc.com, version ${t.version}`.replace(/\s+/g, ' ');
  const entry = { id, name: t.title, author: t.title, lang, dir: RTL.has(lang) ? 'rtl' : 'ltr', type: /tafsir|tafseer|mokhtasar|moyassar|saadi/i.test(key) ? 'tafsir' : 'translation',
    size: JSON.stringify(all).length, licence: 'QuranEnc.com terms: https://quranenc.com/en/home/about/terms', attribution: credit, default: false, rev: String(t.version) };
  index.sources = index.sources.filter(x => x.id !== id).concat(entry);
  await writeFile(indexFile, JSON.stringify(index, null, 1) + '\n');
  console.log(`${id}: 6236 verses, version ${t.version}`);
}
const config = join(ROOT, 'web/islam/open-config.js'), text = await readFile(config, 'utf8');
await writeFile(config, text.replace(/translations: false/, 'translations: true'));
console.log('Done. Translations are on in the Quran page.');
