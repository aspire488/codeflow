// Graphs: every lab parses the edge-list text into a real graph (labels, edges,
// adjacency lists) and runs the genuine algorithm on it. Views are read back from
// that state. Neighbours are always visited in alphabetical order, so a run is
// deterministic and matches the C programs, which scan vertices in index order.

const DSA_GRAPH_MAX = 10;
const DSA_GRAPH_INF = Infinity;
const DSA_GRAPH_TOKEN = '[A-Z](?:[>\\-][A-Z](?::-?\\d{1,3})?)?';
const DSA_GRAPH_PATTERN = `^\\s*${DSA_GRAPH_TOKEN}(?:\\s*[,;]\\s*${DSA_GRAPH_TOKEN})*\\s*$`;
const DSA_GRAPH_HELP = 'write edges like A-B:4, B-C:1 (A>B for a directed edge, a lone letter for an isolated vertex, at most 10 vertices)';

const dsaGraphEdgesField = (def) => ({ key: 'edges', label: 'Edges', type: 'text', default: def, maxLength: 120, pattern: DSA_GRAPH_PATTERN, patternHelp: DSA_GRAPH_HELP });
const dsaGraphStartField = { key: 'start', label: 'Start vertex', type: 'text', default: 'A', maxLength: 1, pattern: '^[A-Z]$', patternHelp: 'use one capital letter that appears in the edges' };

// mode: 'any' | 'undirected' | 'directed' | 'uniform' (all one kind). who names the lab in error text.
function dsaGraphParse(text, mode = 'any', who = 'This lab') {
  const tokens = String(text).split(/[,;]/).map((t) => t.trim()).filter(Boolean);
  const labels = new Set();
  const raw = [];
  tokens.forEach((token) => {
    const m = /^([A-Z])(?:([>-])([A-Z])(?::(-?\d+))?)?$/.exec(token);
    if (!m) throw new Error(`"${token}" is not an edge. Write A-B, A-B:4 or A>B:4. A lone letter adds an isolated vertex.`);
    labels.add(m[1]);
    if (m[3]) {
      labels.add(m[3]);
      raw.push({ a: m[1], b: m[3], directed: m[2] === '>', w: m[4] === undefined ? undefined : Number(m[4]) });
    }
  });
  const names = [...labels].sort();
  if (names.length > DSA_GRAPH_MAX) throw new Error(`Use at most ${DSA_GRAPH_MAX} vertices (this has ${names.length}).`);
  const index = new Map(names.map((name, i) => [name, i]));
  const edges = raw.map((e, i) => ({ u: index.get(e.a), v: index.get(e.b), directed: e.directed, w: e.w, i }));
  edges.forEach((e, i) => {
    if (e.u === e.v) throw new Error(`${names[e.u]}-${names[e.v]} is a self-loop. Self-loops are not supported here.`);
    const clash = edges.slice(0, i).find((o) => o.u === e.u && o.v === e.v
      || (o.u === e.v && o.v === e.u && !(o.directed && e.directed)));
    if (clash) throw new Error(`${names[e.u]} and ${names[e.v]} are joined twice. List each pair once.`);
  });
  const anyDirected = edges.some((e) => e.directed);
  const anyUndirected = edges.some((e) => !e.directed);
  if (mode === 'undirected' && anyDirected) throw new Error(`${who} needs undirected edges (A-B), not A>B.`);
  if (mode === 'directed' && anyUndirected) throw new Error(`${who} needs directed edges (A>B), not A-B.`);
  if (mode === 'uniform' && anyDirected && anyUndirected) throw new Error(`${who} needs all edges directed (A>B) or all undirected (A-B), not a mix.`);
  const adj = names.map(() => []);
  edges.forEach((e) => {
    const w = e.w === undefined ? 1 : e.w;
    adj[e.u].push({ to: e.v, w, edge: e.i });
    if (!e.directed) adj[e.v].push({ to: e.u, w, edge: e.i });
  });
  adj.forEach((list) => list.sort((p, q) => p.to - q.to || p.edge - q.edge));
  return { names, index, n: names.length, edges, adj, weighted: edges.some((e) => e.w !== undefined), directed: anyDirected };
}

function dsaGraphVertex(g, label, what = 'Start vertex') {
  if (!g.index.has(label)) throw new DsaInputError('start', `${what} ${label} is not in the graph (vertices: ${g.names.join(' ')}).`);
  return g.index.get(label);
}

// Circular layout in 0..100, vertex 0 at the top, going clockwise.
function dsaGraphView(g, marks = {}, edgeMarks = {}, notes = {}) {
  const nodes = g.names.map((label, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / g.n;
    const node = { id: label, label, x: g.n === 1 ? 50 : Math.round((50 + 38 * Math.cos(angle)) * 10) / 10, y: g.n === 1 ? 50 : Math.round((50 + 38 * Math.sin(angle)) * 10) / 10 };
    if (notes[label] !== undefined) node.note = String(notes[label]);
    return node;
  });
  const edges = g.edges.map((e) => {
    const out = { u: g.names[e.u], v: g.names[e.v], directed: e.directed };
    if (e.w !== undefined) out.w = e.w;
    return out;
  });
  const keyed = {};
  g.edges.forEach((e) => {
    const mark = edgeMarks[e.i];
    if (!mark) return;
    keyed[`${g.names[e.u]}-${g.names[e.v]}`] = mark;
    if (!e.directed) keyed[`${g.names[e.v]}-${g.names[e.u]}`] = mark;
  });
  return { nodes, edges, marks, edgeMarks: keyed };
}

const dsaGraphFmt = (d) => (d === DSA_GRAPH_INF ? 'INF' : String(d));
const dsaGraphPair = (g, e) => { const a = g.names[e.u]; const b = g.names[e.v]; return e.directed ? `${a}>${b}` : (a < b ? `${a}-${b}` : `${b}-${a}`); };

// ---------------------------------------------------------------- basics

