import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

const include = [
  'index.html',
  'styles.css',
  'manifest.webmanifest',
  'sw.js',
  'js',
  'assets',
  'fonts',
  'vendor'
];

for (const entry of include) {
  const src = path.join(root, entry);
  const dest = path.join(dist, entry);
  if (fs.existsSync(src)) {
    fs.cpSync(src, dest, { recursive: true });
  }
}

// Cloudflare Pages Advanced Mode (_worker.js): /api/* -> cloudflare-worker/worker.js
const workerSrc = path.join(root, 'cloudflare-worker', 'worker.js');
if (fs.existsSync(workerSrc)) {
  fs.copyFileSync(workerSrc, path.join(dist, '_worker_impl.js'));
  const pagesRouter = `import apiWorker from './_worker_impl.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      const stripped = new URL(request.url);
      stripped.pathname = url.pathname.slice(4) || '/';
      return apiWorker.fetch(new Request(stripped.toString(), request), env, ctx);
    }
    return env.ASSETS.fetch(request);
  }
};
`;
  fs.writeFileSync(path.join(dist, '_worker.js'), pagesRouter, 'utf8');
}

console.log('✅ Production dist/ tayyorlandi:', dist);
