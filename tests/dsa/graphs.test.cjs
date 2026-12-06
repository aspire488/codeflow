// Graph engines against hand-computed reference answers and independent checks.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadDsa, run } = require('./load.cjs');

const dsa = loadDsa();
const go = (id, input) => run(dsa, id, input);
const result = (id, input) => go(id, input).result;
const dedupe = (list) => list.filter((item, i) => i === 0 || item !== list[i - 1]);
const same = (a, b, msg) => assert.equal(JSON.stringify(a), JSON.stringify(b), msg);

const WEIGHTED = 'A-B:4, A-C:2, B-C:1, B-D:5, C-D:8, C-E:10, D-E:2, D-F:6, E-F:3';
const WITH_ISLAND = `${WEIGHTED}, G`;

test('bfs: visit order and queue contents across steps', () => {
  const out = go('graph-bfs', { edges: 'A-B, A-C, B-D, C-D, D-E, F', start: 'A' });
  assert.equal(out.result, 'A B C D E');
  same(dedupe(out.steps.map((s) => s.panels[0].items.join(''))), ['A', '', 'B', 'BC', 'C', 'CD', 'D', '', 'E', '']);
  assert.match(out.steps.at(-1).msg, /F was never reached/);
  assert.equal(out.steps.at(-1).view.marks.F, 'dim');
});

test('bfs: start elsewhere, directed edges and bad start', () => {
  assert.equal(result('graph-bfs', { edges: 'A-B, A-C, B-D, C-D, D-E, F', start: 'D' }), 'D B C E A');
  assert.equal(result('graph-bfs', { edges: 'A>B, C>B', start: 'A' }), 'A B');
  assert.equal(result('graph-bfs', { edges: 'A>B, C>B', start: 'B' }), 'B');
  assert.match(dsa.dsaRun('graph-bfs', { edges: 'A-B', start: 'Z' }).error, /Z is not in the graph/);
});

test('dfs: visit order with a defined neighbour order and a real call stack', () => {
  const out = go('graph-dfs', { edges: 'A-B, A-C, B-D, C-D, D-E, F', start: 'A' });
  assert.equal(out.result, 'A B D C E');
  const stacks = dedupe(out.steps.map((s) => s.panels[0].items.join('')));
  same(stacks.slice(0, 5), ['A', 'AB', 'ABD', 'ABDC', 'ABD']);
  assert.equal(Math.max(...out.steps.map((s) => s.panels[0].items.length)), 4);
  assert.equal(out.steps.at(-1).panels[0].items.length, 0);
  assert.match(out.steps.at(-1).msg, /F was never reached/);
});

test('shortest paths: three algorithms agree with each other and a hand answer', () => {
  const hand = 'A=0 B=3 C=2 D=8 E=10 F=13 G=INF';
  assert.equal(result('graph-dijkstra', { edges: WITH_ISLAND, start: 'A' }), hand);
  assert.equal(result('graph-bellman-ford', { edges: WITH_ISLAND, start: 'A' }), hand);
  const floyd = result('graph-floyd', { edges: WITH_ISLAND }).split(' / ');
  const row = floyd[0].split(' ');
  assert.equal(row.map((d, i) => `${'ABCDEFG'[i]}=${d}`).join(' '), hand);
  // every source, not only A
  'ABCDEFG'.split('').forEach((start, r) => {
    const d = result('graph-dijkstra', { edges: WITH_ISLAND, start });
    const b = result('graph-bellman-ford', { edges: WITH_ISLAND, start });
    assert.equal(d, b, `start ${start}`);
    assert.equal(floyd[r].split(' ').map((x, i) => `${'ABCDEFG'[i]}=${x}`).join(' '), d, `floyd row ${start}`);
  });
});

test('dijkstra: unreachable vertex is INF and explained; negative weight is refused', () => {
  const out = go('graph-dijkstra', { edges: WITH_ISLAND, start: 'A' });
  assert.match(out.steps.at(-1).msg, /G stayed at INF: unreachable/);
  assert.equal(out.steps.at(-1).view.marks.G, 'dim');
  const picks = out.steps.filter((s) => /^Pick /.test(s.msg)).map((s) => s.msg[5]);
  same(picks, ['A', 'C', 'B', 'D', 'E', 'F']);
  const neg = go('graph-dijkstra', { edges: 'A>B:4, B>C:-2', start: 'A' });
  assert.match(neg.result, /^unsupported: negative edge B>C:-2/);
  assert.match(neg.steps.at(-1).msg, /not supported with negative weights/);
});

