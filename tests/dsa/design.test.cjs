// Hashing and algorithm-design engines against known reference answers and exact states.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadDsa, run } = require('./load.cjs');

const dsa = loadDsa();
const go = (id, input) => run(dsa, id, input);
const last = (out) => out.steps[out.steps.length - 1];
const msgs = (out) => out.steps.map((s) => s.msg);
const has = (out, re) => msgs(out).some((m) => re.test(m));

// ---------- hashing ----------

test('chaining: colliding keys share a bucket in insertion order, delete unlinks', () => {
  const out = go('hash-chaining', { size: 5, ops: 'insert 12, insert 22, insert 7, insert 8' });
  assert.equal(out.result, '- - 12,22,7 8 -');
  assert.deepEqual(last(out).view.buckets[2], [12, 22, 7]);
  const after = go('hash-chaining', { size: 5, ops: 'insert 12, insert 22, insert 7, insert 8, search 22, delete 12, search 12' });
  assert.equal(after.result, '- - 22,7 8 -');
  assert.ok(has(after, /Found 22 at position 1 of bucket 2/));
  assert.ok(has(after, /Reached the end of bucket 2 without finding 12/));
});

test('chaining: duplicate insert is ignored, deleting a missing key changes nothing, load factor can pass 1', () => {
  const out = go('hash-chaining', { size: 3, ops: 'insert 3, insert 3, delete 9, insert 6, insert 9, insert 12, insert 1, insert 2' });
  assert.equal(out.result, '3,6,9,12 1 2');
  assert.equal(last(out).vars.n, 6);
  assert.equal(last(out).vars.loadFactor, '2.00');
  assert.ok(has(out, /already in the chain/));
  assert.ok(has(out, /nothing to delete/));
});

test('linear probing: exact slots after collisions, then search passes a tombstone and insert reuses it', () => {
  const base = go('hash-linear', { size: 7, ops: 'insert 14, insert 21, insert 7, insert 8' });
  assert.equal(base.result, '14 21 7 8 - - -');
  const out = go('hash-linear', { size: 7, ops: 'insert 14, insert 21, insert 7, insert 8, search 7, delete 21, search 7, insert 28' });
  assert.ok(has(out, /Slot 1 holds a tombstone, which does not end a search/));
  assert.ok(has(out, /Slot 2 holds 7\. Found/));
  assert.ok(has(out, /reuse the tombstone seen earlier at slot 1/));
  assert.equal(out.result, '14 28 7 8 - - -');
  assert.equal(last(out).vars.tombstones, 0);
});

test('linear probing: wraps around the end of the table', () => {
  const out = go('hash-linear', { size: 5, ops: 'insert 4, insert 9, insert 14' });
  assert.equal(out.result, '9 14 - - 4');
});

test('linear probing: delete of a missing key, and a full table', () => {
  const missing = go('hash-linear', { size: 7, ops: 'insert 3, delete 5' });
  assert.equal(missing.result, '- - - 3 - - -');
  assert.ok(has(missing, /Slot 5 is empty/));
  const full = go('hash-linear', { size: 3, ops: 'insert 0, insert 1, insert 2, insert 3, search 3' });
  assert.equal(full.result, '0 1 2');
  assert.ok(has(full, /Could not insert 3: all 3 probes failed\. The table is full/));
  assert.ok(has(full, /All 3 probes done without an empty slot or a match: 3 is not in the table/));
});

test('deleting by emptying breaks search; a tombstone does not', () => {
  const ops = 'insert 3, insert 10, insert 17, delete 10, search 17';
  const bad = go('hash-delete', { size: 7, ops, naive: 1 });
  assert.equal(bad.result, '- - - 3 - 17 -');
  assert.ok(has(bad, /Slot 4 is empty/), 'search stops at the emptied slot');
  const good = go('hash-delete', { size: 7, ops, naive: 0 });
  assert.equal(good.result, '- - - 3 X 17 -');
  assert.ok(has(good, /Slot 5 holds 17\. Found/));
  assert.equal(last(good).vars.tombstones, 1);
});

