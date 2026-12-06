// Trees: real node objects with real left/right references. Every view is read back
// by walking those references from the root, so a mis-wired pointer shows up as a
// wrong picture. Heaps keep a real array and derive the tree picture from it.

class DsaTreeNode {
  constructor(id, value) {
    this.id = id;
    this.value = value;
    this.left = null;
    this.right = null;
  }
}

// Height in edges: an empty tree is -1, a leaf is 0. Always recomputed from the links.
function dsaTreeHeight(node) {
  return node ? 1 + Math.max(dsaTreeHeight(node.left), dsaTreeHeight(node.right)) : -1;
}

function dsaTreeBalance(node) {
  return node ? dsaTreeHeight(node.left) - dsaTreeHeight(node.right) : 0;
}

function dsaTreeOrder(node, order, out = []) {
  if (!node) return out;
  if (order === 'pre') out.push(node.value);
  dsaTreeOrder(node.left, order, out);
  if (order === 'in') out.push(node.value);
  dsaTreeOrder(node.right, order, out);
  if (order === 'post') out.push(node.value);
  return out;
}

// Walks the links from root (plus any unattached nodes) and returns the tree view.
function dsaTreeView(root, marks = {}, note = null, loose = []) {
  const nodes = [];
  const seen = new Set();
  const add = (node) => {
    if (!node || seen.has(node.id)) return;
    seen.add(node.id);
    const entry = { id: node.id, value: node.value, left: node.left ? node.left.id : null, right: node.right ? node.right.id : null };
    const text = note ? note(node) : null;
    if (text !== null && text !== undefined) entry.note = String(text);
    nodes.push(entry);
    add(node.left);
    add(node.right);
  };
  add(root);
  loose.forEach(add);
  return { nodes, root: root ? root.id : null, marks };
}

// Level-order text: node i has children 2i+1 and 2i+2, and # is an empty slot. The C programs
// build their trees the same way, so one string describes the same tree in both.
const DSA_TREE_INPUT = {
  key: 'tree',
  label: 'Tree in level order (# is an empty slot)',
  type: 'text',
  default: '1 2 3 4 5 # 6',
  maxLength: 45,
  pattern: '^[-0-9# ]+$',
  patternHelp: 'use whole numbers and # separated by spaces'
};

function dsaTreeParse(text) {
  const tokens = text.trim().split(/\s+/);
  if (tokens.length > 15) throw new Error('Tree: use at most 15 positions.');
  const slots = tokens.map((token) => {
    if (token === '#') return null;
    if (!/^-?\d+$/.test(token)) throw new Error(`Tree: "${token}" must be a whole number or # for an empty slot.`);
    return Number(token);
  });
  const build = (i) => {
    if (i >= slots.length || slots[i] === null) return null;
    const node = new DsaTreeNode(`n${i}`, slots[i]);
    node.left = build(2 * i + 1);
    node.right = build(2 * i + 2);
    return node;
  };
  return build(0);
}

// Depth-first traversals with a visible call stack.
function dsaRegisterDfs(order, title, code, visitLine) {
  const name = `${order}order`;
  dsaRegisterAlgo({
    id: `tree-${name}`,
    title,
    group: 'Binary trees',
    kind: 'tree',
    lesson: 'dsa-tree-traversal',
    summary: `Recursive ${name}: the call stack is shown, and the visit happens ${order === 'pre' ? 'before' : order === 'in' ? 'between' : 'after'} the two recursive calls.`,
    inputs: [DSA_TREE_INPUT],
    code,
    run({ tree }) {
      const root = dsaTreeParse(tree);
      const trace = new DsaTrace('tree');
      const out = [];
      const stack = [];
      const done = new Set();
      const snap = (msg, line) => {
        const marks = {};
        done.forEach((id) => { marks[id] = 'done'; });
        if (stack.length) marks[stack[stack.length - 1].id] = 'active';
        trace.step(msg, dsaTreeView(root, marks), {
          line,
          vars: { current: stack.length ? stack[stack.length - 1].value : 'NULL' },
          panels: [{ title: 'Call stack (top last)', items: stack.map((n) => `${name}(${n.value})`) }, { title: 'Output so far', items: out.slice() }]
        });
      };
      const visit = (node) => {
        out.push(node.value);
        done.add(node.id);
        snap(`Visit ${node.value}: append it to the output.`, visitLine);
      };
      const go = (node, who) => {
        if (!node) {
          snap(`${who} is NULL, so ${name}(NULL) returns at once.`, 2);
          return;
        }
        stack.push(node);
        snap(`Call ${name}(${node.value}). It is not NULL, so the function goes on.`, 1);
        if (order === 'pre') visit(node);
        go(node.left, `The left child of ${node.value}`);
        if (order === 'in') visit(node);
        go(node.right, `The right child of ${node.value}`);
        if (order === 'post') visit(node);
        stack.pop();
        snap(`${name}(${node.value}) has finished and returns to its caller.`, null);
      };
      if (!root) {
        snap('The tree is empty, so root is NULL and the first call returns at once.', 2);
        snap('Nothing was visited.', null);
        return trace.finish('empty');
      }
      go(root, 'The root');
      return trace.finish(out.join(' '));
    }
  });
}

dsaRegisterDfs('pre', 'Preorder traversal', [
  'preorder(node):', '  if node is NULL: return', '  visit(node)', '  preorder(node.left)', '  preorder(node.right)'
], 3);
dsaRegisterDfs('in', 'Inorder traversal', [
  'inorder(node):', '  if node is NULL: return', '  inorder(node.left)', '  visit(node)', '  inorder(node.right)'
], 4);
dsaRegisterDfs('post', 'Postorder traversal', [
  'postorder(node):', '  if node is NULL: return', '  postorder(node.left)', '  postorder(node.right)', '  visit(node)'
], 5);