test('bellman-ford: negative edge, unreachable vertex, negative cycle', () => {
  assert.equal(result('graph-bellman-ford', { edges: 'A>B:4, A>C:5, B>C:-3, C>D:2, B>D:6, E>D:1', start: 'A' }), 'A=0 B=4 C=1 D=3 E=INF');
  // the negative edge makes a two-step route beat a direct one (C: 5 direct, 1 via B)
  assert.equal(result('graph-bellman-ford', { edges: 'A>C:5, A>B:4, B>C:-3', start: 'A' }), 'A=0 B=4 C=1');
  assert.equal(result('graph-bellman-ford', { edges: 'A>B:1, B>C:-3, C>A:1', start: 'A' }), 'negative cycle');
  // a negative cycle the start cannot reach does not matter
  assert.equal(result('graph-bellman-ford', { edges: 'A>B:1, C>D:-2, D>C:1', start: 'A' }), 'A=0 B=1 C=INF D=INF');
  // one undirected negative edge is a two-vertex negative cycle
  assert.equal(result('graph-bellman-ford', { edges: 'A-B:-1', start: 'A' }), 'negative cycle');
});

test('bellman-ford: stops early when a round changes nothing', () => {
  const out = go('graph-bellman-ford', { edges: 'A>B:4, A>C:5, B>C:-3, C>D:2, B>D:6, E>D:1', start: 'A' });
  assert.ok(out.steps.some((s) => /Round 2 changed nothing/.test(s.msg)));
});

test('floyd-warshall: table matches a hand-computed reference and detects negative cycles', () => {
  const out = go('graph-floyd', { edges: 'A>B:3, A>D:7, B>C:1, C>D:2, D>A:6' });
  assert.equal(out.result, '0 3 4 6 / 9 0 1 3 / 8 11 0 2 / 6 9 10 0');
  assert.equal(out.kind, 'table');
  same(out.steps.at(-1).view.cells[1], ['9', '0', '1', '3']);
  assert.equal(out.steps[0].view.cells[0][2], 'INF');
  assert.equal(result('graph-floyd', { edges: 'A>B:1, B>C:-3, C>A:1' }), 'negative cycle');
  assert.equal(result('graph-floyd', { edges: 'A>B:1, B>C:-3, C>A:3' }), '0 1 -2 / 0 0 -3 / 3 4 0');
});

// Brute-force the cheapest spanning tree: try every subset of V-1 edges.
function bruteMst(vertices, edges) {
  let best = Infinity;
  const pick = (start, chosen) => {
    if (chosen.length === vertices.length - 1) {
      const parent = Object.fromEntries(vertices.map((v) => [v, v]));
      const find = (x) => (parent[x] === x ? x : find(parent[x]));
      const ok = chosen.every(([a, b]) => { const ra = find(a); const rb = find(b); if (ra === rb) return false; parent[ra] = rb; return true; });
      if (ok) best = Math.min(best, chosen.reduce((t, e) => t + e[2], 0));
      return;
    }
    for (let i = start; i < edges.length; i += 1) pick(i + 1, [...chosen, edges[i]]);
  };
  pick(0, []);
  return best;
}

test('prim and kruskal agree with each other and with brute force', () => {
  const edges = WEIGHTED.split(',').map((t) => { const [pair, w] = t.trim().split(':'); return [pair[0], pair[2], Number(w)]; });
  const reference = bruteMst('ABCDEF'.split(''), edges);
  assert.equal(reference, 13);
  const kruskal = result('graph-kruskal', { edges: WEIGHTED });
  assert.equal(kruskal, 'total=13 edges=B-C A-C D-E E-F B-D');
  ['A', 'C', 'F'].forEach((start) => {
    const prim = result('graph-prim', { edges: WEIGHTED, start });
    assert.equal(prim.match(/total=(\d+)/)[1], '13', `prim from ${start}`);
    assert.equal(prim.split('edges=')[1].split(' ').length, 5);
  });
  assert.equal(result('graph-prim', { edges: WEIGHTED, start: 'A' }), 'total=13 edges=A-C B-C B-D D-E E-F');
});

