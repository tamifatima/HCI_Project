// Shared build helpers: bundle the app with esbuild, compile Tailwind CSS,
// copy static assets and generate the service worker precache list.
import * as esbuild from 'esbuild';
import { compile } from 'tailwindcss';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const outdir = path.join(root, 'dist');

function walk(dir, exts) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p, exts));
    else if (exts.some((e) => p.endsWith(e))) out.push(p);
  }
  return out;
}

/** Collect every class-like token from the source so Tailwind can generate utilities. */
function collectCandidates() {
  const files = [...walk(path.join(root, 'src'), ['.ts', '.tsx']), path.join(root, 'index.html')];
  const set = new Set();
  for (const f of files) {
    const text = fs.readFileSync(f, 'utf8');
    for (const tok of text.split(/[\s"'`{}();,<>]+/)) {
      if (tok && tok.length < 120 && /^[!\-a-z0-9[@]/i.test(tok)) set.add(tok);
    }
  }
  return [...set];
}

export async function buildCss() {
  const twBase = path.dirname(fs.realpathSync(path.join(root, 'node_modules/tailwindcss/package.json')));
  const entry = path.join(root, 'src/styles/index.css');
  const compiler = await compile(fs.readFileSync(entry, 'utf8'), {
    base: path.dirname(entry),
    loadStylesheet: async (id, base) => {
      let file;
      if (id === 'tailwindcss') file = path.join(twBase, 'index.css');
      else if (id.startsWith('tailwindcss/')) file = path.join(twBase, id.slice('tailwindcss/'.length));
      else file = path.resolve(base, id);
      return { path: file, base: path.dirname(file), content: fs.readFileSync(file, 'utf8') };
    },
  });
  const css = compiler.build(collectCandidates());
  const min = await esbuild.transform(css, { loader: 'css', minify: true });
  fs.mkdirSync(path.join(outdir, 'assets'), { recursive: true });
  fs.writeFileSync(path.join(outdir, 'assets/app.css'), min.code);
}

export function jsOptions(extra = {}) {
  return {
    entryPoints: [path.join(root, 'src/main.tsx')],
    bundle: true,
    outfile: path.join(outdir, 'assets/app.js'),
    format: 'esm',
    target: ['es2020'],
    jsx: 'automatic',
    sourcemap: true,
    logLevel: 'warning',
    define: {
      // Optional server-side diagnosis endpoint (never an API key). Empty = not configured.
      'import.meta.env.DIAGNOSIS_ENDPOINT': JSON.stringify(process.env.FASALDOC_DIAGNOSIS_ENDPOINT || ''),
    },
    ...extra,
  };
}

export function copyPublic() {
  fs.cpSync(path.join(root, 'public'), outdir, { recursive: true });
}

/** Write index.html and sw.js with a build id so caches are versioned. */
export function writeShell() {
  const hash = crypto.createHash('sha1');
  for (const f of ['assets/app.js', 'assets/app.css']) hash.update(fs.readFileSync(path.join(outdir, f)));
  const buildId = hash.digest('hex').slice(0, 10);
  const html = fs
    .readFileSync(path.join(root, 'index.html'), 'utf8')
    .replaceAll('__BUILD_ID__', buildId);
  fs.writeFileSync(path.join(outdir, 'index.html'), html);

  const precache = ['./', './index.html', `./assets/app.js?v=${buildId}`, `./assets/app.css?v=${buildId}`];
  for (const dir of ['images', 'icons', 'manifest']) {
    const abs = path.join(outdir, dir);
    if (!fs.existsSync(abs)) continue;
    for (const f of walk(abs, ['.svg', '.png', '.webmanifest', '.json'])) precache.push('./' + path.relative(outdir, f));
  }
  const sw = fs
    .readFileSync(path.join(root, 'src/sw/sw.js'), 'utf8')
    .replace('__BUILD_ID__', buildId)
    .replace("'__PRECACHE__'", JSON.stringify(precache, null, 2));
  fs.writeFileSync(path.join(outdir, 'sw.js'), sw);
  return buildId;
}
