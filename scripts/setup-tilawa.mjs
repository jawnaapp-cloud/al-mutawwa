#!/usr/bin/env node
// Downloads Tilawa 3.0.0 (MIT, by yazinsai), the on-device listener of the recitation checker, and switches the checker on.
// Tilawa's own LICENSE and NOTICE.md are kept next to the files. About 60 MB. Needs npm and a network connection once.
//   node scripts/setup-tilawa.mjs
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'web/islam/tasmee/tilawa'), DIR = 'v3-0-0', DEST = join(OUT, DIR);
const SDK = '3.0.0', ORT = '1.30.0', MODELS = 'https://tilawa.dev/v6/';
const sha = data => createHash('sha256').update(data).digest('hex');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm', npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';

async function edit(file, from, to) {
  const text = await readFile(file, 'utf8');
  if (text.split(from).length !== 2) throw new Error(`Tilawa changed: ${file} does not hold "${from}" once`);
  await rm(file); await writeFile(file, text.replace(from, to));
}

const work = await mkdtemp(join(tmpdir(), 'tilawa-'));
try {
  await writeFile(join(work, 'package.json'), '{"private":true,"type":"module"}\n');
  console.log('Installing @tilawa/core ' + SDK);
  execFileSync(npm, ['install', '--no-audit', '--no-fund', '--ignore-scripts=false', `@tilawa/core@${SDK}`, `onnxruntime-web@${ORT}`, 'esbuild@0.28'], { cwd: work, stdio: 'inherit', shell: process.platform === 'win32' });
  const core = join(work, 'node_modules/@tilawa/core');
  // Two small changes, made here and not hidden: no usage counts are sent, and sound buffers are copied so the model can run in a worker.
  await edit(join(core, 'dist/telemetry.js'), 'if (option === false)', 'if (option !== "on")');
  await edit(join(core, 'dist/runtime/ort.js'), 'new ort.Tensor(t.type, t.data, t.dims)', 'new ort.Tensor(t.type, t.data.slice(), t.dims)');
  await writeFile(join(work, 'entry.js'), 'export { createTilawa, cacheStorage } from "@tilawa/core/web";\nexport { fetchModel, MODEL_REGISTRY, withBase, REFERENCE, SDK_VERSION } from "@tilawa/core";\nexport { env as ortEnv } from "onnxruntime-web/wasm";\n');
  await writeFile(join(work, 'ortalias.js'), 'export * from "onnxruntime-web/wasm";\n');
  execFileSync(npx, ['esbuild', 'entry.js', '--bundle', '--format=esm', '--minify', '--target=es2020', '--alias:onnxruntime-web/all=./ortalias.js', '--outfile=out/tilawa.mjs', '--loader:.json=json'], { cwd: work, stdio: 'inherit', shell: process.platform === 'win32' });

  await rm(OUT, { recursive: true, force: true });
  await mkdir(join(DEST, 'ort'), { recursive: true }); await mkdir(join(DEST, 'reference'), { recursive: true });
  await cp(join(work, 'out/tilawa.mjs'), join(DEST, 'tilawa.mjs'));
  for (const f of ['ort-wasm-simd-threaded.mjs', 'ort-wasm-simd-threaded.wasm']) await cp(join(work, 'node_modules/onnxruntime-web/dist', f), join(DEST, 'ort', f));
  await cp(join(core, 'assets/ref-v6-45.json'), join(DEST, 'reference/ref-v6-45.json'));
  await cp(join(core, 'LICENSE'), join(DEST, 'LICENSE')); await cp(join(core, 'NOTICE.md'), join(DEST, 'NOTICE.md'));

  const registry = JSON.parse(await readFile(join(core, 'dist/models-v6.json'), 'utf8')), lite = registry.tiers.find(t => t.tier === 'lite');
  const verifier = registry.verifier;
  for (const m of [lite, verifier]) {
    const path = m.base + (m.file || m.manifest?.file || 'model.onnx');
    console.log('Downloading ' + MODELS + path);
    const res = await fetch(MODELS + path); if (!res.ok) throw new Error(`HTTP ${res.status} for ${path}`);
    const data = Buffer.from(await res.arrayBuffer());
    if (data.length !== m.bytes || sha(data) !== m.sha256) throw new Error('Checksum does not match: ' + path);
    await mkdir(dirname(join(DEST, path)), { recursive: true }); await writeFile(join(DEST, path), data);
  }
  const ref = await readFile(join(DEST, 'reference/ref-v6-45.json')), files = {};
  for (const f of ['tilawa.mjs', 'ort/ort-wasm-simd-threaded.mjs', 'ort/ort-wasm-simd-threaded.wasm']) files[f] = sha(await readFile(join(DEST, f))).slice(0, 12);
  const pick = m => ({ id: m.id, version: m.version, bytes: m.bytes, sha256: m.sha256 });
  await writeFile(join(OUT, 'manifest.json'), JSON.stringify({ schema: 1, current: DIR, versions: { [DIR]: {
    dir: `/islam/tasmee/tilawa/${DIR}/`, sdk: SDK, ort: ORT, tiers: { lite: pick(lite) },
    reference: { version: 'ref-v6-45', bytes: ref.length, sha256: sha(ref) }, pron: ['short_vowel'], verifier: { ...pick(verifier), must: true }, files
  } } }, null, 1) + '\n');
  const config = join(ROOT, 'web/islam/open-config.js'), text = await readFile(config, 'utf8');
  if (!/tasmee: (true|false)/.test(text)) throw new Error('open-config.js has no tasmee line');
  await writeFile(config, text.replace(/tasmee: false/, 'tasmee: true'));
  console.log('Done. The recitation checker is on: /islam/tasmee/');
} finally { await rm(work, { recursive: true, force: true }); }
