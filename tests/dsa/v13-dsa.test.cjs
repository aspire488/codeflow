// v1.3 regressions for the DSA track: Foundations ships alone, with real compiled code,
// and the lab never points at lessons that are not there.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { loadDsa, root } = require('./load.cjs');
const { buildCodeMap } = require('../../scripts/dsa-code-map.cjs');

const dsa = loadDsa();
const FOUNDATIONS = ['dsa-found-intro', 'dsa-found-adt', 'dsa-found-complexity', 'dsa-found-asymptotic', 'dsa-found-recursion', 'dsa-found-structs', 'dsa-found-pointers', 'dsa-found-memory'];
const algos = Object.values(dsa.DSA_ALGOS);

test('foundations: all 8 lessons register and the prediction registers', () => {
  FOUNDATIONS.forEach((id) => {
    assert.ok(dsa.TOPICS_DB[id], `${id} is not in TOPICS_DB`);
    assert.equal(dsa.TOPICS_DB[id].module, 'dsa-foundations');
  });
  assert.equal(dsa.dsaModuleLessons('dsa-foundations').length, 8);
  const prediction = dsa.outputPredictionDB.find((q) => q.id === 'p-found-pointer-walk');
  assert.ok(prediction && prediction.topic === 'dsa-found-pointers' && prediction.answer, 'p-found-pointer-walk is not registered');
});

test('registry: predict may be one object or an array', () => {
  const lesson = (id, predict) => Object.assign({}, dsa.TOPICS_DB['dsa-found-pointers'].dsa, { id, title: id, predict });
  const pred = { source: 'p-found-pointer-walk', difficulty: 'beginner', explanation: 'x', hint: 'y' };
  const before = dsa.outputPredictionDB.length;
  dsa.dsaRegisterLessons('dsa-foundations', [lesson('t-object', pred), lesson('t-array', [pred]), lesson('t-none', undefined)]);
  assert.equal(dsa.outputPredictionDB.length, before + 2);
  ['t-object', 't-array', 't-none'].forEach((id) => { delete dsa.TOPICS_DB[id]; delete dsa.QUIZ_DB[id]; });
});

test('modules 2-11 are held back: no lesson, and the available-module helper lists Foundations only', () => {
  assert.deepEqual(Array.from(dsa.dsaAvailableModules(), (m) => m.id), ['dsa-foundations']);
  assert.ok(Object.keys(dsa.TOPICS_DB).filter((id) => dsa.TOPICS_DB[id].subject === 'dsa').every((id) => dsa.TOPICS_DB[id].module === 'dsa-foundations'));
  assert.ok(dsa.DSA_HELD['dsa-linked-lists'], 'held lessons are kept for v1.4, not deleted');
});

test('code map: the shipped file is current and every Foundations lesson has code and output', () => {
  const shipped = fs.readFileSync(path.join(root, 'data', 'dsa', 'code.generated.js'), 'utf8');
  const map = JSON.parse(shipped.slice(shipped.indexOf('{'), shipped.lastIndexOf('}') + 1));
  assert.deepEqual(map, buildCodeMap({ verifiedOnly: true }), 'run npm run dsa:generate');
  [...FOUNDATIONS, 'p-found-pointer-walk'].forEach((id) => {
    assert.ok(map[id] && map[id].code.length > 80 && map[id].output.trim() && map[id].verified, `${id}: code, output and proof`);
  });
  FOUNDATIONS.forEach((id) => assert.equal(dsa.TOPICS_DB[id].code, map[id].code, `${id}: lesson shows the compiled source`));
});

// Real execution: needs gcc (Linux) or gcc inside WSL (Windows); skipped where neither exists.
const gccCommand = (script) => (process.platform === 'win32' ? ['wsl.exe', ['-e', 'bash', '-c', script]] : ['bash', ['-c', script]]);
const gcc = (script) => { const [cmd, args] = gccCommand(script); return spawnSync(cmd, args, { encoding: 'utf8', timeout: 60000 }); };
const posix = (p) => (process.platform === 'win32' ? p.replace(/\\/g, '/').replace(/^([A-Za-z]):/, (_, d) => `/mnt/${d.toLowerCase()}`) : p);
const hasGcc = gcc('gcc --version').status === 0;