dsaRegisterAlgo({
  id: 'graph-matrix',
  title: 'Adjacency matrix',
  group: 'Graph basics',
  kind: 'table',
  lesson: 'dsa-graph-matrix',
  summary: 'Builds the V by V matrix from your edge list and the adjacency list it implies.',
  inputs: [dsaGraphEdgesField('A-B:4, A-C:2, B-C:1, C-D:3')],
  code: [
    'matrix = V by V table of 0',
    'for each edge u-v with weight w:',
    '  matrix[u][v] = w',
    '  if the edge is undirected: matrix[v][u] = w',
    'a 0 means "no edge"'
  ],
  run({ edges }) {
    const g = dsaGraphParse(edges, 'any', 'The matrix lab');
    if (g.edges.some((e) => e.w === 0)) throw new Error('A weight of 0 cannot be stored, because 0 means "no edge" in the matrix. Use another weight.');
    const trace = new DsaTrace('table');
    const cells = g.names.map(() => g.names.map(() => 0));
    const listPanel = () => ({ title: 'Adjacency list (read from the matrix)', items: g.names.map((name, r) => `${name}: ${cells[r].map((c, k) => (c ? `${g.names[k]}${g.weighted ? `(${c})` : ''}` : null)).filter(Boolean).join(' ') || '(none)'}`) });
    const show = (msg, line, marks = {}) => trace.step(msg, { rows: g.names, cols: g.names, cells, marks }, { line, vars: { vertices: g.n, edges: g.edges.length }, panels: [listPanel()] });
    show(`${g.n} vertices means a ${g.n} by ${g.n} table, ${g.n * g.n} cells, all 0 for now. That size is fixed whatever the edge count.`, 1);
    g.edges.forEach((e) => {
      const w = e.w === undefined ? 1 : e.w;
      cells[e.u][e.v] = w;
      const marks = { [`${e.u},${e.v}`]: 'active' };
      if (!e.directed) { cells[e.v][e.u] = w; marks[`${e.v},${e.u}`] = 'active'; }
      show(e.directed
        ? `Directed edge ${g.names[e.u]} to ${g.names[e.v]}: set row ${g.names[e.u]}, column ${g.names[e.v]} to ${w}. The mirror cell stays 0 because you cannot go back.`
        : `Undirected edge ${g.names[e.u]}-${g.names[e.v]}: set both mirror cells to ${w}, so the matrix is symmetric.`, e.directed ? 3 : 4, marks);
    });
    const symmetric = cells.every((row, r) => row.every((c, k) => c === cells[k][r]));
    const degrees = cells.map((row) => row.filter(Boolean).length);
    show(`Done. Row r lists where you can go from r. ${symmetric ? 'The matrix equals its transpose, which is what undirected means.' : 'It is not symmetric, so some edges are one way.'} Out-degrees: ${g.names.map((n, i) => `${n}=${degrees[i]}`).join(' ')}. Storage is V*V cells even for a sparse graph.`, 5);
    return trace.finish(cells.map((row) => row.join(' ')).join(' / '));
  }
});

// ---------------------------------------------------------------- traversal

dsaRegisterAlgo({
  id: 'graph-bfs',
  title: 'Breadth-first search',
  group: 'Graph traversal',
  kind: 'graph',
  lesson: 'dsa-graph-bfs',
  summary: 'Visits vertices in rings around the start, using a real FIFO queue.',
  inputs: [dsaGraphEdgesField('A-B, A-C, B-D, C-D, D-E, F'), dsaGraphStartField],
  code: [
    'queue = [start]; mark start seen',
    'while the queue is not empty:',
    '  u = dequeue(queue); visit u',
    '  for each neighbour v of u in order:',
    '    if v is not seen: mark it seen, enqueue v',
    'vertices never seen are unreachable'
  ],
  run({ edges, start }) {
    const g = dsaGraphParse(edges, 'any', 'BFS');
    const s = dsaGraphVertex(g, start);
    const L = (i) => g.names[i];
    const trace = new DsaTrace('graph');
    const seen = new Set([s]);
    const queue = [s];
    const order = [];
    const tree = {};
    let current = null;
    const show = (msg, line, hot = {}) => {
      const marks = {};
      seen.forEach((i) => { marks[L(i)] = 'compare'; });
      order.forEach((i) => { marks[L(i)] = 'done'; });
      if (current !== null) marks[L(current)] = 'active';
      trace.step(msg, dsaGraphView(g, marks, { ...tree, ...hot }), { line, vars: { current: current === null ? '-' : L(current), queued: queue.length, visited: order.length }, panels: [{ title: 'Queue (front first)', items: queue.map(L) }, { title: 'Visit order', items: order.map(L) }] });
    };
    show(`Put the start vertex ${L(s)} in the queue and mark it seen. Marking on enqueue, not on dequeue, stops a vertex being queued twice.`, 1);
    while (queue.length) {
      current = queue.shift();
      order.push(current);
      show(`Dequeue ${L(current)} from the front. Oldest first is what makes the search spread level by level. Visit it.`, 3);
      g.adj[current].forEach(({ to, edge }) => {
        if (seen.has(to)) {
          show(`Neighbour ${L(to)} is already seen (queued or visited), so skip it.`, 5, { [edge]: 'dim' });
        } else {
          seen.add(to);
          queue.push(to);
          tree[edge] = 'found';
          show(`Neighbour ${L(to)} is new: mark it seen and enqueue it at the back.`, 5, { [edge]: 'active' });
        }
      });
      current = null;
    }
    const missed = g.names.map((name, i) => i).filter((i) => !seen.has(i));
    const marks = {};
    order.forEach((i) => { marks[L(i)] = 'done'; });
    const notes = {};
    missed.forEach((i) => { marks[L(i)] = 'dim'; notes[L(i)] = 'unreached'; });
    trace.step(missed.length
      ? `The queue is empty. Visit order: ${order.map(L).join(' ')}. ${missed.map(L).join(' ')} ${missed.length === 1 ? 'was' : 'were'} never reached: ${g.directed ? 'no directed path leads there from the start' : 'it is in a different component, so BFS from this start cannot see it'}. BFS only explores what is connected to where it began.`
      : `The queue is empty. Visit order: ${order.map(L).join(' ')}. Every vertex was reached.`, dsaGraphView(g, marks, tree, notes), { line: 6, vars: { visited: order.length, unreached: missed.length }, panels: [{ title: 'Queue (front first)', items: [] }, { title: 'Visit order', items: order.map(L) }] });
    return trace.finish(order.map(L).join(' '));
  }
});