dsaRegisterAlgo({
  id: 'tree-iterative',
  title: 'Iterative traversal with a stack',
  group: 'Binary trees',
  kind: 'tree',
  lesson: 'dsa-tree-traversal',
  summary: 'The same three orders without recursion: an explicit stack does the job of the call stack.',
  inputs: [
    DSA_TREE_INPUT,
    { key: 'order', label: 'Order (pre, in or post)', type: 'text', default: 'in', maxLength: 4, pattern: '^(pre|in|post)$', patternHelp: 'type pre, in or post' }
  ],
  code: [
    'cur = root; stack = empty',
    'while cur is not NULL or the stack is not empty:',
    '  if cur is not NULL:',
    '    preorder: visit cur',
    '    push cur',
    '    cur = cur.left',
    '  else: top = peek(stack)',
    '    postorder: if top.right is unfinished, cur = top.right, continue',
    '    pop top',
    '    inorder and postorder: visit top',
    '    preorder and inorder: cur = top.right'
  ],
  run({ tree, order }) {
    const root = dsaTreeParse(tree);
    const trace = new DsaTrace('tree');
    const stack = [];
    const out = [];
    const done = new Set();
    let cur = root;
    let last = null;
    const snap = (msg, line) => {
      const marks = {};
      done.forEach((id) => { marks[id] = 'done'; });
      if (stack.length) marks[stack[stack.length - 1].id] = 'active';
      if (cur) marks[cur.id] = 'compare';
      trace.step(msg, dsaTreeView(root, marks), {
        line,
        vars: { order, cur: cur ? cur.value : 'NULL', stackSize: stack.length },
        panels: [{ title: 'Stack (top last)', items: stack.map((n) => n.value) }, { title: 'Output so far', items: out.slice() }]
      });
    };
    const visit = (node, line) => {
      out.push(node.value);
      done.add(node.id);
      snap(`Visit ${node.value}: append it to the output.`, line);
    };
    snap(root ? `Start with cur at the root (${root.value}) and an empty stack.` : 'The tree is empty: cur is NULL and the stack is empty, so the loop never runs.', 1);
    while (cur || stack.length) {
      if (cur) {
        if (order === 'pre') visit(cur, 4);
        stack.push(cur);
        snap(`Push ${cur.value}. We must come back to it after its left subtree.`, 5);
        cur = cur.left;
        snap(cur ? `Move cur to the left child, ${cur.value}.` : 'The left child is NULL, so cur becomes NULL and we turn back to the stack.', 6);
      } else {
        const top = stack[stack.length - 1];
        snap(`cur is NULL, so look at the top of the stack: ${top.value}.`, 7);
        if (order === 'post' && top.right && top.right !== last) {
          cur = top.right;
          snap(`${top.value} has a right subtree we have not finished, so go right to ${cur.value} before visiting ${top.value}.`, 8);
        } else {
          stack.pop();
          snap(`Pop ${top.value} off the stack.`, 9);
          if (order !== 'pre') visit(top, 10);
          last = top;
          if (order !== 'post') {
            cur = top.right;
            snap(cur ? `Move cur to the right child of ${top.value}, which is ${cur.value}.` : `${top.value} has no right child, so cur stays NULL and we pop again.`, 11);
          }
        }
      }
    }
    snap('cur is NULL and the stack is empty: the traversal is complete.', 2);
    return trace.finish(out.length ? out.join(' ') : 'empty');
  }
});

dsaRegisterAlgo({
  id: 'tree-levelorder',
  title: 'Level-order traversal with a queue',
  group: 'Binary trees',
  kind: 'tree',
  lesson: 'dsa-tree-levelorder',
  summary: 'Visits the tree one level at a time. A queue holds the nodes waiting to be visited.',
  inputs: [DSA_TREE_INPUT],
  code: [
    'queue = [root]',
    'while the queue is not empty:',
    '  node = dequeue()',
    '  visit(node)',
    '  if node.left exists: enqueue(node.left)',
    '  if node.right exists: enqueue(node.right)'
  ],
  run({ tree }) {
    const root = dsaTreeParse(tree);
    const trace = new DsaTrace('tree');
    const queue = root ? [root] : [];
    const out = [];
    const done = new Set();
    const snap = (msg, line, current) => {
      const marks = {};
      done.forEach((id) => { marks[id] = 'done'; });
      queue.forEach((n) => { marks[n.id] = 'compare'; });
      if (current) marks[current.id] = 'active';
      trace.step(msg, dsaTreeView(root, marks), {
        line,
        vars: { queueLength: queue.length },
        panels: [{ title: 'Queue (front first)', items: queue.map((n) => n.value) }, { title: 'Output so far', items: out.slice() }]
      });
    };
    snap(root ? `Put the root (${root.value}) in the queue.` : 'The tree is empty, so there is nothing to enqueue.', 1);
    while (queue.length) {
      const node = queue.shift();
      snap(`Dequeue ${node.value} from the front of the queue.`, 3, node);
      out.push(node.value);
      done.add(node.id);
      snap(`Visit ${node.value}: append it to the output.`, 4, node);
      const kids = [node.left, node.right].filter(Boolean);
      kids.forEach((kid) => queue.push(kid));
      snap(kids.length ? `Enqueue the children of ${node.value}: ${kids.map((k) => k.value).join(' and ')}. They go to the back, so every node of this level is served before the next level.` : `${node.value} has no children, so nothing is enqueued.`, kids.length ? 5 : 4, node);
    }
    snap('The queue is empty: every node has been visited.', 2);
    return trace.finish(out.length ? out.join(' ') : 'empty');
  }
});

// A binary search tree built by repeated insertion. Duplicates are ignored.
class DsaBstSim {
  constructor(values = []) {
    this.root = null;
    this.count = 0;
    values.forEach((value) => this.insertQuiet(value));
  }

  alloc(value) {
    this.count += 1;
    return new DsaTreeNode(`n${this.count}`, value);
  }

  insertQuiet(value) {
    if (!this.root) { this.root = this.alloc(value); return; }
    let cur = this.root;
    for (;;) {
      if (value === cur.value) return;
      const side = value < cur.value ? 'left' : 'right';
      if (!cur[side]) { cur[side] = this.alloc(value); return; }
      cur = cur[side];
    }
  }

  view(marks = {}, loose = [], note = null) {
    return dsaTreeView(this.root, marks, note, loose);
  }

  inorder() {
    return dsaTreeOrder(this.root, 'in');
  }
}

const DSA_BST_VALUES = { key: 'values', label: 'Insertion order of the starting tree', type: 'ints', default: '50 30 70 20 40 60 80', max: 12 };