test('quadratic probing: probe offsets 1, 4, 9', () => {
  const out = go('hash-quadratic', { size: 7, ops: 'insert 7, insert 14, insert 21, insert 28, search 28' });
  assert.equal(out.result, '7 14 28 - 21 - -');
  assert.ok(has(out, /\(0 \+ 3\*3\) mod 7 = 2/));
});

test('quadratic probing fails on a power-of-two size even with empty slots left', () => {
  const out = go('hash-quadratic', { size: 8, ops: 'insert 8, insert 16, insert 24, insert 32' });
  assert.equal(out.result, '8 16 - - 24 - - -');
  assert.equal(last(out).vars.n, 3);
  assert.ok(has(out, /Could not insert 32: all 8 probes failed\. quadratic probing only reaches slots 0, 1, 4/));
});

test('double hashing: the second hash sets the step', () => {
  const out = go('hash-double', { size: 7, ops: 'insert 10, insert 17, insert 24, insert 31, search 31' });
  assert.equal(out.result, '- - 17 10 24 31 -');
  assert.ok(has(out, /\(3 \+ 1\*6\) mod 7 = 2/));
  assert.ok(has(out, /\(3 \+ 1\*2\) mod 7 = 5/));
});

test('rehash grows to the next prime, keeps every key, and load factor values are exact', () => {
  const out = go('hash-rehash', { size: 5, ops: 'insert 3, insert 8, insert 13, insert 18, insert 23, insert 28' });
  assert.ok(has(out, /Allocate 11 slots/));
  assert.ok(has(out, /Allocate 23 slots/));
  const slots = out.result.split(' ');
  assert.equal(slots.length, 23);
  assert.deepEqual(slots.filter((s) => s !== '-').map(Number).sort((a, b) => a - b), [3, 8, 13, 18, 23, 28]);
  slots.forEach((s, i) => { if (s !== '-') assert.equal(Number(s) % 23, i === 5 ? 5 : i, `key ${s} in slot ${i}`); });
  assert.equal(last(out).vars.loadFactor, '0.26');
  const plain = go('hash-linear', { size: 5, ops: 'insert 3, insert 8' });
  assert.equal(last(plain).vars.loadFactor, '0.40');
});

test('hash scripts: bad operations are reported as errors', () => {
  assert.ok(dsa.dsaRun('hash-linear', { size: 7, ops: 'insert x' }).error);
  assert.ok(dsa.dsaRun('hash-linear', { size: 7, ops: 'push 4' }).error);
});

// ---------- dynamic programming ----------

test('fibonacci: values and call counts, naive vs memo vs table', () => {
  assert.equal(go('fib-naive', { n: 10 }).result, 'fib(10)=55 calls=177');
  assert.equal(go('fib-naive', { n: 12 }).result, 'fib(12)=144 calls=465');
  assert.equal(go('fib-naive', { n: 0 }).result, 'fib(0)=0 calls=1');
  assert.equal(go('fib-memo', { n: 10 }).result, 'fib(10)=55 calls=19');
  assert.equal(go('fib-memo', { n: 30 }).result, 'fib(30)=832040 calls=59');
  assert.equal(go('fib-table', { n: 30 }).result, 'fib(30)=832040');
  assert.equal(go('fib-table', { n: 1 }).result, 'fib(1)=1');
});

test('0/1 knapsack: known optimum and traceback; greedy by ratio would be worse', () => {
  assert.equal(go('knapsack-01', { weights: '1 2 3', values: '6 10 12', capacity: 5 }).result, '22 items 2,3');
  const out = go('knapsack-01', { weights: '1 3 4 5', values: '1 4 5 7', capacity: 7 });
  assert.equal(out.result, '9 items 2,3');
  assert.equal(go('knapsack-01', { weights: '5', values: '9', capacity: 3 }).result, '0 items none');
  assert.ok(dsa.dsaRun('knapsack-01', { weights: '1 2', values: '3', capacity: 3 }).error);
});

test('fractional knapsack: classic 240 and a split item', () => {
  assert.equal(go('knapsack-fractional', {}).result, '240.00');
  const out = go('knapsack-fractional', { weights: '1 2 3', values: '6 10 12', capacity: 5 });
  assert.equal(out.result, '24.00');
  assert.ok(has(out, /Take 2\/3 of it/));
});