dsaRegisterAlgo({
  id: 'graph-dfs',
  title: 'Depth-first search',
  group: 'Graph traversal',
  kind: 'graph',
  lesson: 'dsa-graph-dfs',
  summary: 'Goes as deep as possible, then backtracks. Real recursion; the call stack is shown.',
  inputs: [dsaGraphEdgesField('A-B, A-C, B-D, C-D, D-E, F'), dsaGraphStartField],
  code: [
    'dfs(u):',
    '  mark u seen; visit u',
    '  for each neighbour v of u in order:',
    '    if v is not seen: dfs(v)',
    '  return to the caller (backtrack)',
    'vertices never seen are unreachable'
  ],
  run({ edges, start }) {
    const g = dsaGraphParse(edges, 'any', 'DFS');
    const s = dsaGraphVertex(g, start);
    const L = (i) => g.names[i];
    const trace = new DsaTrace('graph');
    const seen = new Set();
    const finished = new Set();
    const stack = [];
    const order = [];
    const tree = {};
    const show = (msg, line, hot = {}) => {
      const marks = {};
      stack.forEach((i) => { marks[L(i)] = 'compare'; });
      finished.forEach((i) => { marks[L(i)] = 'done'; });
      if (stack.length) marks[L(stack[stack.length - 1])] = 'active';
      trace.step(msg, dsaGraphView(g, marks, { ...tree, ...hot }), { line, vars: { current: stack.length ? L(stack[stack.length - 1]) : '-', depth: stack.length }, panels: [{ title: 'Call stack (top is last)', items: stack.map(L) }, { title: 'Visit order', items: order.map(L) }] });
    };
    const visit = (u) => {
      seen.add(u);
      order.push(u);
      stack.push(u);
      show(`Call dfs(${L(u)}): mark it seen and visit it. It sits on top of the call stack.`, 2);
      g.adj[u].forEach(({ to, edge }) => {
        if (seen.has(to)) {
          show(`Neighbour ${L(to)} is already seen, so do not call dfs on it again.`, 4, { [edge]: 'dim' });
        } else {
          tree[edge] = 'found';
          show(`Neighbour ${L(to)} is new: go deeper with dfs(${L(to)}) before looking at ${L(u)}'s other neighbours.`, 4, { [edge]: 'active' });
          visit(to);
          show(`Back in dfs(${L(u)}): the deeper call returned, so continue with the next neighbour.`, 5);
        }
      });
      stack.pop();
      finished.add(u);
      show(`${L(u)} has no unseen neighbours left. Return to the caller: its stack frame is popped.`, 5);
    };
    visit(s);
    const missed = g.names.map((name, i) => i).filter((i) => !seen.has(i));
    const marks = {};
    finished.forEach((i) => { marks[L(i)] = 'done'; });
    const notes = {};
    missed.forEach((i) => { marks[L(i)] = 'dim'; notes[L(i)] = 'unreached'; });
    trace.step(missed.length
      ? `The first call returned. Visit order: ${order.map(L).join(' ')}. ${missed.map(L).join(' ')} ${missed.length === 1 ? 'was' : 'were'} never reached, because ${g.directed ? 'no directed path leads there' : 'it is not connected to the start'}. To cover everything you would start another dfs from each unseen vertex.`
      : `The first call returned. Visit order: ${order.map(L).join(' ')}. Every vertex was reached.`, dsaGraphView(g, marks, tree, notes), { line: 6, vars: { visited: order.length, unreached: missed.length }, panels: [{ title: 'Call stack (top is last)', items: [] }, { title: 'Visit order', items: order.map(L) }] });
    return trace.finish(order.map(L).join(' '));
  }
});

// ---------------------------------------------------------------- cycles, components, order

dsaRegisterAlgo({
  id: 'graph-cycle',
  title: 'Cycle detection',
  group: 'Graph basics',
  kind: 'graph',
  lesson: 'dsa-graph-cycle',
  summary: 'DFS that spots a cycle: a non-parent seen neighbour (undirected) or a vertex still on the stack (directed).',
  inputs: [dsaGraphEdgesField('A-B, B-C, C-A, C-D')],
  code: [
    'for each unvisited vertex s: dfs(s)',
    'dfs(u): put u on the path',
    '  for each neighbour v of u:',
    '    undirected: seen and v is not the parent -> cycle',
    '    directed: v is on the current path -> cycle',
    '    if v is unvisited: dfs(v)',
    '  take u off the path',
    'no cycle found after every start: acyclic'
  ],
  run({ edges }) {
    const g = dsaGraphParse(edges, 'uniform', 'Cycle detection');
    const directed = g.directed;
    const L = (i) => g.names[i];
    const trace = new DsaTrace('graph');
    const seen = new Set();
    const finished = new Set();
    const path = [];
    const pathEdges = [];
    const tree = {};
    let found = null;
    const show = (msg, line, hot = {}) => {
      const marks = {};
      path.forEach((i) => { marks[L(i)] = 'compare'; });
      finished.forEach((i) => { marks[L(i)] = 'done'; });
      if (found) found.forEach((i) => { marks[L(i)] = 'error'; });
      else if (path.length) marks[L(path[path.length - 1])] = 'active';
      trace.step(msg, dsaGraphView(g, marks, { ...tree, ...hot }), { line, vars: { mode: directed ? 'directed' : 'undirected', depth: path.length }, panels: [{ title: 'Current path', items: path.map(L) }, { title: 'Finished', items: [...finished].map(L) }] });
    };
    const dfs = (u, parent) => {
      seen.add(u);
      path.push(u);
      show(`Enter ${L(u)} and add it to the current path.`, 2);
      for (const { to, edge } of g.adj[u]) {
        if (directed ? path.includes(to) : (seen.has(to) && to !== parent)) {
          const from = path.indexOf(to);
          found = path.slice(from).concat(to);
          const hot = { [edge]: 'error' };
          pathEdges.slice(from).forEach((e) => { hot[e] = 'error'; });
          show(directed
            ? `${L(u)} points at ${L(to)}, which is still on the current path. Following the path from ${L(to)} and back gives the cycle ${found.map(L).join(' ')}.`
            : `${L(u)} sees ${L(to)}, which is already seen and is not the vertex we came from. There is a second route to ${L(to)}, so the cycle is ${found.map(L).join(' ')}.`, directed ? 5 : 4, hot);
          return true;
        }
        if (!directed && to === parent) {
          show(`${L(to)} is the vertex we just came from. Going back along the same edge is not a cycle, so ignore it.`, 4, { [edge]: 'dim' });
        } else if (seen.has(to)) {
          show(`${L(to)} is already finished, and it is not on the current path, so this edge closes no cycle.`, 5, { [edge]: 'dim' });
        } else {
          tree[edge] = 'found';
          pathEdges.push(edge);
          show(`${L(to)} is new: recurse into it.`, 6, { [edge]: 'active' });
          if (dfs(to, u)) return true;
          pathEdges.pop();
        }
      }
      path.pop();
      finished.add(u);
      show(`${L(u)} is finished and leaves the path.`, 7);
      return false;
    };
    for (let s = 0; s < g.n && !found; s += 1) {
      if (!seen.has(s)) {
        if (s > 0) trace.step(`${L(s)} is unvisited, so start a fresh search from it. The graph may be disconnected, and a cycle can hide in any part.`, dsaGraphView(g, {}, tree), { line: 1 });
        dfs(s, -1);
      }
    }
    if (!found) {
      const marks = {};
      g.names.forEach((name) => { marks[name] = 'done'; });
      trace.step(`Every vertex is finished and no cycle turned up. The graph is acyclic${directed ? ' (a DAG)' : ' (a forest)'}.`, dsaGraphView(g, marks, tree), { line: 8 });
    }
    return trace.finish(found ? `cycle ${found.map(L).join(' ')}` : 'no cycle');
  }
});

