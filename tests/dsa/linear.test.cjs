// Reference tests for the stack and queue engines (src/dsa/linear.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadDsa, run } = require('./load.cjs');

const dsa = loadDsa();
const same = (a, b, m) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), b, m);
const go = (id, input) => run(dsa, id, input);
const last = (r) => r.steps[r.steps.length - 1];
const stackOf = (r) => last(r).view.items;
const pairs = (r) => r.steps.map((s) => [s.vars.front, s.vars.rear]);

test('stack: push and pop are last in, first out', () => {
  const r = go('stack-ops', { ops: 'push 1, push 2, push 3, pop, pop', capacity: 5 });
  same(r.steps.map((s) => s.view.items), [[], [1], [1, 2], [1, 2, 3], [1, 2], [1]]);
  same(last(r).panels[0].items, [3, 2]);
  assert.equal(r.result, 'stack: 1 | overflow: 0 | underflow: 0');
});

test('stack: peek leaves the stack unchanged', () => {
  const r = go('stack-ops', { ops: 'push 7, push 8, peek', capacity: 3 });
  same(stackOf(r), [7, 8]);
  same(last(r).panels[0].items, [8]);
});

test('stack: overflow at capacity and underflow when empty', () => {
  const r = go('stack-ops', { ops: 'push 1, push 2, push 3, pop, pop, pop, pop, peek', capacity: 2 });
  assert.equal(r.result, 'stack: (empty) | overflow: 1 | underflow: 3');
  const overflow = r.steps.find((s) => /OVERFLOW/.test(s.msg));
  same(overflow.view.items, [1, 2]);
  assert.equal(overflow.vars.top, 1);
});

test('stack: isempty and isfull do not change the stack', () => {
  const r = go('stack-ops', { ops: 'isempty, push 1, isfull, isempty', capacity: 1 });
  same(r.steps.map((s) => /is (true|false)/.exec(s.msg)).filter(Boolean).map((m) => m[1]), ['true', 'true', 'false']);
});

test('stack: a doubling array grows instead of overflowing, a linked stack has no capacity', () => {
  const grow = go('stack-ops', { ops: 'push 1, push 2, push 3, push 4, push 5', capacity: 2, mode: 1 });
  assert.equal(grow.result, 'stack: 1 2 3 4 5 | overflow: 0 | underflow: 0 | capacity: 8');
  const linked = go('stack-ops', { ops: 'push 1, push 2, push 3', capacity: 1, mode: 2 });
  assert.equal(linked.result, 'stack: 1 2 3 | overflow: 0 | underflow: 0');
  assert.equal(last(linked).view.capacity, undefined);
});

test('stack: bad script is an input error, not a crash', () => {
  assert.match(dsa.dsaRun('stack-ops', { ops: 'shove 3', capacity: 3 }).error, /Unknown operation/);
  assert.match(dsa.dsaRun('stack-ops', { ops: 'push', capacity: 3 }).error, /needs 1/);
  assert.match(dsa.dsaRun('stack-ops', { ops: 'PUSH 3', capacity: 3 }).error, /Operations/);
});

test('balanced: balanced and unbalanced inputs with exact positions', () => {
  assert.equal(go('stack-balanced', { text: '{a+(b*c)}[d]' }).result, 'balanced');
  assert.equal(go('stack-balanced', { text: 'abc' }).result, 'balanced');
  assert.equal(go('stack-balanced', { text: '(a+b))' }).result, 'unbalanced at 5');
  assert.equal(go('stack-balanced', { text: '((a+b)' }).result, 'unbalanced at 0');
  assert.equal(go('stack-balanced', { text: '(a]' }).result, 'unbalanced at 2');
  assert.equal(go('stack-balanced', { text: ')(' }).result, 'unbalanced at 0');
  const r = go('stack-balanced', { text: '{[(' });
  same(r.steps[3].view.items, ['{', '[', '(']);
});

test('postfix: known conversions', () => {
  const cases = { 'a+b*c': 'abc*+', '(a+b)*c': 'ab+c*', 'a-b-c': 'ab-c-', 'a^b^c': 'abc^^', 'a*b+c*d': 'ab*cd*+', 'a+b*(c^d-e)': 'abcd^e-*+', 'a': 'a' };
  Object.entries(cases).forEach(([infix, postfix]) => assert.equal(go('stack-infix-postfix', { text: infix }).result, postfix, infix));
});

test('postfix: mismatched parentheses are reported', () => {
  assert.equal(go('stack-infix-postfix', { text: '(a+b' }).result, 'invalid');
  assert.equal(go('stack-infix-postfix', { text: 'a+b)' }).result, 'invalid');
});

test('postfix: the operator stack contents at a known step', () => {
  const r = go('stack-infix-postfix', { text: 'a+b*c' });
  same(r.steps[4].view.items, ['+', '*']);
  same(r.steps[4].panels[0].items, ['a', 'b']);
});