dsaRegisterAlgo({
  id: 'bst-insert',
  title: 'BST insertion',
  group: 'Binary search trees',
  kind: 'tree',
  lesson: 'dsa-bst-insert',
  summary: 'Walks down comparing at each node until it reaches the empty slot where the value belongs.',
  inputs: [DSA_BST_VALUES, { key: 'value', label: 'Value to insert', type: 'int', default: 45, minValue: -999, maxValue: 999 }],
  code: [
    'link = address of root',
    'while *link is a node:',
    '  if value == node.value: duplicate, stop',
    '  link = value < node.value ? address of node.left : address of node.right',
    'node = allocate(value)',
    '*link = node'
  ],
  run({ values, value }) {
    const t = new DsaBstSim(values);
    const trace = new DsaTrace('tree');
    trace.step(t.root ? `Start with the tree built from ${values.join(', ')}. Its inorder walk is ${t.inorder().join(' ')}.` : 'The tree is empty, so root is NULL.', t.view(), { vars: { value } });
    if (!t.root) {
      const first = t.alloc(value);
      trace.step(`root is NULL, so the empty slot is the root itself. Allocate a node for ${value}.`, t.view({ [first.id]: 'active' }, [first]), { line: 5, vars: { value } });
      t.root = first;
      trace.step(`Point root at the new node. The tree now holds ${value}.`, t.view({ [first.id]: 'found' }), { line: 6, vars: { value } });
      return trace.finish(String(value));
    }
    const path = [];
    let cur = t.root;
    let side = null;
    for (;;) {
      path.push(cur);
      const marks = {};
      path.forEach((n) => { marks[n.id] = 'active'; });
      marks[cur.id] = 'compare';
      if (value === cur.value) {
        marks[cur.id] = 'error';
        trace.step(`${value} equals ${cur.value}. This BST stores no duplicates, so nothing is inserted.`, t.view(marks), { line: 3, vars: { value } });
        return trace.finish(t.inorder().join(' '));
      }
      side = value < cur.value ? 'left' : 'right';
      trace.step(`Compare ${value} with ${cur.value}: ${value < cur.value ? 'smaller, so go left' : 'larger, so go right'}.`, t.view(marks), { line: 4, vars: { value, node: cur.value } });
      if (!cur[side]) break;
      cur = cur[side];
    }
    const node = t.alloc(value);
    const dim = {};
    path.forEach((n) => { dim[n.id] = 'active'; });
    dim[node.id] = 'found';
    trace.step(`The ${side} slot of ${cur.value} is NULL, so ${value} belongs there. Allocate a node; it is not linked yet.`, t.view(dim, [node]), { line: 5, vars: { value } });
    cur[side] = node;
    trace.step(`Store the new node's address in ${cur.value}'s ${side} pointer. Inorder is still sorted: ${t.inorder().join(' ')}.`, t.view({ [node.id]: 'found' }), { line: 6, vars: { value } });
    return trace.finish(t.inorder().join(' '));
  }
});

dsaRegisterAlgo({
  id: 'bst-search',
  title: 'BST search',
  group: 'Binary search trees',
  kind: 'tree',
  lesson: 'dsa-bst-insert',
  summary: 'Each comparison throws away one whole subtree.',
  inputs: [DSA_BST_VALUES, { key: 'key', label: 'Value to find', type: 'int', default: 60, minValue: -999, maxValue: 999 }],
  code: [
    'walk = root; depth = 0',
    'while walk is not NULL:',
    '  if key == walk.value: found at depth',
    '  walk = key < walk.value ? walk.left : walk.right',
    '  depth = depth + 1',
    'walk is NULL: not found'
  ],
  run({ values, key }) {
    const t = new DsaBstSim(values);
    const trace = new DsaTrace('tree');
    trace.step(t.root ? `Search for ${key}. Start at the root.` : 'The tree is empty, so root is NULL.', t.view(), { line: 1, vars: { key, depth: 0 } });
    const path = [];
    let walk = t.root;
    let depth = 0;
    while (walk) {
      path.push(walk);
      const marks = {};
      path.forEach((n) => { marks[n.id] = 'dim'; });
      marks[walk.id] = 'compare';
      if (key === walk.value) {
        marks[walk.id] = 'found';
        trace.step(`${key} equals ${walk.value}: found at depth ${depth}.`, t.view(marks), { line: 3, vars: { key, depth } });
        return trace.finish(`found at depth ${depth}`);
      }
      trace.step(`Compare ${key} with ${walk.value}: ${key < walk.value ? 'smaller, so the answer can only be in the left subtree' : 'larger, so the answer can only be in the right subtree'}.`, t.view(marks), { line: 4, vars: { key, depth } });
      walk = key < walk.value ? walk.left : walk.right;
      depth += 1;
    }
    const marks = {};
    path.forEach((n) => { marks[n.id] = 'dim'; });
    trace.step(`walk is NULL after ${path.length} comparison${path.length === 1 ? '' : 's'}: ${key} is not in the tree.`, t.view(marks), { line: 6, vars: { key, depth } });
    return trace.finish('not found');
  }
});

dsaRegisterAlgo({
  id: 'bst-minmax',
  title: 'BST minimum and maximum',
  group: 'Binary search trees',
  kind: 'tree',
  lesson: 'dsa-bst-insert',
  summary: 'The minimum is the leftmost node and the maximum is the rightmost node.',
  inputs: [DSA_BST_VALUES],
  code: [
    'walk = root',
    'while walk.left exists: walk = walk.left',
    'min = walk.value',
    'walk = root',
    'while walk.right exists: walk = walk.right',
    'max = walk.value'
  ],
  run({ values }) {
    const t = new DsaBstSim(values);
    const trace = new DsaTrace('tree');
    if (!t.root) {
      trace.step('The tree is empty, so there is no minimum or maximum.', t.view(), { line: 1 });
      trace.step('A real program must check for NULL before reading walk->value.', t.view(), { line: 1 });
      return trace.finish('empty');
    }
    const result = {};
    [['left', 'min', 2, 3], ['right', 'max', 5, 6]].forEach(([side, name, loopLine, endLine]) => {
      let walk = t.root;
      const path = [walk];
      trace.step(`Start at the root (${walk.value}) to find the ${name === 'min' ? 'smallest' : 'largest'} value.`, t.view({ [walk.id]: 'compare' }), { line: loopLine - 1 });
      while (walk[side]) {
        walk = walk[side];
        path.push(walk);
        const marks = {};
        path.forEach((n) => { marks[n.id] = 'dim'; });
        marks[walk.id] = 'compare';
        trace.step(`Go ${side} to ${walk.value}. Smaller values are always on the left and larger on the right, so keep going ${side}.`, t.view(marks), { line: loopLine });
      }
      result[name] = walk.value;
      trace.step(`${walk.value} has no ${side} child, so it is the ${name === 'min' ? 'minimum' : 'maximum'}.`, t.view({ [walk.id]: 'found' }), { line: endLine, vars: { [name]: walk.value } });
    });
    return trace.finish(`min ${result.min} max ${result.max}`);
  }
});