dsaRegisterAlgo({
  id: 'graph-components',
  title: 'Connected components',
  group: 'Graph basics',
  kind: 'graph',
  lesson: 'dsa-graph-components',
  summary: 'Repeats a search from every unvisited vertex; each search finds one component.',
  inputs: [dsaGraphEdgesField('A-B, B-C, D-E, F')],
  code: [
    'count = 0',
    'for each vertex s in order:',
    '  if s is unvisited: count = count + 1',
    '    search from s (explicit stack), labelling everything reached with count',
    'report count and the groups'
  ],
  run({ edges }) {
    const g = dsaGraphParse(edges, 'undirected', 'Connected components');
    const L = (i) => g.names[i];
    const trace = new DsaTrace('graph');
    const comp = g.names.map(() => 0);
    const groups = [];
    const view = (active) => {
      const marks = {};
      const notes = {};
      comp.forEach((c, i) => { if (c) { marks[L(i)] = c === groups.length ? 'found' : 'done'; notes[L(i)] = `#${c}`; } });
      if (active !== undefined) marks[L(active)] = 'active';
      return { marks, notes };
    };
    const show = (msg, line, active, stack = []) => {
      const { marks, notes } = view(active);
      const treeEdges = {};
      g.edges.forEach((e) => { if (comp[e.u] && comp[e.u] === comp[e.v]) treeEdges[e.i] = 'found'; });
      trace.step(msg, dsaGraphView(g, marks, treeEdges, notes), { line, vars: { components: groups.length }, panels: [{ title: 'Stack', items: stack.map(L) }, { title: 'Components so far', items: groups.map((grp, k) => `${k + 1}: ${grp.map(L).sort().join(' ')}`) }] });
    };
    for (let s = 0; s < g.n; s += 1) {
      if (comp[s]) continue;
      groups.push([]);
      const id = groups.length;
      const stack = [s];
      comp[s] = id;
      show(`${L(s)} is not in any component yet, so it starts component ${id}.`, 3, s, stack);
      while (stack.length) {
        const u = stack.pop();
        groups[id - 1].push(u);
        g.adj[u].forEach(({ to }) => {
          if (!comp[to]) { comp[to] = id; stack.push(to); }
        });
        show(`Pop ${L(u)}, give every unlabelled neighbour label ${id} and push them. Component ${id} so far: ${groups[id - 1].map(L).sort().join(' ')}.`, 4, u, stack);
      }
    }
    const text = groups.map((grp) => grp.map(L).sort().join(' '));
    trace.step(groups.length === 1
      ? `One component holds all ${g.n} vertices, so the graph is connected.`
      : `${groups.length} components: ${text.join(' | ')}. No edge joins two different groups, so the graph is disconnected.${groups.some((grp) => grp.length === 1) ? ' A group of one vertex is an isolated vertex.' : ''}`, dsaGraphView(g, view().marks, {}, view().notes), { line: 5, vars: { components: groups.length } });
    return trace.finish(`${groups.length} components: ${text.join(', ')}`);
  }
});

dsaRegisterAlgo({
  id: 'graph-topo',
  title: 'Topological sort (Kahn)',
  group: 'Graph basics',
  kind: 'graph',
  lesson: 'dsa-graph-topo',
  summary: 'Repeatedly removes a vertex with no remaining incoming edges, using a real queue.',
  inputs: [dsaGraphEdgesField('A>C, B>C, C>D, B>E, E>D')],
  code: [
    'indegree[v] = number of edges pointing at v',
    'queue = every vertex with indegree 0',
    'while the queue is not empty:',
    '  u = dequeue(queue); append u to the order',
    '  for each edge u>v: indegree[v] = indegree[v] - 1; if 0, enqueue v',
    'if the order has fewer than V vertices: a cycle exists'
  ],
  run({ edges }) {
    const g = dsaGraphParse(edges, 'directed', 'Topological sort');
    const L = (i) => g.names[i];
    const trace = new DsaTrace('graph');
    const indeg = g.names.map(() => 0);
    g.edges.forEach((e) => { indeg[e.v] += 1; });
    const queue = [];
    const order = [];
    let current = null;
    const show = (msg, line, hot = {}) => {
      const marks = {};
      queue.forEach((i) => { marks[L(i)] = 'compare'; });
      order.forEach((i) => { marks[L(i)] = 'done'; });
      if (current !== null) marks[L(current)] = 'active';
      const notes = {};
      g.names.forEach((name, i) => { if (!order.includes(i)) notes[name] = `in ${indeg[i]}`; });
      const used = {};
      g.edges.forEach((e) => { if (order.includes(e.u)) used[e.i] = 'dim'; });
      trace.step(msg, dsaGraphView(g, marks, { ...used, ...hot }, notes), { line, vars: { placed: order.length }, panels: [{ title: 'Queue (front first)', items: queue.map(L) }, { title: 'Indegrees left', items: g.names.map((name, i) => `${name}=${indeg[i]}`) }, { title: 'Order', items: order.map(L) }] });
    };
    show(`Count incoming edges for each vertex. A vertex with indegree 0 has nothing that must come before it.`, 1);
    g.names.forEach((name, i) => { if (indeg[i] === 0) queue.push(i); });
    show(queue.length ? `Queue every vertex with indegree 0: ${queue.map(L).join(' ')}.` : 'No vertex has indegree 0, so nothing can go first. That only happens when there is a cycle.', 2);
    while (queue.length) {
      current = queue.shift();
      order.push(current);
      show(`Dequeue ${L(current)} and put it next in the order. All its prerequisites are already placed.`, 4);
      g.adj[current].forEach(({ to, edge }) => {
        indeg[to] -= 1;
        if (indeg[to] === 0) queue.push(to);
        show(`Remove edge ${L(current)}>${L(to)}: indegree of ${L(to)} drops to ${indeg[to]}${indeg[to] === 0 ? `, so ${L(to)} is ready and joins the queue` : ''}.`, 5, { [edge]: 'active' });
      });
      current = null;
    }
    if (order.length < g.n) {
      const stuck = g.names.map((name, i) => i).filter((i) => !order.includes(i));
      const marks = {};
      stuck.forEach((i) => { marks[L(i)] = 'error'; });
      order.forEach((i) => { marks[L(i)] = 'done'; });
      trace.step(`The queue ran dry with only ${order.length} of ${g.n} vertices placed. ${stuck.map(L).join(' ')} each still wait for another unplaced vertex, which means they are on or behind a cycle. A cyclic graph has no topological order.`, dsaGraphView(g, marks, {}), { line: 6, vars: { placed: order.length } });
      return trace.finish('no order (cycle)');
    }
    trace.step(`All ${g.n} vertices placed: ${order.map(L).join(' ')}. Every edge points from an earlier vertex to a later one. Other valid orders may exist when the queue held several vertices at once.`, dsaGraphView(g, Object.fromEntries(order.map((i) => [L(i), 'found']))), { line: 6, vars: { placed: order.length } });
    return trace.finish(order.map(L).join(' '));
  }
});