test('prefix: known conversions', () => {
  const cases = { 'a+b*c': '+a*bc', '(a+b)*c': '*+abc', 'a-b-c': '--abc', 'a^b^c': '^a^bc', 'a+b+c': '++abc', 'a*(b+c)/d': '/*a+bcd' };
  Object.entries(cases).forEach(([infix, prefix]) => assert.equal(go('stack-infix-prefix', { text: infix }).result, prefix, infix));
  assert.equal(go('stack-infix-prefix', { text: '(a+b' }).result, 'invalid');
});

test('postfix evaluation: results, order of operands and errors', () => {
  const ev = (text) => go('stack-postfix-eval', { text }).result;
  assert.equal(ev('2 3 4 * +'), '14');
  assert.equal(ev('5 1 2 + 4 * + 3 -'), '14');
  assert.equal(ev('8 3 -'), '5');
  assert.equal(ev('7 2 /'), '3');
  assert.equal(ev('0 7 -'), '-7');
  assert.equal(ev('5 0 /'), 'error: division by zero');
  assert.equal(ev('1 +'), 'error: not enough operands');
  assert.equal(ev('1 2'), 'error: expression is incomplete');
  assert.equal(ev('9999 9999 * 9999 *'), 'error: overflow');
  assert.match(dsa.dsaRun('stack-postfix-eval', { text: '2 -3 +' }).error, /not a number/);
});

test('postfix evaluation: stack contents after each token', () => {
  const r = go('stack-postfix-eval', { text: '2 3 4 * +' });
  same(r.steps.map((s) => s.view.items), [[], [2], [2, 3], [2, 3, 4], [2, 12], [14], [14]]);
});

test('prefix evaluation: right to left, first pop is the left operand', () => {
  const ev = (text) => go('stack-prefix-eval', { text }).result;
  assert.equal(ev('+ 2 * 3 4'), '14');
  assert.equal(ev('- 8 3'), '5');
  assert.equal(ev('/ 7 2'), '3');
  assert.equal(ev('- + 1 2 3'), '0');
  assert.equal(ev('/ 5 0'), 'error: division by zero');
  assert.equal(ev('+ 1'), 'error: not enough operands');
  assert.equal(ev('+ 1 2 3'), 'error: expression is incomplete');
});

test('call stack: factorial has real frames and the right depth', () => {
  const r = go('stack-call', { n: 4 });
  assert.equal(r.result, 'fact(4) = 24 | max depth: 4');
  same(r.steps[2].view.items, ['fact(4)', 'fact(3)', 'fact(2)']);
  assert.equal(Math.max(...r.steps.map((s) => s.view.items.length)), 4);
  same(last(r).view.items, []);
  assert.equal(go('stack-call', { n: 0 }).result, 'fact(0) = 1 | max depth: 1');
  assert.equal(go('stack-call', { n: 8 }).result, 'fact(8) = 40320 | max depth: 8');
});

test('linear queue: front and rear only move right, overflow wastes freed slots', () => {
  const r = go('queue-ops', { ops: 'enqueue 1, enqueue 2, enqueue 3, dequeue, dequeue, enqueue 4, enqueue 5', capacity: 4 });
  same(pairs(r).slice(1), [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 3], [2, 3]]);
  assert.equal(r.result, 'queue: 3 4 | front 2 rear 3 | overflow 1 | underflow 0');
  same(last(r).view.slots, [null, null, 3, 4]);
});

test('linear queue: FIFO order and underflow', () => {
  const r = go('queue-ops', { ops: 'dequeue, enqueue 1, enqueue 2, dequeue, dequeue, dequeue, front', capacity: 3 });
  same(last(r).panels[0].items, [1, 2]);
  assert.equal(r.result, 'queue: (empty) | front 2 rear 1 | overflow 0 | underflow 3');
  const fifo = go('queue-ops', { ops: 'enqueue 5, enqueue 6, enqueue 7, dequeue, dequeue, dequeue', capacity: 3 });
  same(last(fifo).panels[0].items, [5, 6, 7]);
});

test('linear queue waste: freed slots cannot be reused', () => {
  assert.equal(go('queue-linear-waste', { capacity: 5, removed: 3 }).result, 'wasted 3 of 5');
  assert.equal(go('queue-linear-waste', { capacity: 5, removed: 0 }).result, 'wasted 0 of 5');
  const empty = go('queue-linear-waste', { capacity: 4, removed: 4 });
  assert.equal(empty.result, 'wasted 4 of 4');
  assert.equal(last(empty).view.front, -1);
});

test('circular queue: exact front and rear across steps, with wraparound', () => {
  const r = go('queue-circular', { ops: 'enqueue 1, enqueue 2, enqueue 3, dequeue, dequeue, enqueue 4, enqueue 5', capacity: 4 });
  same(pairs(r), [[0, 3], [0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 3], [2, 0]]);
  same(r.steps.map((s) => s.vars.count), [0, 1, 2, 3, 2, 1, 2, 3]);
  assert.match(r.steps[7].msg, /wrapped around/);
  same(last(r).view.slots, [5, null, 3, 4]);
  assert.equal(r.result, 'queue: 3 4 5 | front 2 rear 0 | count 3 | overflow 0 | underflow 0');
});