dsaRegisterAlgo({
  id: 'bst-delete',
  title: 'BST deletion',
  group: 'Binary search trees',
  kind: 'tree',
  lesson: 'dsa-bst-delete',
  summary: 'Three cases: a leaf, a node with one child, and a node with two children (replace it with its inorder successor).',
  inputs: [
    { key: 'values', label: 'Insertion order of the starting tree', type: 'ints', default: '50 30 70 20 40 60 80 65', max: 12 },
    { key: 'key', label: 'Value to delete', type: 'int', default: 30, minValue: -999, maxValue: 999 }
  ],
  code: [
    'find the node, remembering its parent',
    'if it is not there: nothing to delete',
    'leaf: the parent forgets it',
    'one child: the parent points at that child instead',
    'two children: find the smallest node in the right subtree (the successor)',
    '  copy the successor\'s value into this node',
    '  delete the successor, which has no left child',
    'free the removed node'
  ],
  run({ values, key }) {
    const t = new DsaBstSim(values);
    const trace = new DsaTrace('tree');
    trace.step(`Delete ${key}. First find it, remembering the parent so we can rewire it.`, t.view(), { line: 1, vars: { key } });
    let parent = null;
    let side = null;
    let cur = t.root;
    const path = [];
    while (cur && cur.value !== key) {
      path.push(cur);
      const marks = {};
      path.forEach((n) => { marks[n.id] = 'dim'; });
      marks[cur.id] = 'compare';
      trace.step(`Compare ${key} with ${cur.value}: ${key < cur.value ? 'smaller, go left' : 'larger, go right'}.`, t.view(marks), { line: 1, vars: { key } });
      parent = cur;
      side = key < cur.value ? 'left' : 'right';
      cur = cur[side];
    }
    if (!cur) {
      trace.step(`Reached NULL: ${key} is not in the tree, so nothing changes.`, t.view(), { line: 2, vars: { key } });
      return trace.finish(t.inorder().join(' '));
    }
    const kind = cur.left && cur.right ? 'two' : cur.left || cur.right ? 'one' : 'leaf';
    trace.step(`Found ${key}. It has ${kind === 'two' ? 'two children' : kind === 'one' ? 'one child' : 'no children (a leaf)'}.`, t.view({ [cur.id]: 'found' }), { line: kind === 'two' ? 5 : kind === 'one' ? 4 : 3, vars: { key } });
    let target = cur;
    let targetParent = parent;
    let targetSide = side;
    if (kind === 'two') {
      let succParent = cur;
      let succ = cur.right;
      trace.step(`Two children, so removing the node would cut off a subtree. Instead find the inorder successor: go right once to ${succ.value}, then left as far as possible.`, t.view({ [cur.id]: 'found', [succ.id]: 'compare' }), { line: 5, vars: { key } });
      let succSide = 'right';
      while (succ.left) {
        succParent = succ;
        succ = succ.left;
        succSide = 'left';
        trace.step(`Go left to ${succ.value}.`, t.view({ [cur.id]: 'found', [succ.id]: 'compare' }), { line: 5, vars: { key } });
      }
      trace.step(`${succ.value} has no left child, so it is the smallest value in the right subtree: the successor. It is the next value after ${key} in sorted order.`, t.view({ [cur.id]: 'found', [succ.id]: 'active' }), { line: 5, vars: { key, successor: succ.value } });
      cur.value = succ.value;
      trace.step(`Copy ${succ.value} into the node that held ${key}. Two nodes show ${succ.value} for a moment; ordering still holds. Now delete the successor node.`, t.view({ [cur.id]: 'swap', [succ.id]: 'error' }), { line: 6, vars: { key, successor: succ.value } });
      target = succ;
      targetParent = succParent;
      targetSide = succSide;
    }
    const child = target.left || target.right;
    const why = child ? `It has one child (${child.value}), so its parent will point at that child instead.` : 'It is a leaf, so its parent will simply forget it by pointing at NULL.';
    trace.step(`Remove the node holding ${target.value}. ${why}`, t.view({ [target.id]: 'error' }), { line: kind === 'two' ? 7 : child ? 4 : 3, vars: { key } });
    if (targetParent) targetParent[targetSide] = child; else t.root = child;
    trace.step(`${targetParent ? `The ${targetSide} pointer of ${targetParent.value}` : 'root'} now ${child ? `points at ${child.value}` : 'is NULL'}. The old node is unreachable.`, t.view({ [target.id]: 'error' }, [target]), { line: kind === 'two' ? 7 : child ? 4 : 3, vars: { key } });
    trace.step(`free() releases the removed node. Inorder is still sorted: ${t.inorder().join(' ') || 'the tree is empty'}.`, t.view(), { line: 8, vars: { key } });
    return trace.finish(t.inorder().join(' '));
  }
});

dsaRegisterAlgo({
  id: 'bst-height',
  title: 'BST height',
  group: 'Binary search trees',
  kind: 'tree',
  lesson: 'dsa-bst-height',
  summary: 'A node\'s height is one more than its taller child. Children are measured first, so this is a postorder walk.',
  inputs: [DSA_BST_VALUES],
  code: [
    'height(node):',
    '  if node is NULL: return -1',
    '  l = height(node.left); r = height(node.right)',
    '  return 1 + max(l, r)'
  ],
  run({ values }) {
    const t = new DsaBstSim(values);
    const trace = new DsaTrace('tree');
    const heights = {};
    const done = {};
    const note = (n) => (heights[n.id] === undefined ? null : `h=${heights[n.id]}`);
    trace.step(t.root ? 'Height counts edges on the longest downward path. A leaf is 0 and an empty tree is -1.' : 'The tree is empty, so its height is -1.', t.view({}, [], note), { line: 1 });
    const go = (node) => {
      if (!node) return -1;
      const l = go(node.left);
      const r = go(node.right);
      heights[node.id] = 1 + Math.max(l, r);
      done[node.id] = 'done';
      trace.step(`Height of ${node.value} = 1 + max(${l}, ${r}) = ${heights[node.id]}${l === -1 && r === -1 ? '. A leaf has two empty children, each worth -1' : ''}.`, t.view({ ...done, [node.id]: 'active' }, [], note), { line: 4, vars: { node: node.value, left: l, right: r } });
      return heights[node.id];
    };
    const h = go(t.root);
    return trace.finish(`height ${h}`);
  }
});

