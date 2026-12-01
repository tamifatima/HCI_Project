// Development server with rebuild on change: node scripts/dev.mjs
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { buildCss, copyPublic, jsOptions, outdir, root, writeShell } from './build-lib.mjs';
import { createServer } from './serve.mjs';

fs.mkdirSync(outdir, { recursive: true });
copyPublic();

const rebuildShell = {
  name: 'fasaldoc-shell',
  setup(build) {
    build.onEnd(async (r) => {
      if (r.errors.length) return;
      try {
        await buildCss();
        writeShell();
        console.log(`[dev] rebuilt ${new Date().toLocaleTimeString()}`);
      } catch (e) {
        console.error('[dev] CSS build failed', e.message);
      }
    });
  },
};

const ctx = await esbuild.context(jsOptions({ plugins: [rebuildShell] }));
await ctx.watch();
fs.watch(path.join(root, 'src/styles'), () => ctx.rebuild().catch(() => {}));
const port = Number(process.env.PORT || 5173);
createServer(outdir).listen(port, () => console.log(`FasalDoc dev server: http://localhost:${port}`));