test('circular queue: full and empty are told apart by count, front equals rear + 1 in both', () => {
  const full = go('queue-circular', { ops: 'enqueue 1, enqueue 2, enqueue 3, isfull, enqueue 4', capacity: 3 });
  const f = last(full);
  assert.equal(f.vars.count, 3);
  assert.equal((f.vars.rear + 1) % 3, f.vars.front);
  assert.match(f.msg, /OVERFLOW/);
  assert.match(full.steps[4].msg, /is true/);
  const empty = go('queue-circular', { ops: 'enqueue 1, dequeue, dequeue, isempty', capacity: 3 });
  const e = last(empty);
  assert.equal(e.vars.count, 0);
  assert.equal((e.vars.rear + 1) % 3, e.vars.front);
  assert.equal(empty.result, 'queue: (empty) | front 1 rear 0 | count 0 | overflow 0 | underflow 1');
});

test('circular queue: freed slots are reused where the linear queue overflows', () => {
  const ops = 'enqueue 1, enqueue 2, enqueue 3, dequeue, dequeue, enqueue 4, enqueue 5';
  assert.match(go('queue-ops', { ops, capacity: 3 }).result, /overflow 2/);
  assert.match(go('queue-circular', { ops, capacity: 3 }).result, /overflow 0/);
});

test('deque: all four operations and wraparound', () => {
  const r = go('deque-ops', { ops: 'addrear 1, addrear 2, addfront 9, delrear, delfront', capacity: 5 });
  same(r.steps.map((s) => [s.vars.front, s.vars.rear, s.vars.count]), [[0, -1, 0], [0, 0, 1], [0, 1, 2], [4, 1, 3], [4, 0, 2], [0, 0, 1]]);
  same(r.steps[3].view.slots, [1, 2, null, null, 9]);
  assert.equal(r.result, 'deque: 1 | rejected 0');
  const full = go('deque-ops', { ops: 'addrear 1, addfront 2, addrear 3, delfront, delfront, delfront, delrear', capacity: 3 });
  assert.equal(full.result, 'deque: (empty) | rejected 1');
});

test('deque: input-restricted rejects addfront only', () => {
  const r = go('deque-input-restricted', { ops: 'addrear 1, addrear 2, addfront 9, delfront, delrear', capacity: 5 });
  assert.equal(r.steps[3].msg.includes('REJECTED'), true);
  assert.equal(r.result, 'deque: (empty) | rejected 1');
  same(r.steps[3].view.slots, r.steps[2].view.slots);
});

test('deque: output-restricted rejects delrear only', () => {
  const r = go('deque-output-restricted', { ops: 'addfront 1, addrear 2, delrear, delfront, delfront', capacity: 5 });
  assert.equal(r.steps[3].msg.includes('REJECTED'), true);
  assert.equal(r.result, 'deque: (empty) | rejected 1');
  const input = go('deque-output-restricted', { ops: 'addfront 1, addfront 2, addrear 3', capacity: 5 });
  assert.equal(input.result, 'deque: 2 1 3 | rejected 0');
});

test('priority queue: serves lowest number first and keeps ties in arrival order', () => {
  const r = go('pq-ops', { ops: 'insert 10 3, insert 20 1, insert 30 2, insert 40 1, extract, extract, extract', capacity: 6 });
  same(last(r).panels[0].items, [20, 40, 30]);
  assert.equal(r.result, 'served 20 40 30 | waiting 10');
  same(r.steps[4].view.slots.slice(0, 4), ['20 (p1)', '40 (p1)', '30 (p2)', '10 (p3)']);
});

test('priority queue: overflow, underflow and peek', () => {
  const r = go('pq-ops', { ops: 'extract, insert 1 1, insert 2 2, insert 3 3, peek', capacity: 2 });
  assert.match(r.steps[1].msg, /UNDERFLOW/);
  assert.match(r.steps[4].msg, /OVERFLOW/);
  assert.match(last(r).msg, /next to serve is 1/);
  assert.equal(r.result, 'served none | waiting 1 2');
});

test('round robin: known completion order, finish and waiting times', () => {
  assert.equal(go('queue-round-robin', { bursts: '5 3 2', quantum: 2 }).result, 'order P3 P2 P1 | finish 10 9 6 | waiting 5 6 4');
  assert.equal(go('queue-round-robin', { bursts: '24 3 3', quantum: 4 }).result, 'order P2 P3 P1 | finish 30 7 10 | waiting 6 4 7');
  assert.equal(go('queue-round-robin', { bursts: '4', quantum: 10 }).result, 'order P1 | finish 4 | waiting 0');
  const r = go('queue-round-robin', { bursts: '5 3 2', quantum: 2 });
  same(r.steps[1].view.slots, [null, 'P2', 'P3']);
  assert.match(dsa.dsaRun('queue-round-robin', { bursts: '0 3', quantum: 2 }).error, /at least 1/);
});

test('bfs: visits level by level with correct distances', () => {
  const r = go('queue-bfs', { start: 0 });
  assert.equal(r.result, 'order 0 1 2 3 4 5 6 | dist 0 1 1 2 2 2 3');
  assert.equal(go('queue-bfs', { start: 6 }).result, 'order 6 4 1 2 0 3 5 | dist 3 2 2 3 1 3 0');
});
