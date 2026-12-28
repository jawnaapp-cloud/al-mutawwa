#!/usr/bin/env node
// Copies the web app (../web) into www/ for the phone app and puts the native bridge script on every page.
//   node scripts/build-www.mjs          (run inside android/ or ios/)
import { createHash } from 'node:crypto';
import { cp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WEB = resolve(APP, '../web'), OUT = join(APP, 'www'), EXTRA = join(APP, 'native/www-extra');
const TAG = '<script src="/fawz-native.js"></script>';

// The app runs from its own files, so it needs no service worker, and the speech model for browsers is too big to pack.
const LEAVE_OUT = new Set(['islam/sw.js', 'islam/tasmee/tilawa']);

function inject(html) {
  if (html.includes(TAG)) return html;
  const m = /<meta\s+charset=[^>]*>/i.exec(html) || /<head[^>]*>/i.exec(html);
  return m ? html.slice(0, m.index + m[0].length) + '\n  ' + TAG + html.slice(m.index + m[0].length) : TAG + '\n' + html;
}
async function walk(dir) {
  const out = [];
  for (const e of (await readdir(dir, { withFileTypes: true })).sort((a, b) => a.name < b.name ? -1 : 1)) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(p)); else out.push(p);
  }
  return out;
}

await rm(OUT, { recursive: true, force: true });
await cp(WEB, OUT, { recursive: true, filter: src => !LEAVE_OUT.has(relative(WEB, src).split(sep).join('/')) });
const hash = createHash('sha256'); let bytes = 0;
const files = await walk(OUT);
for (const file of files) {
  if (file.endsWith('.html')) await writeFile(file, inject(await readFile(file, 'utf8')));
  hash.update(relative(OUT, file)).update(await readFile(file)); bytes += (await stat(file)).size;
}
// version 1: no live updates. remotePrefixes empty: no path of the app is sent to a server.
const bundle = { version: '1', remote: '', files: files.length, bytes, contentHash: hash.digest('hex').slice(0, 16), onDemand: 'native', remotePrefixes: [] };
for (const name of await readdir(EXTRA)) {
  const text = (await readFile(join(EXTRA, name), 'utf8')).replaceAll('__FAWZ_BUNDLE_JSON__', JSON.stringify(bundle));
  await writeFile(join(OUT, name), name.endsWith('.html') ? inject(text) : text);
}
await writeFile(join(OUT, 'fawz-bundle.json'), JSON.stringify(bundle, null, 2) + '\n');
await writeFile(join(OUT, 'offline-packs.json'), JSON.stringify({ version: bundle.version, remote: '', packs: [] }) + '\n');
console.log(`www ready: ${files.length} files, ${(bytes / 1048576).toFixed(1)} MB -> ${OUT}`);
