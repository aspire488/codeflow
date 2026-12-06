// Fails on the visual habits that make an interface read as generated. These catch
// the mechanical tells only; judging the rendered screens is still a human review.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');
const domainCss = ['css/home.css', 'css/learn.css', 'css/studio.css', 'css/dsa.css'];
const allCss = ['styles.css', ...domainCss];
const uiFiles = ['index.html', ...['src/ui', 'src/engines'].flatMap((dir) => fs.readdirSync(path.join(root, dir)).map((f) => `${dir}/${f}`))];

function offenders(files, pattern, prepare = (text) => text) {
  return files.flatMap((file) => prepare(read(file)).split('\n')
    .filter((line) => pattern.test(line))
    .map((line) => `${file}: ${line.trim().slice(0, 90)}`));
}

test('design: no gradients, glass or glow', () => {
  assert.deepEqual(offenders(allCss, /gradient\(|backdrop-filter|text-shadow|filter:\s*blur/, stripComments), []);
});

test('design: no all-caps labels or tracked-out text', () => {
  assert.deepEqual(offenders(allCss, /text-transform:\s*uppercase|letter-spacing:\s*0\.[0-9]*[1-9]/, stripComments), []);
  assert.deepEqual(offenders(uiFiles, /eyebrow[^<]*>[A-Z]{3,}[A-Z ]*</), []);
});

test('design: domain styles use tokens, never their own colours or fonts', () => {
  assert.deepEqual(offenders(domainCss, /#[0-9a-fA-F]{3,8}\b|rgba?\(|font-family:\s*["'a-zA-Z]+(?<!var)\s*[,;]/, stripComments), []);
});

test('design: one primary colour meaning, no pill-shaped everything or bouncing', () => {
  assert.deepEqual(offenders(domainCss, /--r-pill|border-radius:\s*(999|50%)|animation:[^;]*infinite/, stripComments), []);
});

test('design: no emoji or arrow-suffixed labels in the interface', () => {
  assert.deepEqual(offenders(uiFiles, /[\u{1F300}-\u{1FAFF}\u{2728}\u{2705}\u{274C}]|(?:&rarr;|→)\s*<\/(?:a|button)>/u), []);
});
