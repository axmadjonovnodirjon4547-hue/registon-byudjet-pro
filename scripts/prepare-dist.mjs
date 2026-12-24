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

console.log('✅ Production dist/ tayyorlandi:', dist);
