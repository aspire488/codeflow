// Rewrites the service worker's PRECACHE list from what index.html actually loads,
// so a new script or stylesheet can't be missing offline. Run after adding files.
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const refs = [...html.matchAll(/(?:src|href)="([^"#:]+\.(?:js|css|json|png|woff2))"/g)].map((m) => `/${m[1].replace(/^\//, '')}`);
const fonts = fs.readdirSync(path.join(root, 'assets', 'fonts')).map((f) => `/assets/fonts/${f}`);
const icons = fs.readdirSync(path.join(root, 'icons')).map((f) => `/icons/${f}`);
const list = [...new Set(['/', '/index.html', ...refs, ...fonts, ...icons])];

const file = path.join(root, 'service-worker.js');
const worker = fs.readFileSync(file, 'utf8');
const next = worker.replace(/const PRECACHE = \[[\s\S]*?\];/, `const PRECACHE = [\n${list.map((item) => `  '${item}'`).join(',\n')}\n];`);
fs.writeFileSync(file, next);
console.log(`PRECACHE holds ${list.length} files`);