// ---------------------------------------------------------------- shortest paths

function dsaGraphPaths(g, dist, prev, s) {
  return g.names.map((name, v) => {
    if (dist[v] === DSA_GRAPH_INF) return `${name}: unreachable`;
    const chain = [];
    for (let at = v; at !== -1; at = prev[at]) chain.unshift(g.names[at]);
    return `${chain.join('>')} (${dist[v]})`;
  }).filter((text, v) => v !== s);
}

dsaRegisterAlgo({
  id: 'graph-dijkstra',
  title: "Dijkstra's shortest paths",
  group: 'Shortest paths',
  kind: 'graph',
  lesson: 'dsa-graph-dijkstra',
  summary: 'Greedy: settle the unsettled vertex with the smallest known distance, then relax its edges. Non-negative weights only.',
  inputs: [dsaGraphEdgesField('A-B:4, A-C:2, B-C:1, B-D:5, C-D:8, C-E:10, D-E:2, D-F:6, E-F:3, G'), dsaGraphStartField],
  code: [
    'dist[all] = INF; dist[start] = 0',
    'repeat V times:',
    '  u = unsettled vertex with the smallest dist (stop if it is INF)',
    '  settle u: its distance is final',
    '  for each edge u-v with weight w:',
    '    if dist[u] + w < dist[v]: dist[v] = dist[u] + w; prev[v] = u',
    'INF at the end means unreachable'
  ],
  run({ edges, start }) {
    const g = dsaGraphParse(edges, 'any', "Dijkstra's algorithm");
    const s = dsaGraphVertex(g, start);
    const L = (i) => g.names[i];
    const trace = new DsaTrace('graph');
    const bad = g.edges.find((e) => (e.w === undefined ? 1 : e.w) < 0);
    if (bad) {
      trace.step(`Start at ${L(s)}.`, dsaGraphView(g), { line: 1 });
      trace.step(`Edge ${dsaGraphPair(g, bad)} has weight ${bad.w}, which is negative. Dijkstra is not supported with negative weights: it relies on a settled distance never improving later, and a negative edge can break that. Rather than print wrong distances, this lab stops. Use Bellman-Ford, which handles negative edges.`, dsaGraphView(g, { [L(bad.u)]: 'error', [L(bad.v)]: 'error' }, { [bad.i]: 'error' }), { line: 6 });
      return trace.finish(`unsupported: negative edge ${dsaGraphPair(g, bad)}:${bad.w}`);
    }
    const dist = g.names.map(() => DSA_GRAPH_INF);
    const prev = g.names.map(() => -1);
    const done = g.names.map(() => false);
    const settled = [];
    const tree = {};
    let current = null;
    const show = (msg, line, hot = {}) => {
      const marks = {};
      g.names.forEach((name, i) => { if (dist[i] !== DSA_GRAPH_INF) marks[name] = 'compare'; });
      settled.forEach((i) => { marks[L(i)] = 'done'; });
      if (current !== null) marks[L(current)] = 'active';
      const notes = {};
      g.names.forEach((name, i) => { notes[name] = dsaGraphFmt(dist[i]); });
      trace.step(msg, dsaGraphView(g, marks, { ...tree, ...hot }, notes), { line, vars: { settled: settled.length }, panels: [{ title: 'Distances from ' + L(s), items: g.names.map((name, i) => `${name}=${dsaGraphFmt(dist[i])}${done[i] ? ' (final)' : ''}`) }, { title: 'Settled order', items: settled.map(L) }] });
    };
    dist[s] = 0;
    show(`Every distance starts at INF (not reached yet) except ${L(s)} = 0, the distance from the start to itself.`, 1);
    for (let round = 0; round < g.n; round += 1) {
      let u = -1;
      for (let i = 0; i < g.n; i += 1) if (!done[i] && dist[i] !== DSA_GRAPH_INF && (u === -1 || dist[i] < dist[u])) u = i;
      if (u === -1) {
        current = null;
        show('Every unsettled vertex still has distance INF, so no remaining edge leads to it from the start. They are unreachable and the search stops.', 3);
        break;
      }
      done[u] = true;
      settled.push(u);
      current = u;
      show(`Pick ${L(u)}: the smallest distance (${dist[u]}) among unsettled vertices. With non-negative weights any other route would only be longer, so ${dist[u]} is final.`, 4);
      g.adj[u].forEach(({ to, w, edge }) => {
        if (done[to]) {
          show(`${L(to)} is already settled (final ${dist[to]}), so leave it.`, 5, { [edge]: 'dim' });
        } else if (dist[u] + w < dist[to]) {
          const old = dist[to];
          dist[to] = dist[u] + w;
          prev[to] = u;
          tree[edge] = 'found';
          show(`Relax ${L(u)}>${L(to)}: ${dist[u]} + ${w} = ${dist[to]} beats ${dsaGraphFmt(old)}, so update ${L(to)}.`, 6, { [edge]: 'active' });
        } else {
          show(`Relax ${L(u)}>${L(to)}: ${dist[u]} + ${w} = ${dist[u] + w} is not better than ${dsaGraphFmt(dist[to])}, so keep it.`, 6, { [edge]: 'dim' });
        }
      });
      current = null;
    }
    const lost = g.names.map((name, i) => i).filter((i) => dist[i] === DSA_GRAPH_INF);
    const marks = {};
    settled.forEach((i) => { marks[L(i)] = 'done'; });
    lost.forEach((i) => { marks[L(i)] = 'dim'; });
    const notes = {};
    g.names.forEach((name, i) => { notes[name] = dsaGraphFmt(dist[i]); });
    trace.step(`Done. ${lost.length ? `${lost.map(L).join(' ')} stayed at INF: unreachable from ${L(s)}, so they have no distance. ` : 'Every vertex was reached. '}Paths follow prev links back to the start.`, dsaGraphView(g, marks, tree, notes), { line: 7, vars: { settled: settled.length }, panels: [{ title: 'Shortest paths', items: dsaGraphPaths(g, dist, prev, s) }] });
    return trace.finish(g.names.map((name, i) => `${name}=${dsaGraphFmt(dist[i])}`).join(' '));
  }
});

