// v1.3 regression tests for the shell, navigation, design rules and lesson helpers.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { readFileSync, existsSync } = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const html = read('index.html');
const cssFiles = ['styles.css', 'css/home.css', 'css/learn.css', 'css/studio.css', 'css/dsa.css'];

test('offline: the service worker precaches every script and stylesheet index.html loads', () => {
  const worker = read('service-worker.js');
  const refs = [...html.matchAll(/(?:src|href)="([^"#:]+\.(?:js|css))"/g)].map((m) => `/${m[1].replace(/^\//, '')}`);
  assert.ok(refs.includes('/src/ui/dsaLesson.js'), 'dsaLesson.js is loaded by the page');
  refs.forEach((ref) => assert.ok(worker.includes(`'${ref}'`), `${ref} missing from PRECACHE`));
  assert.match(worker, /CACHE_VERSION = 'codeflow-v13'/);
});

test('DSA arena is hidden: no nav item, route, screen or script until v1.4', () => {
  assert.ok(!/data-nav="arena"/.test(html));
  assert.ok(!/arena-screen/.test(html));
  assert.ok(!/dsaArenaRenderer/.test(html));
  assert.ok(!existsSync(path.join(root, 'src/ui/dsaArenaRenderer.js')));
  assert.ok(!/\barena\s*:/.test(read('src/core/router.js')));
  assert.ok(!/#arena|'arena'/.test(read('src/ui/dashboardRenderer.js')));
});

test('navigation uses the approved names, groups and no permanent Lessons item', () => {
  const labels = [...html.matchAll(/class="nav-item" data-nav="([a-z]+)">.*?<span>([^<]+)<\/span><\/button>/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(labels, [
    ['dashboard', 'Dashboard'], ['topics', 'Topics'], ['progress', 'Progress'],
    ['quiz', 'Quizzes'], ['predict', 'Predict the Output'], ['practice', 'Review Mistakes'], ['game', 'Challenge Path'],
    ['visualize', 'C Visualizer'], ['lab', 'DSA Visualizer'], ['logic', 'Code Structure'],
    ['chatbot', 'Study Assistant']
  ]);
  // The lesson route still exists for deep links and the dashboard's Continue action.
  assert.match(read('src/core/router.js'), /lesson:\s*\{ screen: 'lesson-screen'/);
});

test('accessibility: a skip link is the first focusable element and the topbar title is not a second h1', () => {
  const body = html.slice(html.indexOf('<body>'));
  const firstFocusable = body.match(/<(a|button|input|select|textarea)\b[^>]*>/)[0];
  assert.match(firstFocusable, /class="skip-link"/);
  assert.ok(!/<h1[^>]*id="page-title"/.test(html));
  assert.match(read('src/core/router.js'), /routedOnce/);
});

test('marigold is used only by the program-counter triangle', () => {
  cssFiles.forEach((file) => {
    const css = read(file).replace(/\/\*[\s\S]*?\*\//g, '');
    const rules = css.match(/[^{}]+\{[^{}]*\}/g) || [];
    rules.filter((rule) => /var\(--(code-)?marker\)/.test(rule)).forEach((rule) => {
      // .pc::before is drawn as the triangle by a shared rule in styles.css.
      const triangle = /clip-path:\s*polygon\(0 0, 100% 50%, 0 100%\)/.test(rule) || /border-left:[^;]*solid var\(--code-marker\)/.test(rule) || /\.pc::before\s*\{/.test(rule);
      assert.ok(triangle, `${file}: non-triangle marigold in ${rule.trim().slice(0, 90)}`);
    });
    assert.ok(!/--marker-(soft|text|deep)/.test(css), `${file} still uses a removed marker tint`);
  });
});

test('type: no heading or label heavier than 600, no italics in the interface', () => {
  cssFiles.forEach((file) => {
    const css = read(file);
    const heavy = [...css.matchAll(/font-weight:\s*(\d+)/g)].map((m) => Number(m[1])).filter((w) => w > 600);
    assert.deepEqual(heavy, [], `${file} has weights above 600`);
    assert.ok(!/font-style:\s*italic/.test(css), `${file} uses italic`);
  });
});

test('dark canvas is the desaturated ink #0f1220', () => {
  assert.match(read('styles.css'), /--bg: #0f1220;/);
  assert.match(html, /name="theme-color" content="#0f1220"/);
});

function loadRenderer(file, extra = {}) {
  const sandbox = { console, window: { location: { hash: '' }, history: {} }, document: { getElementById: () => null }, ...extra };
  vm.createContext(sandbox);
  vm.runInContext(read(file), sandbox);
  return sandbox;
}

test('pluralize says quizzes, not quizs', () => {
  const r = loadRenderer('src/ui/dashboardRenderer.js');
  assert.equal(r.pluralize(1, 'quiz'), '1 quiz');
  assert.equal(r.pluralize(81, 'quiz'), '81 quizzes');
  assert.equal(r.pluralize(2, 'question'), '2 questions');
});

test('line-by-line notes find the code line they explain', () => {
  const r = loadRenderer('src/ui/lessonRenderer.js');
  const code = '#include <stdio.h>\n\nint main() {\n    printf("Hello, World!\\n");\n    return 0;\n}'.split('\n');
  assert.equal(r.explanationLine('#include <stdio.h> - Includes standard I/O functions', code), 1);
  assert.equal(r.explanationLine('int main() - Entry point function', code), 3);
  assert.equal(r.explanationLine('printf() - Outputs text to console', code), 4);
  assert.equal(r.explanationLine('do-while executes at least once', code), 0);
});