test('mst: kruskal skips the edge that would close a cycle; disconnected graphs give a partial result', () => {
  const out = go('graph-kruskal', { edges: WEIGHTED });
  assert.ok(out.steps.some((s) => /Edge A-B \(4\).*close a cycle/.test(s.msg)));
  assert.equal(result('graph-kruskal', { edges: 'A-B:1, C-D:2' }), 'total=3 edges=A-B C-D partial');
  const prim = go('graph-prim', { edges: 'A-B:1, C-D:2', start: 'A' });
  assert.equal(prim.result, 'total=1 edges=A-B partial');
  assert.match(prim.steps.at(-1).msg, /C D are still outside.*disconnected/);
  assert.equal(result('graph-kruskal', { edges: 'A-B:1, B-C:1, A-C:1' }), 'total=2 edges=A-B B-C');
});

test('kruskal: the parent array in the panel is a real union-find state', () => {
  const out = go('graph-kruskal', { edges: WEIGHTED });
  const last = out.steps.at(-1).panels[0].items.map((s) => s.split('->')[1]);
  const parent = Object.fromEntries(out.steps.at(-1).panels[0].items.map((t) => t.split('->')));
  const root = (x) => (parent[x] === x ? x : root(parent[x]));
  const roots = new Set(Object.keys(parent).map(root));
  assert.equal(roots.size, 1);
});

test('topological sort: every edge goes forward, cycles are rejected', () => {
  const cases = ['A>C, B>C, C>D, B>E, E>D', 'A>B, A>C, B>D, C>D, D>E', 'E>A, D>A, C>B, B>A', 'A>B, C'];
  cases.forEach((edges) => {
    const out = go('graph-topo', { edges });
    const order = out.result.split(' ');
    const names = [...new Set(edges.match(/[A-Z]/g))];
    assert.equal(order.length, names.length, edges);
    edges.split(',').map((t) => t.trim()).filter((t) => t.includes('>')).forEach((t) => {
      assert.ok(order.indexOf(t[0]) < order.indexOf(t[2]), `${t} in ${out.result}`);
    });
  });
  assert.equal(result('graph-topo', { edges: 'A>C, B>C, C>D, B>E, E>D' }), 'A B C E D');
  const cyc = go('graph-topo', { edges: 'A>B, B>C, C>A, C>D' });
  assert.equal(cyc.result, 'no order (cycle)');
  assert.match(cyc.steps.at(-1).msg, /cycle/);
  assert.equal(result('graph-topo', { edges: 'A>B, B>C, C>A, D' }), 'no order (cycle)');
});

test('topological sort: queue holds the vertices with no remaining prerequisites', () => {
  const out = go('graph-topo', { edges: 'A>C, B>C, C>D, B>E, E>D' });
  same(out.steps[1].panels[0].items, ['A', 'B']);
  same(out.steps.at(-2).panels[2].items, ['A', 'B', 'C', 'E', 'D']);
});

test('cycle detection: undirected and directed', () => {
  assert.equal(result('graph-cycle', { edges: 'A-B, B-C, C-A, C-D' }), 'cycle A B C A');
  assert.equal(result('graph-cycle', { edges: 'A-B, B-C, C-D' }), 'no cycle');
  assert.equal(result('graph-cycle', { edges: 'A-B, C-D, D-E, E-C' }), 'cycle C D E C');
  assert.equal(result('graph-cycle', { edges: 'A>B, B>C, C>A' }), 'cycle A B C A');
  // two routes to D is a cycle if undirected, but not if directed
  assert.equal(result('graph-cycle', { edges: 'A-B, A-C, B-D, C-D' }), 'cycle A B D C A');
  assert.equal(result('graph-cycle', { edges: 'A>B, A>C, B>D, C>D' }), 'no cycle');
  assert.equal(result('graph-cycle', { edges: 'A>B, B>A' }), 'cycle A B A');
  assert.match(dsa.dsaRun('graph-cycle', { edges: 'A-B, B>C' }).error, /all edges directed/);
});

test('connected components: counts and groups', () => {
  assert.equal(result('graph-components', { edges: 'A-B, B-C, D-E, F' }), '3 components: A B C, D E, F');
  assert.equal(result('graph-components', { edges: 'A-B, B-C, C-A' }), '1 components: A B C');
  assert.equal(result('graph-components', { edges: 'A, B, C' }), '3 components: A, B, C');
  assert.equal(result('graph-components', { edges: 'A-E, B-D, C' }), '3 components: A E, B D, C');
  assert.match(go('graph-components', { edges: 'A-B, C' }).steps.at(-1).msg, /disconnected/);
  assert.match(dsa.dsaRun('graph-components', { edges: 'A>B' }).error, /undirected/);
});