test('foundations: recorded output equals what the program really prints', { skip: !hasGcc && 'gcc not available' }, () => {
  FOUNDATIONS.concat('p-found-pointer-walk').forEach((id) => {
    const src = posix(path.join(root, 'dsa', 'c', `${id}.c`));
    const run = gcc(`gcc -std=c11 -Wall -Wextra -Werror -o /tmp/cf-v13-${id} '${src}' -lm && /tmp/cf-v13-${id} < /dev/null`);
    assert.equal(run.status, 0, `${id}: ${run.stderr}`);
    assert.equal(run.stdout, dsa.DSA_CODE[id].output, `${id}: recorded output differs from a real run`);
  });
});

test('cost table: splits "O(1): reason", "O(n) for x" and notation-free text', () => {
  const cells = (text) => dsa.dsaCostCells(text);
  assert.match(cells('O(1): at the head'), /<code>O\(1\)<\/code><\/td><td>at the head<\/td>/);
  assert.match(cells('O(n) for linear search: n comparisons'), /<code>O\(n\)<\/code><\/td><td>for linear search: n comparisons<\/td>/);
  assert.match(cells('O(n log n)'), /<code>O\(n log n\)<\/code><\/td><td><\/td>/);
  assert.match(cells('O(2^n) for fib_slow'), /<code>O\(2\^n\)<\/code><td>|<code>O\(2\^n\)<\/code><\/td><td>for fib_slow/);
  const plain = cells('Depends on the structure');
  assert.ok(!plain.includes('<code>') && plain.includes('Depends on the structure'), 'a sentence must not become the cost');
  FOUNDATIONS.forEach((id) => {
    const { time, space } = dsa.TOPICS_DB[id].dsa;
    [time.best, time.average, time.worst, space.value].forEach((text) => assert.match(cells(text), /<code>[OΘΩ]\(/, `${id}: "${text}" has no cost`));
  });
});

test('lab: a lesson link is shown only when that lesson is registered', () => {
  assert.equal(algos.length, 124);
  algos.forEach((algo) => {
    const href = dsa.dsaLabLessonLink(algo);
    if (!href) return;
    const target = decodeURIComponent(href.replace('#lesson/', ''));
    assert.ok(dsa.TOPICS_DB[target], `${algo.id}: links to missing lesson ${target}`);
  });
  const registered = algos.filter((a) => dsa.TOPICS_DB[a.lesson]);
  registered.forEach((a) => assert.ok(dsa.dsaLabLessonLink(a)));
  assert.equal(dsa.dsaLabLessonLink({ lesson: 'dsa-nope' }), '');
  assert.equal(dsa.dsaLabLessonLink({ lesson: '__proto__' }), '');
});

test('lab: every #lab/<id> resolves to its own algorithm, and prototype names do not', () => {
  algos.forEach((algo) => assert.equal(dsa.dsaGetAlgo(algo.id), algo));
  ['__proto__', 'constructor', 'toString', 'hasOwnProperty', 'nope'].forEach((id) => {
    assert.equal(dsa.dsaGetAlgo(id), null, id);
    assert.match(dsa.dsaRun(id, {}).error, new RegExp(`Unknown visualization: ${id}`));
  });
});

test('validation: errors name their own field', () => {
  const capacity = dsa.dsaRun('arr-insert', { values: '1 2 3 4', capacity: '3' });
  assert.equal(capacity.field, 'capacity');
  assert.match(capacity.error, /Capacity 3/);
  assert.equal(dsa.dsaRun('arr-insert', { values: '1 2 x' }).field, 'values');
  assert.equal(dsa.dsaRun('arr-insert', { capacity: '99' }).field, 'capacity');
  assert.equal(dsa.dsaRun('arr-matrix-add', { a: '1 2 3', b: '1 2 3 4 5 6' }).field, 'a');
  assert.equal(dsa.dsaRun('arr-matrix-add', { a: '1 2 3 4 5 6', b: '1 2 3' }).field, 'b');
  assert.equal(dsa.dsaRun('arr-merge', { a: '1 4 9', b: '7 2' }).field, 'b');
  assert.equal(dsa.dsaRun('arr-merge', { a: '9 4', b: '1 2' }).field, 'a');
  assert.equal(dsa.dsaRun('sort-bubble', { values: '1 2 x' }).field, 'values');
  const algo = dsa.DSA_ALGOS['arr-insert'];
  assert.equal(dsa.dsaLabErrorTarget(algo, capacity).key, 'capacity');
  assert.equal(dsa.dsaLabErrorTarget(algo, { error: 'something odd' }), null, 'unattributed errors must not steal focus');
  assert.equal(dsa.dsaLabErrorTarget(algo, { error: 'Capacity (slots): must be at most 12.' }).key, 'capacity');
});

test('validation: enum-like fields give the helpful message, not a length message', () => {
  assert.match(dsa.dsaRun('arr-2d-traverse', { order: 'diagonal' }).error, /type row or col/);
  assert.match(dsa.dsaRun('heap-insert', { kind: 'minimum' }).error, /type min or max/);
  assert.match(dsa.dsaRun('tree-iterative', { order: 'sideways' }).error, /type pre, in or post/);
  assert.equal(dsa.dsaRun('arr-2d-traverse', { order: 'diagonal' }).field, 'order');
});

test('empty input: results are explicit, never blank', () => {
  ['bst-delete', 'heapify', 'heap-sort', 'sort-bubble', 'sort-selection', 'sort-insertion', 'sort-merge', 'sort-quick', 'sort-heap', 'sort-shell', 'sort-counting', 'sort-radix', 'sort-bucket'].forEach((id) => {
    const raw = {};
    dsa.DSA_ALGOS[id].inputs.filter((f) => f.type === 'ints').forEach((f) => { raw[f.key] = ''; });
    const run = dsa.dsaRun(id, raw);
    assert.ok(!run.error, `${id}: ${run.error}`);
    assert.notEqual(run.result.trim(), '', `${id}: blank result`);
  });
});

test('code panels: every highlighted line exists in the displayed code, for every algorithm', () => {
  const problems = [];
  // Default input plus ascending, descending, repeated and single-value arrays, so other branches run too.
  const arrays = ['', '1 2 3 4 5 6 7 8', '8 7 6 5 4 3 2 1', '4 4 4 4', '4'];
  algos.forEach((algo) => {
    const inputs = [{}].concat(arrays.map((text) => Object.fromEntries(algo.inputs.filter((f) => f.type === 'ints').map((f) => [f.key, text]))));
    inputs.forEach((raw, variant) => {
      const run = dsa.dsaRun(algo.id, raw);
      if (run.error) return;
      run.steps.forEach((step, i) => {
        if (step.line !== null && !(Number.isInteger(step.line) && step.line >= 1 && step.line <= algo.code.length)) problems.push(`${algo.id} input ${variant} step ${i + 1}: line ${step.line} of ${algo.code.length}`);
      });
    });
  });
  assert.deepEqual(problems, []);
});

test('first and last occurrence: the last-occurrence pass highlights lines of the 6-line panel', () => {
  const run = dsa.dsaRun('search-first-last', {});
  const lines = run.steps.map((s) => s.line).filter((l) => l !== null);
  assert.ok(Math.max(...lines) <= dsa.DSA_ALGOS['search-first-last'].code.length);
  assert.ok(lines.includes(5), 'the last pass points at the "last:" line');
});