dsaRegisterAlgo({
  id: 'bst-validate',
  title: 'Validate a BST with bounds',
  group: 'Binary search trees',
  kind: 'tree',
  lesson: 'dsa-bst-validate',
  summary: 'Every node must lie strictly between limits set by all its ancestors, not just between its parent and children.',
  inputs: [{ ...DSA_TREE_INPUT, default: '10 5 15 # # 6 20' }],
  code: [
    'valid(node, lo, hi):',
    '  if node is NULL: return true',
    '  if node.value <= lo or node.value >= hi: return false',
    '  return valid(node.left, lo, node.value) and valid(node.right, node.value, hi)'
  ],
  run({ tree }) {
    const root = dsaTreeParse(tree);
    const trace = new DsaTrace('tree');
    const marks = {};
    const limits = {};
    const note = (n) => limits[n.id] || null;
    const fmt = (lo, hi) => `(${lo === null ? '-inf' : lo}, ${hi === null ? '+inf' : hi})`;
    trace.step(root ? 'Start at the root with no limits: lo = -infinity, hi = +infinity. Each node will show the open interval it must fall inside.' : 'The tree is empty. An empty tree is a valid BST.', dsaTreeView(root, {}, note), { line: 1 });
    const check = (node, lo, hi, loOwner, hiOwner) => {
      if (!node) return true;
      limits[node.id] = fmt(lo, hi);
      const bad = (lo !== null && node.value <= lo) || (hi !== null && node.value >= hi);
      if (bad) {
        const tooSmall = lo !== null && node.value <= lo;
        marks[node.id] = 'error';
        trace.step(`${node.value} must be ${tooSmall ? `greater than ${lo}, because it sits in the right subtree of ${loOwner}` : `less than ${hi}, because it sits in the left subtree of ${hiOwner}`}. ${tooSmall ? node.value : node.value} breaks that, so this is not a BST. (Comparing only with its parent would have missed it.)`, dsaTreeView(root, marks, note), { line: 3, vars: { value: node.value, lo: lo === null ? '-inf' : lo, hi: hi === null ? '+inf' : hi } });
        return false;
      }
      marks[node.id] = 'active';
      trace.step(`${node.value} is inside ${fmt(lo, hi)}: fine so far. Its left subtree gets the limits ${fmt(lo, node.value)} and its right subtree ${fmt(node.value, hi)}.`, dsaTreeView(root, marks, note), { line: 4, vars: { value: node.value, lo: lo === null ? '-inf' : lo, hi: hi === null ? '+inf' : hi } });
      marks[node.id] = 'done';
      return check(node.left, lo, node.value, loOwner, node.value) && check(node.right, node.value, hi, node.value, hiOwner);
    };
    const ok = check(root, null, null, null, null);
    if (ok && root) trace.step('Every node was inside its limits: the tree is a valid BST.', dsaTreeView(root, marks, note), { line: 2 });
    return trace.finish(ok ? 'valid' : 'invalid');
  }
});

// AVL: balance factors are recomputed from real subtree heights every time.
const dsaAvlNote = (n) => { const b = dsaTreeBalance(n); return `bf ${b > 0 ? '+' : ''}${b}`; };

dsaRegisterAlgo({
  id: 'avl-insert',
  title: 'AVL insertion with rotations',
  group: 'AVL trees',
  kind: 'tree',
  lesson: 'dsa-avl-insert',
  summary: 'Inserts like a BST, then walks back up recomputing balance factors and rotating the first node that is out of balance.',
  inputs: [{ key: 'values', label: 'Values to insert, in order', type: 'ints', default: '10 20 30 40 50 25', max: 10 }],
  code: [
    'insert like a BST, remembering the path down',
    'walk back up the path; recompute each height',
    'balance factor = height(left) - height(right)',
    'if the factor is -1, 0 or +1: the node is fine',
    'LL: factor > 1 and left child factor >= 0: rotate right',
    'LR: factor > 1 and left child factor < 0: rotate left on the child, then rotate right',
    'RR: factor < -1 and right child factor <= 0: rotate left',
    'RL: factor < -1 and right child factor > 0: rotate right on the child, then rotate left'
  ],
  run({ values }) {
    const trace = new DsaTrace('tree');
    let root = null;
    let count = 0;
    const view = (marks = {}, loose = []) => dsaTreeView(root, marks, dsaAvlNote, loose);
    const preorder = () => dsaTreeOrder(root, 'pre').join(' ') || 'empty';
    const relink = (parent, side, child) => { if (parent) parent[side] = child; else root = child; };
    const rotateRight = (z, parent, side) => {
      const y = z.left;
      z.left = y.right;
      y.right = z;
      relink(parent, side, y);
      return y;
    };
    const rotateLeft = (z, parent, side) => {
      const y = z.right;
      z.right = y.left;
      y.left = z;
      relink(parent, side, y);
      return y;
    };
    trace.step('Start with an empty tree. Each node will show its balance factor (bf) = height of left subtree minus height of right subtree.', view(), { line: 1 });
    values.forEach((value) => {
      if (!root) {
        count += 1;
        root = new DsaTreeNode(`n${count}`, value);
        trace.step(`Insert ${value} as the root. A single node has bf 0.`, view({ [root.id]: 'found' }), { line: 1 });
        return;
      }
      const path = [];
      const sides = [];
      let cur = root;
      for (;;) {
        path.push(cur);
        if (value === cur.value) {
          trace.step(`${value} is already in the tree. Duplicates are ignored, so no heights change.`, view({ [cur.id]: 'error' }), { line: 1 });
          return;
        }
        const side = value < cur.value ? 'left' : 'right';
        sides.push(side);
        if (!cur[side]) break;
        cur = cur[side];
      }
      count += 1;
      const node = new DsaTreeNode(`n${count}`, value);
      cur[sides[sides.length - 1]] = node;
      const pathMarks = {};
      path.forEach((n) => { pathMarks[n.id] = 'compare'; });
      pathMarks[node.id] = 'found';
      trace.step(`Insert ${value} as a plain BST would: path ${path.map((n) => n.value).join(' -> ')}, then a new leaf. Now check the nodes on that path from the bottom up.`, view(pathMarks), { line: 1 });
      for (let i = path.length - 1; i >= 0; i -= 1) {
        const z = path[i];
        const bf = dsaTreeBalance(z);
        if (bf >= -1 && bf <= 1) {
          trace.step(`Node ${z.value}: height ${dsaTreeHeight(z)}, balance factor ${bf > 0 ? '+' : ''}${bf}. Within -1..+1, so it is fine.`, view({ ...pathMarks, [z.id]: 'active' }), { line: 4 });
          continue;
        }
        const parent = i > 0 ? path[i - 1] : null;
        const side = i > 0 ? sides[i - 1] : null;
        trace.step(`Node ${z.value} has balance factor ${bf > 0 ? '+' : ''}${bf}: out of balance. Look at the heavy child's own balance factor to pick the case.`, view({ [z.id]: 'error' }), { line: 3, vars: { node: z.value, bf } });
        if (bf > 1) {
          const childBf = dsaTreeBalance(z.left);
          if (childBf < 0) {
            trace.step(`Left child ${z.left.value} leans right (bf ${childBf}): this is the LR case. A single rotation would only move the problem, so first rotate left on ${z.left.value}.`, view({ [z.id]: 'error', [z.left.id]: 'compare' }), { line: 6 });
            rotateLeft(z.left, z, 'left');
            trace.step(`Rotated left on the child. The left side now leans left, which is the LL shape.`, view({ [z.id]: 'error', [z.left.id]: 'swap' }), { line: 6 });
            trace.step(`Now rotate right on ${z.value}.`, view({ [z.id]: 'error' }), { line: 6 });
          } else {
            trace.step(`Left child ${z.left.value} has bf ${childBf >= 0 ? '+' : ''}${childBf}: this is the LL case. One right rotation on ${z.value} fixes it.`, view({ [z.id]: 'error', [z.left.id]: 'compare' }), { line: 5 });
          }
          const top = rotateRight(z, parent, side);
          trace.step(`Rotate right on ${z.value}: its left child ${top.value} moves up, ${z.value} becomes its right child, and ${top.value}'s old right subtree becomes ${z.value}'s left subtree. Heights are recomputed.`, view({ [top.id]: 'swap', [z.id]: 'swap' }), { line: childBf < 0 ? 6 : 5 });
        } else {
          const childBf = dsaTreeBalance(z.right);
          if (childBf > 0) {
            trace.step(`Right child ${z.right.value} leans left (bf +${childBf}): this is the RL case. First rotate right on ${z.right.value}.`, view({ [z.id]: 'error', [z.right.id]: 'compare' }), { line: 8 });
            rotateRight(z.right, z, 'right');
            trace.step('Rotated right on the child. The right side now leans right, which is the RR shape.', view({ [z.id]: 'error', [z.right.id]: 'swap' }), { line: 8 });
            trace.step(`Now rotate left on ${z.value}.`, view({ [z.id]: 'error' }), { line: 8 });
          } else {
            trace.step(`Right child ${z.right.value} has bf ${childBf}: this is the RR case. One left rotation on ${z.value} fixes it.`, view({ [z.id]: 'error', [z.right.id]: 'compare' }), { line: 7 });
          }
          const top = rotateLeft(z, parent, side);
          trace.step(`Rotate left on ${z.value}: its right child ${top.value} moves up, ${z.value} becomes its left child, and ${top.value}'s old left subtree becomes ${z.value}'s right subtree. Heights are recomputed.`, view({ [top.id]: 'swap', [z.id]: 'swap' }), { line: childBf > 0 ? 8 : 7 });
        }
        trace.step(`Balanced again. After an insertion one rotation restores the height the subtree had before, so nodes above need no change. Preorder: ${preorder()}.`, view({ [root.id]: 'done' }), { line: 4 });
        break;
      }
    });
    trace.step(`Final tree. Every balance factor is within -1..+1. Preorder: ${preorder()}.`, view(), { line: 4 });
    return trace.finish(preorder());
  }
});