dsaRegisterAlgo({
  id: 'graph-bellman-ford',
  title: 'Bellman-Ford',
  group: 'Shortest paths',
  kind: 'graph',
  lesson: 'dsa-graph-bellman',
  summary: 'Relaxes every edge V-1 times. Handles negative edges and detects negative cycles.',
  inputs: [dsaGraphEdgesField('A>B:4, A>C:5, B>C:-3, C>D:2, B>D:6, E>D:1'), dsaGraphStartField],
  code: [
    'dist[all] = INF; dist[start] = 0',
    'repeat V-1 rounds:',
    '  for each edge u>v with weight w:',
    '    if dist[u] is not INF and dist[u] + w < dist[v]: dist[v] = dist[u] + w',
    '  if nothing changed this round: stop early',
    'one more pass: any edge that still improves means a negative cycle',
    'otherwise the distances are final'
  ],
  run({ edges, start }) {
    const g = dsaGraphParse(edges, 'any', 'Bellman-Ford');
    const s = dsaGraphVertex(g, start);
    const L = (i) => g.names[i];
    const trace = new DsaTrace('graph');
    const arcs = [];
    g.edges.forEach((e) => {
      const w = e.w === undefined ? 1 : e.w;
      arcs.push({ u: e.u, v: e.v, w, edge: e.i });
      if (!e.directed) arcs.push({ u: e.v, v: e.u, w, edge: e.i });
    });
    const dist = g.names.map(() => DSA_GRAPH_INF);
    const prev = g.names.map(() => -1);
    dist[s] = 0;
    let round = 0;
    const show = (msg, line, hot = {}, marks = {}) => {
      const notes = {};
      g.names.forEach((name, i) => { notes[name] = dsaGraphFmt(dist[i]); if (!marks[name] && dist[i] !== DSA_GRAPH_INF) marks[name] = 'compare'; });
      trace.step(msg, dsaGraphView(g, marks, hot, notes), { line, vars: { round }, panels: [{ title: 'Distances from ' + L(s), items: g.names.map((name, i) => `${name}=${dsaGraphFmt(dist[i])}`) }] });
    };
    show(`Every distance starts at INF except ${L(s)} = 0.${g.directed ? '' : ' An undirected edge counts as two directed edges, one each way.'} A shortest path has at most V-1 = ${g.n - 1} edges, so ${g.n - 1} rounds are enough.`, 1);
    for (round = 1; round <= g.n - 1; round += 1) {
      let changed = false;
      for (const a of arcs) {
        if (dist[a.u] === DSA_GRAPH_INF) {
          show(`Round ${round}, ${L(a.u)}>${L(a.v)}: ${L(a.u)} has not been reached yet (INF), so there is nothing to extend.`, 4, { [a.edge]: 'dim' });
        } else if (dist[a.u] + a.w < dist[a.v]) {
          const old = dist[a.v];
          dist[a.v] = dist[a.u] + a.w;
          prev[a.v] = a.u;
          changed = true;
          show(`Round ${round}, ${L(a.u)}>${L(a.v)}: ${dist[a.u]} + (${a.w}) = ${dist[a.v]} beats ${dsaGraphFmt(old)}, so update ${L(a.v)}.`, 4, { [a.edge]: 'active' }, { [L(a.v)]: 'found' });
        } else {
          show(`Round ${round}, ${L(a.u)}>${L(a.v)}: ${dist[a.u]} + (${a.w}) = ${dist[a.u] + a.w} does not beat ${dsaGraphFmt(dist[a.v])}.`, 4, { [a.edge]: 'dim' });
        }
      }
      if (!changed) {
        show(`Round ${round} changed nothing, so later rounds cannot either. Stop early. The worst case is the full ${g.n - 1} rounds.`, 5);
        break;
      }
    }
    const bad = arcs.find((a) => dist[a.u] !== DSA_GRAPH_INF && dist[a.u] + a.w < dist[a.v]);
    if (bad) {
      show(`Extra pass: ${L(bad.u)}>${L(bad.v)} still improves (${dist[bad.u]} + (${bad.w}) < ${dist[bad.v]}) after ${g.n - 1} rounds. With no negative cycle that is impossible, so a negative cycle is reachable from ${L(s)}. Going round it lowers the total forever and shortest distances do not exist.`, 6, { [bad.edge]: 'error' }, { [L(bad.u)]: 'error', [L(bad.v)]: 'error' });
      return trace.finish('negative cycle');
    }
    const lost = g.names.filter((name, i) => dist[i] === DSA_GRAPH_INF);
    show(`Extra pass: no edge improves, so there is no negative cycle reachable from ${L(s)} and the distances are final.${lost.length ? ` ${lost.join(' ')} stayed INF: unreachable from ${L(s)}.` : ''}`, 7, {});
    return trace.finish(g.names.map((name, i) => `${name}=${dsaGraphFmt(dist[i])}`).join(' '));
  }
});

dsaRegisterAlgo({
  id: 'graph-floyd',
  title: 'Floyd-Warshall',
  group: 'Shortest paths',
  kind: 'table',
  lesson: 'dsa-graph-floyd',
  summary: 'All-pairs shortest paths: allow each vertex k in turn as a stop-over and improve every pair.',
  inputs: [dsaGraphEdgesField('A>B:3, A>D:7, B>C:1, C>D:2, D>A:6')],
  code: [
    'dist[i][j] = edge weight, 0 on the diagonal, INF if no edge',
    'for each k (the allowed stop-over):',
    '  for each i, for each j:',
    '    if dist[i][k] + dist[k][j] < dist[i][j]: update',
    'if any dist[i][i] < 0: negative cycle',
    'dist[i][j] is the shortest distance from i to j'
  ],
  run({ edges }) {
    const g = dsaGraphParse(edges, 'any', 'Floyd-Warshall');
    const L = (i) => g.names[i];
    const trace = new DsaTrace('table');
    const d = g.names.map((a, i) => g.names.map((b, j) => (i === j ? 0 : DSA_GRAPH_INF)));
    g.edges.forEach((e) => {
      const w = e.w === undefined ? 1 : e.w;
      d[e.u][e.v] = Math.min(d[e.u][e.v], w);
      if (!e.directed) d[e.v][e.u] = Math.min(d[e.v][e.u], w);
    });
    const show = (msg, line, marks = {}, vars = {}) => trace.step(msg, { rows: g.names, cols: g.names, cells: d.map((row) => row.map(dsaGraphFmt)), marks }, { line, vars });
    show('Start with the direct edges: 0 on the diagonal, the edge weight where an edge exists, INF where you cannot go in one step.', 1);
    for (let k = 0; k < g.n; k += 1) {
      let improved = 0;
      for (let i = 0; i < g.n; i += 1) {
        for (let j = 0; j < g.n; j += 1) {
          if (d[i][k] === DSA_GRAPH_INF || d[k][j] === DSA_GRAPH_INF) continue;
          if (d[i][k] + d[k][j] < d[i][j]) {
            const old = d[i][j];
            d[i][j] = d[i][k] + d[k][j];
            improved += 1;
            show(`k=${L(k)}: ${L(i)} to ${L(j)} through ${L(k)} costs ${d[i][k]} + ${d[k][j]} = ${d[i][j]}, better than ${dsaGraphFmt(old)}. Update.`, 4, { [`${i},${j}`]: 'found', [`${i},${k}`]: 'compare', [`${k},${j}`]: 'compare' }, { k: L(k), i: L(i), j: L(j) });
          }
        }
      }
      show(`Finished k=${L(k)}: ${improved ? `${improved} pair${improved === 1 ? '' : 's'} improved` : 'no pair improved'}. Every shortest path that only uses {${g.names.slice(0, k + 1).join(', ')}} as stop-overs is now correct.`, 2, {}, { k: L(k) });
    }
    const neg = g.names.map((name, i) => i).filter((i) => d[i][i] < 0);
    if (neg.length) {
      show(`${neg.map(L).join(' ')} can reach itself with a negative total, so a negative cycle exists and the other entries are not trustworthy.`, 5, Object.fromEntries(neg.map((i) => [`${i},${i}`, 'error'])));
      return trace.finish('negative cycle');
    }
    show(`Done. Row r, column c is the shortest distance from r to c. INF means c cannot be reached from r${d.some((row) => row.includes(DSA_GRAPH_INF)) ? ' (there are some in this table)' : ''}.`, 6);
    return trace.finish(d.map((row) => row.map(dsaGraphFmt).join(' ')).join(' / '));
  }
});