test('disjoint set union: properties of find, union, rank and compression', () => {
  const out = go('graph-dsu', { count: 6, ops: 'U0-1, U2-3, U1-3, F3, U4-5' });
  assert.equal(out.result, 'parent=0 0 0 0 4 4 rank=2 0 1 0 1 0 sets=2');
  const compress = out.steps.find((s) => /^find\(3\)/.test(s.msg));
  assert.match(compress.msg, /3 -> 2 -> 0.*root is 0.*compression/);
  same(compress.view.cells, [0, 0, 0, 0, 4, 5]);
  // union of already joined elements changes nothing
  assert.match(go('graph-dsu', { count: 3, ops: 'U0-1, U1-0' }).steps.at(-1).msg, /already in one set/);
  // against a naive partition on a deterministic pseudo-random sequence
  let seed = 7;
  const next = (m) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % m; };
  const n = 10;
  const label = Array.from({ length: n }, (_, i) => i);
  const ops = [];
  for (let i = 0; i < 14; i += 1) {
    const a = next(n); const b = next(n);
    ops.push(`U${a}-${b}`);
    const from = label[b]; const to = label[a];
    label.forEach((l, k) => { if (l === from) label[k] = to; });
  }
  const res = go('graph-dsu', { count: n, ops: ops.join(', ') }).result;
  const parent = res.match(/parent=([\d ]+) rank/)[1].split(' ').map(Number);
  const rank = res.match(/rank=([\d ]+) sets/)[1].split(' ').map(Number);
  const root = (x) => (parent[x] === x ? x : root(parent[x]));
  for (let a = 0; a < n; a += 1) for (let b = 0; b < n; b += 1) assert.equal(root(a) === root(b), label[a] === label[b], `${a},${b}`);
  assert.equal(Number(res.match(/sets=(\d+)/)[1]), new Set(label).size);
  assert.ok(Math.max(...rank) <= Math.floor(Math.log2(n)), 'union by rank keeps rank <= log2 n');
  assert.match(dsa.dsaRun('graph-dsu', { count: 3, ops: 'U0-5' }).error, /out of range/);
});

test('adjacency matrix: symmetric when undirected, not when directed', () => {
  assert.equal(result('graph-matrix', { edges: 'A-B:4, A-C:2, B-C:1, C-D:3' }), '0 4 2 0 / 4 0 1 0 / 2 1 0 3 / 0 0 3 0');
  assert.equal(result('graph-matrix', { edges: 'A>B, B>C, C>A' }), '0 1 0 / 0 0 1 / 1 0 0');
  const last = go('graph-matrix', { edges: 'A>B, C' }).steps.at(-1);
  assert.match(last.msg, /not symmetric/);
  same(last.panels[0].items, ['A: B', 'B: (none)', 'C: (none)']);
  assert.match(dsa.dsaRun('graph-matrix', { edges: 'A-B:0' }).error, /0 means "no edge"/);
});

test('input validation and layout', () => {
  assert.match(dsa.dsaRun('graph-bfs', { edges: 'A-B:x', start: 'A' }).error, /write edges like/);
  assert.match(dsa.dsaRun('graph-bfs', { edges: 'A-B, A-B', start: 'A' }).error, /joined twice/);
  assert.match(dsa.dsaRun('graph-bfs', { edges: 'A-A', start: 'A' }).error, /self-loop/);
  assert.match(dsa.dsaRun('graph-bfs', { edges: 'A-B, B-C, C-D, D-E, E-F, F-G, G-H, H-I, I-J, J-K', start: 'A' }).error, /at most 10 vertices/);
  const view = go('graph-bfs', { edges: 'A-B, B-C, C-D, D-E, E-F, F-G, G-H, H-I, I-J', start: 'A' }).steps[0].view;
  assert.equal(view.nodes.length, 10);
  view.nodes.forEach((n) => assert.ok(n.x >= 0 && n.x <= 100 && n.y >= 0 && n.y <= 100));
  same(go('graph-bfs', { edges: 'A-B, B-C', start: 'A' }).steps[0].view.nodes, go('graph-bfs', { edges: 'A-B, B-C', start: 'A' }).steps[0].view.nodes);
});