// Heaps: the array is the real structure; the tree is the picture of it.
const DSA_HEAP_KIND = { key: 'kind', label: 'Kind (min or max)', type: 'text', default: 'min', maxLength: 3, pattern: '^(min|max)$', patternHelp: 'type min or max' };

function dsaHeapView(arr, size, marks = {}) {
  const nodes = [];
  const out = {};
  for (let i = 0; i < size; i += 1) {
    nodes.push({ id: `h${i}`, value: arr[i], left: 2 * i + 1 < size ? `h${2 * i + 1}` : null, right: 2 * i + 2 < size ? `h${2 * i + 2}` : null, note: `[${i}]` });
  }
  Object.entries(marks).forEach(([i, mark]) => { out[`h${i}`] = mark; });
  return { nodes, root: size ? 'h0' : null, marks: out };
}

// Helpers shared by the four heap labs. beats(a, b) says whether a belongs above b.
function dsaHeapBeats(kind) {
  return kind === 'min' ? (a, b) => a < b : (a, b) => a > b;
}

function dsaHeapPushQuiet(arr, value, kind) {
  const beats = dsaHeapBeats(kind);
  arr.push(value);
  let i = arr.length - 1;
  while (i > 0 && beats(arr[i], arr[Math.floor((i - 1) / 2)])) {
    const p = Math.floor((i - 1) / 2);
    [arr[i], arr[p]] = [arr[p], arr[i]];
    i = p;
  }
}

function dsaHeapBuildQuiet(values, kind) {
  const arr = [];
  values.forEach((v) => dsaHeapPushQuiet(arr, v, kind));
  return arr;
}

// Sift-down with a step per comparison and swap. snap(msg, marks, line) records a step.
function dsaHeapSiftDown(arr, size, start, kind, snap, lines) {
  const beats = dsaHeapBeats(kind);
  const word = kind === 'min' ? 'smaller' : 'larger';
  let i = start;
  for (;;) {
    let best = i;
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    if (l < size) {
      snap(`Compare ${arr[l]} (left child) with ${arr[best]}: ${beats(arr[l], arr[best]) ? `${word}, so it is the better candidate` : 'it does not beat it'}.`, { [i]: 'active', [l]: 'compare' }, lines.compare);
      if (beats(arr[l], arr[best])) best = l;
    }
    if (r < size) {
      snap(`Compare ${arr[r]} (right child) with ${arr[best]}: ${beats(arr[r], arr[best]) ? `${word}, so it is the better candidate` : 'it does not beat it'}.`, { [i]: 'active', [best]: 'compare', [r]: 'compare' }, lines.compare);
      if (beats(arr[r], arr[best])) best = r;
    }
    if (best === i) {
      snap(`${arr[i]} is ${l >= size ? 'a leaf' : `no worse than its children`}, so it stays.`, { [i]: 'found' }, lines.stop);
      return;
    }
    [arr[i], arr[best]] = [arr[best], arr[i]];
    snap(`Swap ${arr[best]} with its ${word} child ${arr[i]}. The value keeps sinking from index ${best}.`, { [i]: 'swap', [best]: 'swap' }, lines.swap);
    i = best;
  }
}