// ---------------------------------------------------------------- spanning trees and DSU

// Union-find over 0..n-1 with path compression and union by rank.
class DsaGraphDsu {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = Array(n).fill(0);
    this.sets = n;
    this.path = [];
  }

  find(x) {
    const path = [x];
    let root = x;
    while (this.parent[root] !== root) { root = this.parent[root]; path.push(root); }
    path.forEach((p) => { this.parent[p] = root; });
    this.path = path;
    return root;
  }

  // Joins two roots; the lower rank goes under the higher. Equal ranks: b under a, and a's rank grows.
  link(a, b) {
    let top = a;
    let under = b;
    if (this.rank[top] < this.rank[under]) { top = b; under = a; }
    this.parent[under] = top;
    if (this.rank[top] === this.rank[under]) this.rank[top] += 1;
    this.sets -= 1;
    return { top, under };
  }

  union(a, b) {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra === rb) return false;
    this.link(ra, rb);
    return true;
  }
}

function dsaGraphMstResult(g, chosen) {
  const total = chosen.reduce((sum, e) => sum + (e.w === undefined ? 1 : e.w), 0);
  return `total=${total} edges=${chosen.map((e) => dsaGraphPair(g, e)).join(' ') || '(none)'}${chosen.length < g.n - 1 ? ' partial' : ''}`;
}

dsaRegisterAlgo({
  id: 'graph-prim',
  title: "Prim's minimum spanning tree",
  group: 'Spanning trees',
  kind: 'graph',
  lesson: 'dsa-graph-prim',
  summary: 'Grows one tree from the start vertex by always adding the cheapest edge that leaves it.',
  inputs: [dsaGraphEdgesField('A-B:4, A-C:2, B-C:1, B-D:5, C-D:8, C-E:10, D-E:2, D-F:6, E-F:3'), dsaGraphStartField],
  code: [
    'tree = {start}',
    'repeat while some edge has exactly one end in the tree:',
    '  pick the cheapest such edge (ties: first in the list)',
    '  add its outside end to the tree; add the edge to the answer',
    'if the tree holds fewer than V vertices, the graph is disconnected'
  ],
  run({ edges, start }) {
    const g = dsaGraphParse(edges, 'undirected', "Prim's algorithm");
    const s = dsaGraphVertex(g, start);
    const L = (i) => g.names[i];
    const trace = new DsaTrace('graph');
    const inTree = new Set([s]);
    const chosen = [];
    const picked = {};
    const show = (msg, line, hot = {}, cand = []) => {
      const marks = {};
      inTree.forEach((i) => { marks[L(i)] = 'done'; });
      trace.step(msg, dsaGraphView(g, marks, { ...picked, ...hot }), { line, vars: { treeSize: inTree.size, total: chosen.reduce((t, e) => t + (e.w === undefined ? 1 : e.w), 0) }, panels: [{ title: 'Tree vertices', items: [...inTree].map(L).sort() }, { title: 'Edges leaving the tree', items: cand.map((e) => `${dsaGraphPair(g, e)}:${e.w === undefined ? 1 : e.w}`) }] });
    };
    show(`Start the tree at ${L(s)} alone. The tree only ever grows by one vertex at a time.`, 1);
    for (;;) {
      const cand = g.edges.filter((e) => inTree.has(e.u) !== inTree.has(e.v));
      if (!cand.length) break;
      let best = cand[0];
      cand.forEach((e) => { if ((e.w === undefined ? 1 : e.w) < (best.w === undefined ? 1 : best.w)) best = e; });
      const out = inTree.has(best.u) ? best.v : best.u;
      show(`${cand.length} edge${cand.length === 1 ? '' : 's'} cross from the tree to outside. The cheapest is ${dsaGraphPair(g, best)} (${best.w === undefined ? 1 : best.w}).`, 3, { [best.i]: 'active' }, cand);
      inTree.add(out);
      chosen.push(best);
      picked[best.i] = 'found';
      show(`Add ${L(out)} and the edge ${dsaGraphPair(g, best)}. Edges inside the tree are no longer candidates, which is how Prim avoids cycles.`, 4, {}, g.edges.filter((e) => inTree.has(e.u) !== inTree.has(e.v)));
    }
    const left = g.names.filter((name, i) => !inTree.has(i));
    show(left.length
      ? `No edge leaves the tree, yet ${left.join(' ')} ${left.length === 1 ? 'is' : 'are'} still outside. The graph is disconnected, so no spanning tree exists. Prim only spans the component of ${L(s)}; run it from each component for a spanning forest.`
      : `The tree holds all ${g.n} vertices with ${chosen.length} edges, total weight ${chosen.reduce((t, e) => t + (e.w === undefined ? 1 : e.w), 0)}. A spanning tree of V vertices always has V-1 edges.`, 5);
    return trace.finish(dsaGraphMstResult(g, chosen));
  }
});