test('activity selection: classic instance picks 4', () => {
  assert.equal(go('activity-selection', {}).result, '4 (1 4 8 11)');
  assert.equal(go('activity-selection', { starts: '1 1 1', finishes: '5 5 5' }).result, '1 (1)');
});

test('LCS: length and a real common subsequence', () => {
  const out = go('lcs', { a: 'abcbdab', b: 'bdcaba' });
  const [, len, text] = /^(\d+) "(\w*)"$/.exec(out.result);
  assert.equal(Number(len), 4);
  const isSub = (s, t) => { let i = 0; for (const ch of t) if (ch === s[i]) i += 1; return i === s.length; };
  assert.ok(isSub(text, 'abcbdab') && isSub(text, 'bdcaba') && text.length === 4);
  assert.equal(go('lcs', { a: 'abc', b: 'xyz' }).result, '0 ""');
  assert.equal(go('lcs', { a: 'agcat', b: 'gac' }).result.split(' ')[0], '2');
});

test('matrix chain: 4500 for 10 30 5 60, 26000 for the textbook chain', () => {
  assert.equal(go('matrix-chain', { dims: '10 30 5 60' }).result, '4500 ((A1A2)A3)');
  assert.equal(go('matrix-chain', { dims: '40 20 30 10 30' }).result.split(' ')[0], '26000');
  assert.equal(go('matrix-chain', { dims: '10 20' }).result, '0 A1');
});

// ---------- backtracking ----------

test('N-Queens: solution counts and a safe first board', () => {
  const counts = { 1: 1, 2: 0, 3: 0, 4: 2, 5: 10, 6: 4, 7: 40, 8: 92 };
  Object.entries(counts).forEach(([n, count]) => assert.equal(Number(go('nqueens', { n: Number(n) }).result.split(' ')[0]), count, `n=${n}`));
  const out = go('nqueens', { n: 8 });
  assert.equal(out.result, '92 solutions, first 1 5 8 6 3 7 2 4');
  const cols = out.result.split('first ')[1].split(' ').map(Number);
  cols.forEach((c, r) => cols.forEach((d, s) => { if (r < s) { assert.notEqual(c, d); assert.notEqual(Math.abs(c - d), s - r); } }));
  const board = last(out).view.cells;
  assert.equal(board.flat().filter((x) => x === 'Q').length, 8);
});

test('N-Queens: the trace really places, rejects and undoes', () => {
  const out = go('nqueens', { n: 4 });
  assert.equal(out.result, '2 solutions, first 2 4 1 3');
  assert.ok(has(out, /attacked by the queen/));
  assert.ok(has(out, /Undo the queen at row 2, column 4/));
  assert.ok(has(out, /no safe column left/));
  assert.ok(out.steps.length < 5000);
  assert.equal(go('nqueens', { n: 3 }).result, '0 solutions');
});

test('rat in a maze: solvable path is valid, unsolvable is reported', () => {
  const out = go('rat-maze', {});
  assert.equal(out.result, 'path DRDRRD');
  const maze = '1000/1101/0111/0001'.split('/');
  let r = 0; let c = 0;
  'DRDRRD'.split('').forEach((m) => { r += m === 'D' ? 1 : 0; c += m === 'R' ? 1 : 0; assert.equal(maze[r][c], '1'); });
  assert.deepEqual([r, c], [3, 3]);
  assert.equal(go('rat-maze', { maze: '10/01' }).result, 'no path');
  assert.equal(go('rat-maze', { maze: '0' }).result, 'no path');
  assert.ok(has(go('rat-maze', { maze: '101/111/101' }), /dead end/));
});

test('subset sum: present, absent, and pruning of over-target branches', () => {
  const found = go('subset-sum', {});
  assert.equal(found.result, 'yes 3 4 2');
  assert.equal(go('subset-sum', { values: '3 34 4 12 5 2', target: 30 }).result, 'no');
  assert.equal(go('subset-sum', { values: '7', target: 7 }).result, 'yes 7');
  assert.ok(has(go('subset-sum', { values: '3 34 4 12 5 2', target: 30 }), /over 30: abandon/));
  assert.ok(dsa.dsaRun('subset-sum', { values: '3 -4', target: 1 }).error);
});
