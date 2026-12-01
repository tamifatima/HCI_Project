// Production build: node scripts/build.mjs
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import { buildCss, copyPublic, jsOptions, outdir, writeShell } from './build-lib.mjs';

const started = Date.now();
fs.rmSync(outdir, { recursive: true, force: true });
fs.mkdirSync(outdir, { recursive: true });
copyPublic();
const result = await esbuild.build(jsOptions({ minify: true, metafile: true }));
await buildCss();
const id = writeShell();

const jsBytes = fs.statSync(`${outdir}/assets/app.js`).size;
const cssBytes = fs.statSync(`${outdir}/assets/app.css`).size;
console.log(`FasalDoc build ${id} complete in ${Date.now() - started} ms`);
console.log(`  app.js  ${(jsBytes / 1024).toFixed(1)} KB`);
console.log(`  app.css ${(cssBytes / 1024).toFixed(1)} KB`);
if (result.warnings.length) console.log(`  ${result.warnings.length} warning(s)`);