dsaRegisterAlgo({
  id: 'heap-insert',
  title: 'Heap insertion (sift up)',
  group: 'Heaps',
  kind: 'tree',
  lesson: 'dsa-heap-basics',
  summary: 'Place the value in the next free array slot, then swap it upward while it beats its parent.',
  inputs: [
    { key: 'values', label: 'Starting heap (inserted one by one)', type: 'ints', default: '5 3 8 4 9 7', max: 12 },
    { key: 'value', label: 'Value to insert', type: 'int', default: 2, minValue: -999, maxValue: 999 },
    DSA_HEAP_KIND
  ],
  code: [
    'a[size] = value; size = size + 1',
    'while i > 0 and a[i] beats a[(i - 1) / 2]:',
    '  swap a[i] with its parent; i = (i - 1) / 2',
    'the heap property holds again'
  ],
  run({ values, value, kind }) {
    const arr = dsaHeapBuildQuiet(values, kind);
    const trace = new DsaTrace('tree');
    const snap = (msg, marks, line) => trace.step(msg, dsaHeapView(arr, arr.length, marks), { line, vars: { size: arr.length }, panels: [{ title: 'Array', items: arr.slice() }] });
    const beats = dsaHeapBeats(kind);
    snap(`A ${kind} heap built from ${values.length ? values.join(', ') : 'nothing'}. Parent of index i is (i - 1) / 2.`, {}, null);
    arr.push(value);
    let i = arr.length - 1;
    snap(`Put ${value} in the next free slot, index ${i}. The shape stays a complete tree, but the order may now be wrong.`, { [i]: 'active' }, 1);
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      if (!beats(arr[i], arr[p])) {
        snap(`Compare ${arr[i]} with its parent ${arr[p]}: it does not beat it, so it stays.`, { [i]: 'found', [p]: 'compare' }, 2);
        break;
      }
      snap(`Compare ${arr[i]} with its parent ${arr[p]}: ${kind === 'min' ? 'smaller' : 'larger'}, so they are in the wrong order.`, { [i]: 'compare', [p]: 'compare' }, 2);
      [arr[i], arr[p]] = [arr[p], arr[i]];
      snap(`Swap them: ${arr[p]} moves up to index ${p}.`, { [i]: 'swap', [p]: 'swap' }, 3);
      i = p;
    }
    if (i === 0) snap(`${arr[0]} reached the root, so there is no parent left to compare with.`, { 0: 'found' }, 4);
    snap(`Done. The heap is ${arr.join(' ')}.`, {}, 4);
    return trace.finish(arr.join(' '));
  }
});

dsaRegisterAlgo({
  id: 'heap-delete',
  title: 'Heap deletion of the root (sift down)',
  group: 'Heaps',
  kind: 'tree',
  lesson: 'dsa-heap-basics',
  summary: 'Move the last element to the root, shrink the heap, and sink it below the better child until the order holds.',
  inputs: [
    { key: 'values', label: 'Starting heap (inserted one by one)', type: 'ints', default: '5 3 8 4 9 7 2', max: 12 },
    DSA_HEAP_KIND
  ],
  code: [
    'if size == 0: underflow',
    'removed = a[0]',
    'a[0] = a[size - 1]; size = size - 1',
    'while a child beats a[i]: pick the better child',
    '  swap a[i] with that child; continue from it',
    'the heap property holds again'
  ],
  run({ values, kind }) {
    const arr = dsaHeapBuildQuiet(values, kind);
    const trace = new DsaTrace('tree');
    let size = arr.length;
    const snap = (msg, marks, line) => trace.step(msg, dsaHeapView(arr, size, marks), { line, vars: { size }, panels: [{ title: 'Array', items: arr.slice(0, size) }] });
    if (!size) {
      snap('The heap is empty: deleting would be underflow. A real program reports it and returns.', {}, 1);
      snap('Nothing was removed.', {}, 1);
      return trace.finish('empty');
    }
    snap(`A ${kind} heap: ${arr.join(' ')}. The root is the ${kind === 'min' ? 'smallest' : 'largest'} value.`, { 0: 'found' }, 1);
    const removed = arr[0];
    arr[0] = arr[size - 1];
    size -= 1;
    snap(`Remove the root (${removed}). Move the last element, ${arr[0] === undefined ? 'none' : arr[0]}, into its place and shrink the heap to ${size} element${size === 1 ? '' : 's'}.`, size ? { 0: 'active' } : {}, 3);
    if (size > 1) dsaHeapSiftDown(arr, size, 0, kind, snap, { compare: 4, swap: 5, stop: 6 });
    snap(`Done. Removed ${removed}; the heap is ${arr.slice(0, size).join(' ') || 'empty'}.`, {}, 6);
    return trace.finish(arr.slice(0, size).join(' ') || 'empty');
  }
});

dsaRegisterAlgo({
  id: 'heapify',
  title: 'Heapify (build-heap)',
  group: 'Heaps',
  kind: 'tree',
  lesson: 'dsa-heap-heapify',
  summary: 'Turns any array into a heap in place by sifting down every parent, from the last parent back to the root.',
  inputs: [
    { key: 'values', label: 'Array to heapify', type: 'ints', default: '9 4 7 1 8 2 6', max: 12 },
    DSA_HEAP_KIND
  ],
  code: [
    'for i from n / 2 - 1 down to 0:',
    '  compare a[i] with its children',
    '  swap with the better child and continue below',
    '  stop when neither child beats it'
  ],
  run({ values, kind }) {
    const arr = values.slice();
    const n = arr.length;
    const trace = new DsaTrace('tree');
    const snap = (msg, marks, line) => trace.step(msg, dsaHeapView(arr, n, marks), { line, vars: { n }, panels: [{ title: 'Array', items: arr.slice() }] });
    snap(`The array ${arr.join(' ') || '(empty)'} read as a tree. It is not a ${kind} heap yet. Leaves are already one-element heaps, so start at the last parent, index ${Math.floor(n / 2) - 1}.`, {}, 1);
    for (let i = Math.floor(n / 2) - 1; i >= 0; i -= 1) {
      snap(`Fix the subtree rooted at index ${i} (value ${arr[i]}). Both its subtrees are already heaps.`, { [i]: 'active' }, 1);
      dsaHeapSiftDown(arr, n, i, kind, snap, { compare: 2, swap: 3, stop: 4 });
    }
    snap(`Done. The array is a ${kind} heap: ${arr.join(' ') || '(empty)'}.`, {}, 4);
    return trace.finish(arr.join(' '));
  }
});

