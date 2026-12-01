// Tiny static file server for previewing the production build.
// Usage: node scripts/serve.mjs [dir=dist] [port=4173]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve(process.argv[2] || 'dist');
const port = Number(process.argv[3] || process.env.PORT || 4173);
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.map': 'application/json', '.jpg': 'image/jpeg', '.woff2': 'font/woff2',
};

export function createServer(root = dir) {
  return http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    let file = path.join(root, decodeURIComponent(url.pathname));
    if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) file = path.join(root, 'index.html');
    res.writeHead(200, {
      'Content-Type': types[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': path.basename(file) === 'sw.js' ? 'no-cache' : 'public, max-age=0',
    });
    fs.createReadStream(file).pipe(res);
  });
}

if (process.argv[1] && process.argv[1].endsWith('serve.mjs')) {
  createServer().listen(port, () => console.log(`FasalDoc preview: http://localhost:${port}`));
}
