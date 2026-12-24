import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outFile = path.join(root, 'dist', 'Registon_Byudjet_Pro_Portable.html');

const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8')
  .replace(/url\(['"]fonts\/Montserrat-Regular\.ttf['"]\)/g, `url('data:font/ttf;base64,${fs.readFileSync(path.join(root, 'fonts/Montserrat-Regular.ttf')).toString('base64')}')`)
  .replace(/url\(['"]fonts\/Montserrat-SemiBold\.ttf['"]\)/g, `url('data:font/ttf;base64,${fs.readFileSync(path.join(root, 'fonts/Montserrat-SemiBold.ttf')).toString('base64')}')`)
  .replace(/url\(['"]fonts\/Montserrat-ExtraBold\.ttf['"]\)/g, `url('data:font/ttf;base64,${fs.readFileSync(path.join(root, 'fonts/Montserrat-ExtraBold.ttf')).toString('base64')}')`);

const logoB64 = fs.readFileSync(path.join(root, 'assets/logo.png')).toString('base64');
const scripts = [
  'vendor/exceljs.min.js',
  'vendor/jspdf.umd.min.js',
  'js/engine.js',
  'js/security.js',
  'js/auth.js',
  'js/ai.js',
  'js/excel.js',
  'js/pdf.js',
  'js/telegram.js',
  'js/app.js'
].map((f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/<\/script/gi, '<\\/script'));

const inlineApp = scripts.join('\n;\n').replace(/src="assets\/logo\.png"/g, `src="data:image/png;base64,${logoB64}"`);

const html = `<!doctype html>
<html lang="uz">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, maximum-scale=1">
  <meta name="theme-color" content="#E84E10">
  <title>Registon Byudjet Pro — Mustaqil Fayl</title>
  <style>${css}</style>
</head>
<body>
  <div id="privacy-curtain" class="privacy-curtain" hidden><div>Registon Byudjet — Maxfiylik rejimi</div></div>
  <div id="pin-root"></div>
  <div id="app" class="app-shell"></div>
  <div id="toast" class="toast" role="status" aria-live="polite"></div>
  <script>${inlineApp}</script>
</body>
</html>`;

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, html, 'utf8');
console.log('✅ Bitta faylli koʻchma ilova tayyorlandi:', outFile, '(' + Math.round(html.length / 1024) + ' KB)');