dsaRegisterAlgo({
  id: 'heap-sort',
  title: 'Heap sort',
  group: 'Heaps',
  kind: 'tree',
  lesson: 'dsa-heap-sort',
  summary: 'Builds a max heap, then repeatedly swaps the largest value to the end of the array and shrinks the heap.',
  inputs: [{ key: 'values', label: 'Array to sort', type: 'ints', default: '5 2 9 1 7 3', max: 12 }],
  code: [
    'build a max heap from the array',
    'for end from n - 1 down to 1:',
    '  swap a[0] (the largest) with a[end]',
    '  a[end] is final; the heap is now a[0..end-1]',
    '  sift the new root down'
  ],
  run({ values }) {
    const arr = values.slice();
    const n = arr.length;
    let size = n;
    const trace = new DsaTrace('tree');
    const snap = (msg, marks, line) => trace.step(msg, dsaHeapView(arr, size, marks), {
      line,
      vars: { heapSize: size },
      panels: [{ title: 'Array', items: arr.slice() }, { title: 'Sorted tail (final)', items: arr.slice(size) }]
    });
    snap(`Phase 1: build a max heap from ${arr.join(' ') || '(empty)'}.`, {}, 1);
    for (let i = Math.floor(n / 2) - 1; i >= 0; i -= 1) {
      snap(`Fix the subtree rooted at index ${i} (value ${arr[i]}).`, { [i]: 'active' }, 1);
      dsaHeapSiftDown(arr, size, i, 'max', snap, { compare: 1, swap: 1, stop: 1 });
    }
    snap(`Max heap built: ${arr.join(' ')}. The largest value is at the root.`, n ? { 0: 'found' } : {}, 1);
    for (let end = n - 1; end > 0; end -= 1) {
      [arr[0], arr[end]] = [arr[end], arr[0]];
      snap(`Swap the root with index ${end}: ${arr[end]} goes to its final place at the end.`, { 0: 'swap' }, 3);
      size = end;
      snap(`Shrink the heap to ${size} element${size === 1 ? '' : 's'}. ${arr[end]} is no longer part of it.`, size ? { 0: 'active' } : {}, 4);
      if (size > 1) dsaHeapSiftDown(arr, size, 0, 'max', snap, { compare: 5, swap: 5, stop: 5 });
    }
    size = 0;
    snap(`Sorted: ${arr.join(' ') || '(empty)'}.`, {}, 2);
    return trace.finish(arr.join(' '));
  }
});

// Tries: nodes with real child references, one per letter.
class DsaTrieNode {
  constructor(id, letter) {
    this.id = id;
    this.letter = letter;
    this.kids = {};
    this.end = false;
  }
}

dsaRegisterAlgo({
  id: 'trie-ops',
  title: 'Trie insert, search and prefix search',
  group: 'Tries',
  kind: 'tree',
  lesson: 'dsa-trie-ops',
  summary: 'Each edge is a letter. A word is a path from the root that ends on a node marked as a word end.',
  inputs: [
    { key: 'words', label: 'Words to insert (a-z, space separated)', type: 'text', default: 'car cart cat do dot', maxLength: 40, pattern: '^[a-z ]+$', patternHelp: 'use lowercase letters a-z and spaces' },
    { key: 'word', label: 'Word to search for', type: 'text', default: 'ca', maxLength: 10, pattern: '^[a-z]*$', patternHelp: 'use lowercase letters a-z' },
    { key: 'prefix', label: 'Prefix to look for', type: 'text', default: 'ca', maxLength: 10, pattern: '^[a-z]*$', patternHelp: 'use lowercase letters a-z' }
  ],
  code: [
    'insert(word): node = root',
    '  for each letter: if node has no child for it, create one',
    '  node = that child',
    '  mark node as the end of a word',
    'search(word): follow the letters; fail if a child is missing',
    '  succeed only if the final node is marked as a word end',
    'startsWith(prefix): follow the letters; succeed if the whole path exists'
  ],
  run({ words, word, prefix }) {
    const list = words.split(/\s+/).filter(Boolean);
    if (list.length > 8) throw new Error('Words: use at most 8 words.');
    const trace = new DsaTrace('tree');
    let count = 0;
    const root = new DsaTrieNode('t0', '*');
    const view = (marks = {}) => {
      const nodes = [];
      const walk = (node) => {
        const letters = Object.keys(node.kids).sort();
        nodes.push({ id: node.id, value: node.letter, left: null, right: null, children: letters.map((c) => node.kids[c].id), note: node.end ? 'word end' : undefined });
        letters.forEach((c) => walk(node.kids[c]));
      };
      walk(root);
      nodes.forEach((n) => { if (n.note === undefined) delete n.note; });
      return { nodes, root: root.id, marks };
    };
    const panels = () => [{ title: 'Words stored', items: list.filter((w, i) => i < inserted).filter((w, i, a) => a.indexOf(w) === i) }];
    let inserted = 0;
    trace.step(`An empty trie is just a root node. Insert ${list.join(', ')}.`, view(), { line: 1, panels: panels() });
    list.forEach((w) => {
      let node = root;
      const path = [root.id];
      for (const ch of w) {
        const marks = {};
        path.forEach((id) => { marks[id] = 'dim'; });
        if (!node.kids[ch]) {
          count += 1;
          node.kids[ch] = new DsaTrieNode(`t${count}`, ch);
          marks[node.kids[ch].id] = 'found';
          trace.step(`Insert "${w}": no child for '${ch}' yet, so create one.`, view(marks), { line: 2, vars: { word: w, letter: ch }, panels: panels() });
        } else {
          marks[node.kids[ch].id] = 'compare';
          trace.step(`Insert "${w}": a child for '${ch}' already exists (shared prefix), so reuse it.`, view(marks), { line: 3, vars: { word: w, letter: ch }, panels: panels() });
        }
        node = node.kids[ch];
        path.push(node.id);
      }
      node.end = true;
      inserted += 1;
      trace.step(`Mark the last node of "${w}" as a word end.`, view({ [node.id]: 'active' }), { line: 4, vars: { word: w }, panels: panels() });
    });
    const follow = (text, label, line) => {
      let node = root;
      const path = [root.id];
      for (const ch of text) {
        const next = node.kids[ch];
        const marks = {};
        path.forEach((id) => { marks[id] = 'dim'; });
        if (!next) {
          trace.step(`${label} "${text}": no child for '${ch}', so the path breaks here.`, view({ ...marks, [node.id]: 'error' }), { line, vars: { letter: ch }, panels: panels() });
          return null;
        }
        node = next;
        path.push(node.id);
        marks[node.id] = 'compare';
        trace.step(`${label} "${text}": follow '${ch}'.`, view(marks), { line, vars: { letter: ch }, panels: panels() });
      }
      return node;
    };
    const wordNode = follow(word, 'Search', 5);
    const isWord = Boolean(wordNode && wordNode.end);
    trace.step(wordNode ? `The path for "${word}" exists. Its last node ${wordNode.end ? 'is' : 'is NOT'} marked as a word end, so "${word}" ${isWord ? 'is stored as a word' : 'is only a prefix of other words (or of nothing), not a stored word'}.` : `"${word}" is not stored.`, view(wordNode ? { [wordNode.id]: isWord ? 'found' : 'error' } : {}), { line: 6, panels: panels() });
    const prefixNode = follow(prefix, 'Prefix', 7);
    trace.step(prefixNode ? `The whole path for "${prefix}" exists, so some stored word starts with it (or it is empty).` : `No stored word starts with "${prefix}".`, view(prefixNode ? { [prefixNode.id]: 'found' } : {}), { line: 7, panels: panels() });
    return trace.finish(`search ${word}: ${isWord ? 'yes' : 'no'}, prefix ${prefix}: ${prefixNode ? 'yes' : 'no'}`);
  }
});