dsaRegisterAlgo({
  id: 'graph-kruskal',
  title: "Kruskal's minimum spanning tree",
  group: 'Spanning trees',
  kind: 'graph',
  lesson: 'dsa-graph-kruskal',
  summary: 'Sorts edges by weight and keeps each one that joins two different sets, tracked by a real union-find.',
  inputs: [dsaGraphEdgesField('A-B:4, A-C:2, B-C:1, B-D:5, C-D:8, C-E:10, D-E:2, D-F:6, E-F:3')],
  code: [
    'sort edges by weight (ties: list order)',
    'make each vertex its own set',
    'for each edge u-v in order:',
    '  if find(u) != find(v): union them, keep the edge',
    '  else: skip it (it would close a cycle)',
    'fewer than V-1 kept edges: the graph is disconnected (a forest)'
  ],
  run({ edges }) {
    const g = dsaGraphParse(edges, 'undirected', "Kruskal's algorithm");
    const L = (i) => g.names[i];
    const trace = new DsaTrace('graph');
    const w = (e) => (e.w === undefined ? 1 : e.w);
    const sorted = [...g.edges].sort((p, q) => w(p) - w(q) || p.i - q.i);
    const dsu = new DsaGraphDsu(g.n);
    const chosen = [];
    const picked = {};
    const show = (msg, line, hot = {}, active = []) => {
      const marks = {};
      active.forEach((i) => { marks[L(i)] = 'active'; });
      const notes = {};
      g.names.forEach((name, i) => { notes[name] = `set ${L(dsu.parent[i])}`; });
      trace.step(msg, dsaGraphView(g, marks, { ...picked, ...hot }, notes), { line, vars: { kept: chosen.length, sets: dsu.sets }, panels: [{ title: 'Parent array', items: g.names.map((name, i) => `${name}->${L(dsu.parent[i])}`) }, { title: 'Sorted edges', items: sorted.map((e) => `${dsaGraphPair(g, e)}:${w(e)}`) }] });
    };
    show(`Sort the ${g.edges.length} edges by weight. Each vertex starts as its own set (parent of itself).`, 1);
    sorted.forEach((e) => {
      const ru = dsu.find(e.u);
      const rv = dsu.find(e.v);
      if (ru === rv) {
        show(`Edge ${dsaGraphPair(g, e)} (${w(e)}): ${L(e.u)} and ${L(e.v)} already share the set led by ${L(ru)}. Adding it would close a cycle, so skip it.`, 5, { [e.i]: 'error' }, [e.u, e.v]);
      } else {
        dsu.link(ru, rv);
        chosen.push(e);
        picked[e.i] = 'found';
        show(`Edge ${dsaGraphPair(g, e)} (${w(e)}): ${L(e.u)} is in the set led by ${L(ru)}, ${L(e.v)} in the set led by ${L(rv)}. Different sets, so keep the edge and merge them.`, 4, {}, [e.u, e.v]);
      }
    });
    show(chosen.length < g.n - 1
      ? `Only ${chosen.length} edges kept but a spanning tree of ${g.n} vertices needs ${g.n - 1}. The graph is disconnected (${dsu.sets} sets), so the result is a minimum spanning forest.`
      : `${chosen.length} edges kept, total ${chosen.reduce((t, e) => t + w(e), 0)}. One set remains, so the tree spans every vertex.`, 6);
    return trace.finish(dsaGraphMstResult(g, chosen));
  }
});

dsaRegisterAlgo({
  id: 'graph-dsu',
  title: 'Disjoint set union',
  group: 'Spanning trees',
  kind: 'array',
  lesson: 'dsa-graph-dsu',
  summary: 'Union-find on a parent array, with path compression and union by rank.',
  inputs: [
    { key: 'count', label: 'Elements (0 to n-1)', type: 'int', default: 6, minValue: 2, maxValue: 10 },
    { key: 'ops', label: 'Operations', type: 'text', default: 'U0-1, U2-3, U1-3, F3, U4-5', maxLength: 120, pattern: '^\\s*(?:U\\d-\\d|F\\d)(?:\\s*,\\s*(?:U\\d-\\d|F\\d))*\\s*$', patternHelp: 'write U0-1 to union, F3 to find, separated by commas (digits 0 to 9)' }
  ],
  code: [
    'find(x): walk parent links to the root',
    '  then point every vertex on the path directly at the root',
    'union(a, b): ra = find(a); rb = find(b); if equal, already joined',
    '  lower rank goes under higher rank',
    '  equal ranks: rb under ra, and rank[ra] grows by 1'
  ],
  run({ count, ops }) {
    const trace = new DsaTrace('array');
    const dsu = new DsaGraphDsu(count);
    const list = ops.split(',').map((t) => t.trim());
    const finds = [];
    const show = (msg, line, marks = {}) => trace.step(msg, { cells: [...dsu.parent], marks, pointers: {}, aux: [{ label: 'rank', cells: [...dsu.rank] }, { label: 'index', cells: dsu.parent.map((p, i) => i) }] }, { line, vars: { sets: dsu.sets }, panels: [{ title: 'Sets', items: Object.values(dsu.parent.reduce((acc, p, i) => { const r = (() => { let x = i; while (dsu.parent[x] !== x) x = dsu.parent[x]; return x; })(); (acc[r] = acc[r] || []).push(i); return acc; }, {})).map((m) => `{${m.join(', ')}}`) }, { title: 'Find results', items: finds }] });
    show(`Every element is its own root: parent[i] = i, rank 0, so there are ${count} sets. The top row is parent, the row below is rank.`, 1);
    list.forEach((op) => {
      const nums = op.slice(1).split('-').map(Number);
      nums.forEach((x) => { if (x >= count) throw new Error(`${op}: element ${x} is out of range 0 to ${count - 1}.`); });
      if (op[0] === 'F') {
        const x = nums[0];
        const before = dsu.parent.slice();
        const root = dsu.find(x);
        const hops = dsu.path;
        const marks = {};
        hops.forEach((p) => { marks[p] = 'compare'; });
        marks[root] = 'found';
        finds.push(`find(${x}) = ${root}`);
        const moved = hops.filter((p) => before[p] !== root && p !== root);
        show(`find(${x}): follow parents ${hops.join(' -> ')}; the root is ${root}. ${moved.length ? `Path compression now points ${moved.join(', ')} straight at ${root}, so the next find is faster.` : 'Everything on the path already pointed at the root, so nothing changes.'}`, 2, marks);
      } else {
        const [a, b] = nums;
        const ra = dsu.find(a);
        const rb = dsu.find(b);
        if (ra === rb) {
          show(`union(${a}, ${b}): both have root ${ra}, so they are already in one set and nothing changes.`, 3, { [ra]: 'found' });
        } else {
          const rankA = dsu.rank[ra];
          const rankB = dsu.rank[rb];
          const { top, under } = dsu.link(ra, rb);
          show(`union(${a}, ${b}): roots ${ra} (rank ${rankA}) and ${rb} (rank ${rankB}). ${rankA === rankB ? `Equal ranks, so ${under} goes under ${top} and ${top}'s rank rises to ${dsu.rank[top]}.` : `${under} has the lower rank, so it goes under ${top} and no rank changes. The tree stays shallow.`}`, rankA === rankB ? 5 : 4, { [top]: 'found', [under]: 'active' });
        }
      }
    });
    return trace.finish(`parent=${dsu.parent.join(' ')} rank=${dsu.rank.join(' ')} sets=${dsu.sets}`);
  }
});
