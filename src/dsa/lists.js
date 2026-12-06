// Linked lists: real node objects with real next (and prev) references. Every view is
// read back by walking those references, so a broken link shows up as a broken picture.
// One lab per operation; the algorithms mirror the C programs in dsa/c/dsa-*.c.
(() => {
  class ListNode {
    constructor(id, value) {
      this.id = id;
      this.value = value;
      this.next = null;
      this.prev = null;
    }
  }

  // A list plus the bookkeeping needed to draw it. `loose` holds nodes that are allocated
  // but not linked yet, or unlinked but not freed yet: those are the moments learners must see.
  class LinkedList {
    constructor(values = [], opts = {}) {
      this.doubly = Boolean(opts.doubly);
      this.circular = Boolean(opts.circular);
      this.headName = opts.headName || 'head';
      this.tailName = opts.tailName || 'tail';
      this.showHead = opts.showHead !== false;
      this.showTail = opts.showTail === undefined ? this.doubly : opts.showTail;
      this.head = null;
      this.tail = null;
      this.nextId = 1;
      this.loose = [];
      values.forEach((value) => {
        const node = this.allocate(value);
        if (this.tail) {
          this.tail.next = node;
          if (this.doubly) node.prev = this.tail;
        } else this.head = node;
        this.tail = node;
      });
      this.loose = [];
      if (this.circular && this.head) {
        this.tail.next = this.head;
        if (this.doubly) this.head.prev = this.tail;
      }
    }

    allocate(value) {
      const node = new ListNode(`n${this.nextId}`, value);
      this.nextId += 1;
      this.loose.push(node);
      return node;
    }

    // Visits nodes from head by following next; stops on NULL or on a node seen before, so
    // circular lists and accidental cycles cannot hang the engine.
    walk() {
      const seen = new Set();
      const out = [];
      for (let node = this.head; node && !seen.has(node.id); node = node.next) {
        seen.add(node.id);
        out.push(node);
      }
      return out;
    }

    length() { return this.walk().length; }

    values() { return this.walk().map((node) => node.value); }

    nodeAt(index) { return this.walk()[index] || null; }

    // Circular lists are kept as a `last` pointer; the head is whatever last points at.
    setLast(last) {
      this.tail = last;
      this.head = last ? last.next : null;
    }

    unlinked(node) { this.loose.push(node); }

    freed(node) { this.loose = this.loose.filter((other) => other !== node); }

    view(pointers = {}, marks = {}) {
      const seen = new Set();
      const nodes = [];
      const add = (start) => {
        for (let node = start; node && !seen.has(node.id); node = node.next) {
          seen.add(node.id);
          const out = { id: node.id, value: node.value, next: node.next ? node.next.id : null };
          if (this.doubly) out.prev = node.prev ? node.prev.id : null;
          nodes.push(out);
        }
      };
      add(this.head);
      Object.values(pointers).forEach(add);
      this.loose.forEach(add);
      const own = {};
      if (this.showHead) own[this.headName] = this.head;
      if (this.showTail) own[this.tailName] = this.tail;
      const refs = {};
      Object.entries({ ...own, ...pointers }).forEach(([name, node]) => { refs[name] = node && seen.has(node.id) ? node.id : null; });
      const view = { nodes, head: this.head ? this.head.id : null, pointers: refs, marks, circular: this.circular };
      if (this.doubly) view.doubly = true;
      if (this.showTail || this.circular) view.tail = this.tail ? this.tail.id : null;
      return view;
    }
  }

  const fmt = (list) => list.values().join(' ') || '(empty)';

  function context(values, opts) {
    const t = new DsaTrace('list');
    const L = new LinkedList(values, opts);
    const say = (msg, line, ptrs = {}, marks = {}, vars) => t.step(msg, L.view(ptrs, marks), { line, vars });
    return { t, L, say };
  }

  function start(c, extra = '') {
    const { L } = c;
    const what = L.length() ? `the list holds ${L.values().join(', ')}` : `the list is empty${L.circular ? ', so last is NULL' : L.doubly ? ', so head and tail are NULL' : ', so head is NULL'}`;
    c.say(`Start: ${what}.${extra}`);
  }

  function finish(c, msg, line, ptrs = {}, marks = {}) {
    c.say(`${msg} The list is now ${fmt(c.L)}.`, line, ptrs, marks);
    return c.t.finish(fmt(c.L));
  }

  // The node is already unlinked: it is still allocated, and its own links still point onward.
  function release(c, node, name, line, ptrs = {}) {
    c.say(`free(${name}) hands the node's memory back to the allocator. It is already unlinked, so no list traversal can reach it. Any pointer still aimed at it is now dangling and must not be used.`, line, { ...ptrs, [name]: node }, { [node.id]: 'error' });
    c.L.freed(node);
  }

  function advance(c, from, count, name, line, ptrs = {}) {
    let walk = from;
    for (let i = 0; i < count && walk; i += 1) {
      walk = walk.next;
      c.say(walk ? `Advance ${name} to the next node (${walk.value}).` : `${name} ran off the end of the list and is now NULL.`, line, { ...ptrs, [name]: walk }, walk ? { [walk.id]: 'active' } : {});
    }
    return walk;
  }

  // Walks from head comparing values; the list is never longer than its own length, so this ends even if circular.
  function find(c, value, line, name = 'walk') {
    const total = c.L.length();
    let walk = c.L.head;
    let prev = null;
    for (let i = 0; i < total; i += 1) {
      const hit = walk.value === value;
      c.say(`Compare ${walk.value} with ${value}: ${hit ? 'equal, found it' : 'different, move on'}.`, line, { [name]: walk, ...(prev ? { prev } : {}) }, { [walk.id]: hit ? 'found' : 'compare' }, { index: i });
      if (hit) return { node: walk, prev, index: i };
      prev = walk;
      walk = walk.next;
    }
    return { node: null, prev, index: -1 };
  }

  const valuesIn = (def, label = 'Starting list') => ({ key: 'values', label, type: 'ints', default: def, max: 10 });
  const intIn = (key, label, def, minValue = -99, maxValue = 99) => ({ key, label, type: 'int', default: def, minValue, maxValue });
  const SINGLY = 'Singly linked lists';
  const DOUBLY = 'Doubly linked lists';
  const CIRCULAR = 'Circular linked lists';
  const APPS = 'List applications';

  function register(def) {
    dsaRegisterAlgo({ kind: 'list', ...def });
  }

  // ---------------------------------------------------------------- singly: insertion

  register({
    id: 'sll-insert-head',
    title: 'Insert at the beginning',
    group: SINGLY,
    lesson: 'dsa-sll-insert',
    summary: 'Allocates a node, points it at the old head, then moves head.',
    inputs: [valuesIn('10 20 30'), intIn('value', 'Value to insert', 5)],
    code: [
      'node = allocate(value)',
      'if node is NULL: report failure',
      'node->next = head',
      'head = node'
    ],
    run({ values, value }) {
      const c = context(values);
      start(c);
      const node = c.L.allocate(value);
      c.say(`Allocate a node holding ${value}. It isn't part of the list yet and its next is NULL.`, 1, { node }, { [node.id]: 'active' });
      node.next = c.L.head;
      c.say(c.L.head ? `Point the new node at the old head (${c.L.head.value}). Nothing is lost, because the old nodes are still reachable from head.` : 'The list was empty, so the new node\'s next stays NULL.', 3, { node }, { [node.id]: 'active' });
      c.L.head = node;
      c.L.loose = [];
      return finish(c, 'Move head to the new node.', 4, {}, { [node.id]: 'found' });
    }
  });

  register({
    id: 'sll-insert-tail',
    title: 'Insert at the end',
    group: SINGLY,
    lesson: 'dsa-sll-insert',
    summary: 'Walks to the last node and attaches a new node after it.',
    inputs: [valuesIn('10 20 30'), intIn('value', 'Value to insert', 40)],
    code: [
      'node = allocate(value)',
      'if node is NULL: report failure',
      'if head is NULL: head = node, done',
      'walk = head',
      'while walk->next is not NULL: walk = walk->next',
      'walk->next = node'
    ],
    run({ values, value }) {
      const c = context(values);
      start(c);
      const node = c.L.allocate(value);
      c.say(`Allocate a node holding ${value}. Its next is NULL, which is exactly what a last node needs.`, 1, { node }, { [node.id]: 'active' });
      if (!c.L.head) {
        c.L.head = node;
        c.L.loose = [];
        return finish(c, 'The list was empty, so there is no last node to attach to. The new node becomes the head.', 3, {}, { [node.id]: 'found' });
      }
      let walk = c.L.head;
      c.say('Start walk at head.', 4, { node, walk }, { [walk.id]: 'active' });
      while (walk.next) {
        walk = walk.next;
        c.say(`walk->next was not NULL, so move walk to ${walk.value}.`, 5, { node, walk }, { [walk.id]: 'active' });
      }
      c.say(`walk->next is NULL, so ${walk.value} is the last node.`, 5, { node, walk }, { [walk.id]: 'compare' });
      walk.next = node;
      c.L.loose = [];
      return finish(c, `Set walk->next to the new node. Without a tail pointer this cost ${c.L.length() - 1} hops.`, 6, { walk }, { [node.id]: 'found' });
    }
  });

  register({
    id: 'sll-insert-pos',
    title: 'Insert at a position',
    group: SINGLY,
    lesson: 'dsa-sll-insert',
    summary: 'Walks to the node before the position, then links the new node in between.',
    inputs: [valuesIn('10 20 30'), intIn('pos', 'Position (0 is the head)', 2, -9, 99), intIn('value', 'Value to insert', 15)],
    code: [
      'if pos < 0: reject',
      'if pos == 0: insert at the head',
      'walk = head',
      'repeat pos - 1 times: if walk is NULL stop, else walk = walk->next',
      'if walk is NULL: reject (position past the end)',
      'node = allocate(value)',
      'node->next = walk->next',
      'walk->next = node'
    ],
    run({ values, pos, value }) {
      const c = context(values);
      start(c, ` Insert ${value} at position ${pos}.`);
      if (pos < 0) {
        c.say(`Position ${pos} is negative, so no node can sit there. The request is rejected before anything is allocated, so nothing can leak.`, 1);
        return c.t.finish(fmt(c.L));
      }
      if (pos === 0) {
        const node = c.L.allocate(value);
        c.say(`Position 0 means the new head. Allocate a node holding ${value}.`, 2, { node }, { [node.id]: 'active' });
        node.next = c.L.head;
        c.say('Point it at the old head first, so the old list stays reachable.', 2, { node }, { [node.id]: 'active' });
        c.L.head = node;
        c.L.loose = [];
        return finish(c, 'Move head to the new node.', 2, {}, { [node.id]: 'found' });
      }
      let walk = c.L.head;
      c.say(walk ? 'Start walk at head.' : 'Start walk at head, which is NULL.', 3, { walk }, walk ? { [walk.id]: 'active' } : {});
      walk = advance(c, walk, pos - 1, 'walk', 4);
      if (!walk) {
        c.say(`The list ended before position ${pos}, so walk is NULL and there is no node to attach to. The request is rejected and the list is unchanged.`, 5);
        return c.t.finish(fmt(c.L));
      }
      c.say(`walk stops at ${walk.value}, the node just before position ${pos}.`, 5, { walk }, { [walk.id]: 'compare' });
      const node = c.L.allocate(value);
      c.say(`Allocate a node holding ${value}.`, 6, { walk, node }, { [node.id]: 'active' });
      node.next = walk.next;
      c.say(walk.next ? `Point the new node at ${walk.next.value}, the node that will follow it.` : 'walk was the last node, so the new node\'s next stays NULL.', 7, { walk, node }, { [node.id]: 'active' });
      walk.next = node;
      c.L.loose = [];
      return finish(c, `Point walk->next at the new node.`, 8, { walk }, { [node.id]: 'found' });
    }
  });

  register({
    id: 'sll-insert-after',
    title: 'Insert after a given node',
    group: SINGLY,
    lesson: 'dsa-sll-insert',
    summary: 'Finds the first node holding a value, then splices a new node in right after it.',
    inputs: [valuesIn('10 20 30'), intIn('target', 'Insert after the node holding', 20), intIn('value', 'Value to insert', 25)],
    code: [
      'target = first node whose value matches',
      'if target is NULL: report not found',
      'node = allocate(value)',
      'node->next = target->next',
      'target->next = node'
    ],
    run({ values, target, value }) {
      const c = context(values);
      start(c, ` Insert ${value} after the node holding ${target}.`);
      const hit = find(c, target, 1, 'target');
      if (!hit.node) {
        c.say(`No node holds ${target}, so target is NULL. Nothing is allocated and the list is unchanged.`, 2);
        return c.t.finish(fmt(c.L));
      }
      const node = c.L.allocate(value);
      c.say(`Allocate a node holding ${value}.`, 3, { target: hit.node, node }, { [node.id]: 'active' });
      node.next = hit.node.next;
      c.say(hit.node.next ? `Point the new node at ${hit.node.next.value}, which is what target currently points to.` : 'target is the last node, so the new node\'s next stays NULL.', 4, { target: hit.node, node }, { [node.id]: 'active' });
      hit.node.next = node;
      c.L.loose = [];
      return finish(c, 'Point target->next at the new node.', 5, { target: hit.node }, { [node.id]: 'found' });
    }
  });

  // ---------------------------------------------------------------- singly: deletion

  function sllDeleteHead(c, lines) {
    const victim = c.L.head;
    c.say(`Remember the head node (${victim.value}) in victim. Once head moves, victim is the only way to reach it to free it.`, lines[0], { victim }, { [victim.id]: 'compare' });
    c.L.head = victim.next;
    c.L.unlinked(victim);
    c.say(`Move head to the second node. The old head is unlinked, but victim still points at it, and its own next still points onward.`, lines[1], { victim }, { [victim.id]: 'error' });
    release(c, victim, 'victim', lines[2]);
    return victim;
  }

  register({
    id: 'sll-delete-head',
    title: 'Delete from the beginning',
    group: SINGLY,
    lesson: 'dsa-sll-delete',
    summary: 'Moves head to the second node, then frees the old first node.',
    inputs: [valuesIn('10 20 30')],
    code: [
      'if head is NULL: report underflow',
      'victim = head',
      'head = head->next',
      'free(victim)'
    ],
    run({ values }) {
      const c = context(values);
      start(c);
      if (!c.L.head) {
        c.say('head is NULL: there is nothing to delete (underflow). A real program checks this first, because head->next on NULL crashes.', 1);
        return c.t.finish(fmt(c.L));
      }
      sllDeleteHead(c, [2, 3, 4]);
      return finish(c, 'The first node is gone.', 4);
    }
  });

  register({
    id: 'sll-delete-tail',
    title: 'Delete from the end',
    group: SINGLY,
    lesson: 'dsa-sll-delete',
    summary: 'Stops at the second-last node, cuts the link to the last one, then frees it.',
    inputs: [valuesIn('10 20 30')],
    code: [
      'if head is NULL: report underflow',
      'if head->next is NULL: free(head), head = NULL, done',
      'walk = head',
      'while walk->next->next is not NULL: walk = walk->next',
      'victim = walk->next',
      'walk->next = NULL',
      'free(victim)'
    ],
    run({ values }) {
      const c = context(values);
      start(c);
      if (!c.L.head) {
        c.say('head is NULL: there is nothing to delete (underflow).', 1);
        return c.t.finish(fmt(c.L));
      }
      if (!c.L.head.next) {
        const victim = c.L.head;
        c.say('Only one node: the head is also the last node. Remember it in victim.', 2, { victim }, { [victim.id]: 'compare' });
        c.L.head = null;
        c.L.unlinked(victim);
        c.say('Set head to NULL. The list is empty, but the node is still allocated.', 2, { victim }, { [victim.id]: 'error' });
        release(c, victim, 'victim', 2);
        return finish(c, 'The only node is gone.', 2);
      }
      let walk = c.L.head;
      c.say('Start walk at head.', 3, { walk }, { [walk.id]: 'active' });
      while (walk.next.next) {
        walk = walk.next;
        c.say(`walk->next->next is not NULL, so move walk to ${walk.value}.`, 4, { walk }, { [walk.id]: 'active' });
      }
      const victim = walk.next;
      c.say(`walk->next->next is NULL, so walk (${walk.value}) is the second-last node. victim is the last node, ${victim.value}.`, 5, { walk, victim }, { [victim.id]: 'compare', [walk.id]: 'active' });
      walk.next = null;
      c.L.unlinked(victim);
      c.say('Set walk->next to NULL. The list now ends at walk, and the old last node is unlinked.', 6, { walk, victim }, { [victim.id]: 'error' });
      release(c, victim, 'victim', 7, { walk });
      return finish(c, 'The last node is gone.', 7, { walk });
    }
  });

  register({
    id: 'sll-delete-pos',
    title: 'Delete at a position',
    group: SINGLY,
    lesson: 'dsa-sll-delete',
    summary: 'Walks to the node before the position and bypasses the node after it.',
    inputs: [valuesIn('10 20 30 40'), intIn('pos', 'Position (0 is the head)', 2, -9, 99)],
    code: [
      'if head is NULL or pos < 0: reject',
      'if pos == 0: delete the head',
      'walk = node at pos - 1 (stop if the list ends first)',
      'if walk is NULL or walk->next is NULL: reject',
      'victim = walk->next',
      'walk->next = victim->next',
      'free(victim)'
    ],
    run({ values, pos }) {
      const c = context(values);
      start(c, ` Delete position ${pos}.`);
      if (!c.L.head || pos < 0) {
        c.say(!c.L.head ? 'The list is empty, so there is nothing at any position (underflow).' : `Position ${pos} is negative, so no node sits there. The list is unchanged.`, 1);
        return c.t.finish(fmt(c.L));
      }
      if (pos === 0) {
        c.say('Position 0 is the head, so this is the same as deleting from the beginning.', 2);
        sllDeleteHead(c, [2, 2, 2]);
        return finish(c, 'The first node is gone.', 2);
      }
      let walk = c.L.head;
      c.say('Start walk at head.', 3, { walk }, { [walk.id]: 'active' });
      walk = advance(c, walk, pos - 1, 'walk', 3);
      if (!walk || !walk.next) {
        c.say(walk ? `walk is the last node, so position ${pos} does not exist (the list has ${c.L.length()} nodes). The list is unchanged.` : `The list ended before position ${pos}, so walk is NULL. The list is unchanged.`, 4, walk ? { walk } : {});
        return c.t.finish(fmt(c.L));
      }
      const victim = walk.next;
      c.say(`walk is the node before position ${pos}. victim is the node to remove: ${victim.value}.`, 5, { walk, victim }, { [victim.id]: 'compare', [walk.id]: 'active' });
      walk.next = victim.next;
      c.L.unlinked(victim);
      c.say(`Point walk->next past the victim, at ${victim.next ? victim.next.value : 'NULL'}. The victim is now unlinked.`, 6, { walk, victim }, { [victim.id]: 'error' });
      release(c, victim, 'victim', 7, { walk });
      return finish(c, 'The node at that position is gone.', 7, { walk });
    }
  });

  register({
    id: 'sll-delete-value',
    title: 'Delete by value',
    group: SINGLY,
    lesson: 'dsa-sll-delete',
    summary: 'Searches with a trailing prev pointer, then bypasses the first node holding the value.',
    inputs: [valuesIn('10 20 30 20'), intIn('value', 'Value to delete', 20)],
    code: [
      'prev = NULL, cur = head',
      'while cur is not NULL and cur->value != value: prev = cur, cur = cur->next',
      'if cur is NULL: report not found',
      'if prev is NULL: head = cur->next, else prev->next = cur->next',
      'free(cur)'
    ],
    run({ values, value }) {
      const c = context(values);
      start(c, ` Delete the first node holding ${value}.`);
      const hit = find(c, value, 2, 'cur');
      if (!hit.node) {
        c.say(c.L.head ? `cur reached NULL without finding ${value}, so there is nothing to delete. The list is unchanged.` : 'The list is empty, so cur starts as NULL and the value cannot be found.', 3);
        return c.t.finish(fmt(c.L));
      }
      const { node, prev } = hit;
      if (!prev) {
        c.L.head = node.next;
        c.L.unlinked(node);
        c.say('prev is NULL: the match is the head, so head itself moves to the second node.', 4, { cur: node }, { [node.id]: 'error' });
      } else {
        prev.next = node.next;
        c.L.unlinked(node);
        c.say(`Point prev->next (${prev.value}) past the match, at ${node.next ? node.next.value : 'NULL'}.`, 4, { prev, cur: node }, { [node.id]: 'error' });
      }
      release(c, node, 'cur', 5, prev ? { prev } : {});
      return finish(c, 'Only the first match was removed; later duplicates stay.', 5);
    }
  });

  // ---------------------------------------------------------------- singly: search, update, count

  register({
    id: 'sll-search',
    title: 'Search',
    group: SINGLY,
    lesson: 'dsa-sll-search-update',
    summary: 'Walks the list comparing each value; returns the index of the first match.',
    inputs: [valuesIn('10 20 30 20'), intIn('target', 'Value to find', 20)],
    code: [
      'walk = head, index = 0',
      'while walk is not NULL:',
      '  if walk->value == target: return index',
      '  walk = walk->next, index = index + 1',
      'return not found'
    ],
    run({ values, target }) {
      const c = context(values);
      start(c, ` Search for ${target}.`);
      const hit = find(c, target, 3);
      if (hit.node) {
        c.say(`Found ${target} at index ${hit.index}. The search stops at the first match.`, 3, { walk: hit.node }, { [hit.node.id]: 'found' }, { index: hit.index });
        return c.t.finish(`found at index ${hit.index}`);
      }
      c.say(`walk reached NULL after checking all ${c.L.length()} nodes: ${target} is not in the list.`, 5);
      return c.t.finish('not found');
    }
  });

  register({
    id: 'sll-update',
    title: 'Update a value',
    group: SINGLY,
    lesson: 'dsa-sll-search-update',
    summary: 'Finds the first node holding a value and overwrites it in place.',
    inputs: [valuesIn('10 20 30 20'), intIn('target', 'Old value', 20), intIn('value', 'New value', 99)],
    code: [
      'node = first node whose value is old',
      'if node is NULL: report not found',
      'node->value = new'
    ],
    run({ values, target, value }) {
      const c = context(values);
      start(c, ` Change the first ${target} into ${value}.`);
      const hit = find(c, target, 1, 'node');
      if (!hit.node) {
        c.say(`No node holds ${target}, so there is nothing to update.`, 2);
        return c.t.finish(fmt(c.L));
      }
      hit.node.value = value;
      return finish(c, `Overwrite the value in the node. No links change: updating never moves nodes.`, 3, { node: hit.node }, { [hit.node.id]: 'found' });
    }
  });

  register({
    id: 'sll-count',
    title: 'Traverse and count',
    group: SINGLY,
    lesson: 'dsa-sll-nodes',
    summary: 'Visits every node once, adding one to a counter each time.',
    inputs: [valuesIn('10 20 30 40')],
    code: [
      'count = 0, walk = head',
      'while walk is not NULL:',
      '  count = count + 1',
      '  walk = walk->next',
      'return count'
    ],
    run({ values }) {
      const c = context(values);
      start(c);
      let count = 0;
      let walk = c.L.head;
      c.say(walk ? 'Start with count = 0 and walk at head.' : 'count = 0 and walk is NULL, so the loop body never runs.', 1, { walk }, walk ? { [walk.id]: 'active' } : {}, { count });
      while (walk) {
        count += 1;
        c.say(`Visit ${walk.value}. count becomes ${count}.`, 3, { walk }, { [walk.id]: 'found' }, { count });
        walk = walk.next;
        c.say(walk ? `Move walk to the next node (${walk.value}).` : 'walk is NULL: the end of the list.', 4, { walk }, walk ? { [walk.id]: 'active' } : {}, { count });
      }
      c.say(`The list has ${count} node${count === 1 ? '' : 's'}.`, 5, {}, {}, { count });
      return c.t.finish(String(count));
    }
  });

  // ---------------------------------------------------------------- singly: reverse, sort, concat

  register({
    id: 'sll-reverse',
    title: 'Reverse',
    group: SINGLY,
    lesson: 'dsa-sll-reverse',
    summary: 'Flips every next pointer using three pointers: prev, curr and next.',
    inputs: [valuesIn('10 20 30 40')],
    code: [
      'prev = NULL, curr = head',
      'while curr is not NULL:',
      '  next = curr->next',
      '  curr->next = prev',
      '  prev = curr',
      '  curr = next',
      'head = prev'
    ],
    run({ values }) {
      const c = context(values);
      start(c);
      let prev = null;
      let curr = c.L.head;
      c.say('prev starts as NULL (the new list is empty) and curr starts at head.', 1, { prev, curr }, curr ? { [curr.id]: 'active' } : {});
      while (curr) {
        const next = curr.next;
        c.say(`Save curr->next (${next ? next.value : 'NULL'}) in next. After the flip it would otherwise be lost.`, 3, { prev, curr, next }, { [curr.id]: 'active' });
        curr.next = prev;
        c.say(`Flip curr->next to point backwards, at ${prev ? prev.value : 'NULL'}.`, 4, { prev, curr, next }, { [curr.id]: 'swap' });
        prev = curr;
        curr = next;
        c.say(`Advance: prev takes ${prev.value} and curr takes ${curr ? curr.value : 'NULL'}.`, 5, { prev, curr, next }, { [prev.id]: 'done' });
      }
      c.L.head = prev;
      return finish(c, 'curr is NULL, so every link is flipped. head now takes prev, the old last node.', 7, {}, prev ? { [prev.id]: 'found' } : {});
    }
  });

  register({
    id: 'sll-sort',
    title: 'Sort (insertion sort by relinking)',
    group: SINGLY,
    lesson: 'dsa-sll-sort',
    summary: 'Detaches nodes one at a time and relinks each into a sorted list. No values are copied.',
    inputs: [valuesIn('30 10 40 20')],
    code: [
      'sorted = NULL',
      'while head is not NULL:',
      '  node = head, head = head->next',
      '  find the last sorted node with value <= node->value',
      '  link node after it (or at the front of sorted)',
      'head = sorted'
    ],
    run({ values }) {
      const c = context(values);
      start(c, ' Nodes move from the unsorted chain (head) to the sorted chain.');
      let sorted = null;
      while (c.L.head) {
        const node = c.L.head;
        c.L.head = node.next;
        node.next = null;
        c.say(`Detach ${node.value} from the front of the unsorted chain. Its next is cleared so it stands alone.`, 3, { sorted, node }, { [node.id]: 'active' });
        if (!sorted || sorted.value > node.value) {
          node.next = sorted;
          sorted = node;
          c.say(sorted.next ? `${node.value} is smaller than the sorted head (${sorted.next.value}), so it goes at the front.` : `The sorted chain is empty, so ${node.value} becomes its head.`, 5, { sorted, node }, { [node.id]: 'found' });
        } else {
          let cur = sorted;
          while (cur.next && cur.next.value <= node.value) {
            c.say(`${cur.next.value} <= ${node.value}, so keep moving. Equal values pass, which keeps the sort stable.`, 4, { sorted, node, cur }, { [cur.next.id]: 'compare' });
            cur = cur.next;
          }
          c.say(`cur (${cur.value}) is the last sorted node not greater than ${node.value}.`, 4, { sorted, node, cur }, { [cur.id]: 'compare' });
          node.next = cur.next;
          cur.next = node;
          c.say(`Link ${node.value} in after ${cur.value}.`, 5, { sorted, node, cur }, { [node.id]: 'found' });
        }
      }
      c.L.head = sorted;
      return finish(c, 'The unsorted chain is empty, so head takes the sorted chain.', 6);
    }
  });

  register({
    id: 'sll-concat',
    title: 'Concatenate two lists',
    group: SINGLY,
    lesson: 'dsa-sll-concat',
    summary: 'Walks to the last node of the first list and points it at the head of the second.',
    inputs: [valuesIn('10 20 30', 'First list'), { key: 'other', label: 'Second list', type: 'ints', default: '40 50', max: 10 }],
    code: [
      'if a is NULL: return b',
      'walk = a',
      'while walk->next is not NULL: walk = walk->next',
      'walk->next = b',
      'return a'
    ],
    run({ values, other }) {
      const c = context(values, { headName: 'a' });
      let b = null;
      let tail = null;
      other.forEach((value) => {
        const node = c.L.allocate(value);
        if (tail) tail.next = node; else b = node;
        tail = node;
      });
      c.say(`Start: a holds ${values.join(', ') || 'nothing'} and b holds ${other.join(', ') || 'nothing'}. They are separate chains.`, null, { b });
      if (!c.L.head) {
        c.L.head = b;
        c.L.loose = [];
        return finish(c, 'a is NULL, so the answer is simply b.', 1);
      }
      let walk = c.L.head;
      c.say('Start walk at the head of a.', 2, { walk, b }, { [walk.id]: 'active' });
      while (walk.next) {
        walk = walk.next;
        c.say(`Move walk to ${walk.value}.`, 3, { walk, b }, { [walk.id]: 'active' });
      }
      c.say(`${walk.value} is the last node of a (its next is NULL).`, 3, { walk, b }, { [walk.id]: 'compare' });
      walk.next = b;
      c.L.loose = [];
      return finish(c, b ? 'Point the last node of a at the head of b. No node is copied.' : 'b is empty, so the last node keeps pointing at NULL.', 4, { walk });
    }
  });

  // ---------------------------------------------------------------- singly: middle, cycle, duplicates

  register({
    id: 'sll-middle',
    title: 'Find the middle node',
    group: SINGLY,
    lesson: 'dsa-sll-middle',
    summary: 'A slow pointer moves one step while a fast pointer moves two; when fast ends, slow is in the middle.',
    inputs: [valuesIn('10 20 30 40 50')],
    code: [
      'if head is NULL: no middle',
      'slow = head, fast = head',
      'while fast is not NULL and fast->next is not NULL:',
      '  slow = slow->next',
      '  fast = fast->next->next',
      'return slow'
    ],
    run({ values }) {
      const c = context(values);
      start(c);
      if (!c.L.head) {
        c.say('The list is empty, so there is no middle node.', 1);
        return c.t.finish('(none)');
      }
      let slow = c.L.head;
      let fast = c.L.head;
      c.say('Both pointers start at head.', 2, { slow, fast }, { [slow.id]: 'active' });
      while (fast && fast.next) {
        slow = slow.next;
        fast = fast.next.next;
        c.say(`slow moves one node to ${slow.value}; fast moves two nodes to ${fast ? fast.value : 'NULL'}.`, 5, { slow, fast }, { [slow.id]: 'active' });
      }
      c.say(`${fast ? 'fast->next is NULL' : 'fast is NULL'}, so the loop stops. slow is at ${slow.value}${c.L.length() % 2 === 0 ? ', the second of the two middle nodes' : ', the exact middle'}.`, 6, { slow, fast }, { [slow.id]: 'found' });
      return c.t.finish(String(slow.value));
    }
  });

  register({
    id: 'sll-cycle',
    title: 'Detect a cycle (Floyd)',
    group: SINGLY,
    lesson: 'dsa-sll-cycle',
    summary: 'Builds a cycle, detects it with slow and fast pointers, finds where it starts, breaks it, then frees the list.',
    inputs: [valuesIn('10 20 30 40 50'), intIn('at', 'Last node links back to index (-1 for none)', 2, -1, 9)],
    code: [
      'setup: if at is valid, last->next = node at index at',
      'slow = head, fast = head',
      'while fast is not NULL and fast->next is not NULL:',
      '  slow = slow->next, fast = fast->next->next',
      '  if slow == fast: cycle found, stop',
      'no meeting: report no cycle',
      'slow = head; while slow != fast: slow = slow->next, fast = fast->next',
      'while fast->next != slow: fast = fast->next',
      'fast->next = NULL (break the cycle)',
      'free every node'
    ],
    run({ values, at }) {
      const c = context(values);
      start(c);
      const nodes = c.L.walk();
      const cyclic = at >= 0 && at < nodes.length;
      if (cyclic) {
        nodes[nodes.length - 1].next = nodes[at];
        c.say(`Setup: link the last node (${nodes[nodes.length - 1].value}) back to the node at index ${at} (${nodes[at].value}). Now a walk that waits for NULL would never end.`, 1, {}, { [nodes[at].id]: 'compare' });
      } else {
        c.say(nodes.length ? 'Setup: no link back, so this is an ordinary list that ends at NULL.' : 'The list is empty, so it cannot have a cycle.', 1);
      }
      let slow = c.L.head;
      let fast = c.L.head;
      let met = false;
      if (slow) c.say('Both pointers start at head.', 2, { slow, fast }, { [slow.id]: 'active' });
      while (fast && fast.next) {
        slow = slow.next;
        fast = fast.next.next;
        met = slow === fast;
        c.say(met ? `slow and fast are both at ${slow.value}: the fast pointer lapped the slow one, which is only possible inside a cycle.` : `slow moves to ${slow.value}, fast moves to ${fast ? fast.value : 'NULL'}.`, met ? 5 : 4, { slow, fast }, met ? { [slow.id]: 'found' } : {});
        if (met) break;
      }
      if (!met) {
        c.say('fast reached NULL, so the list ends. No cycle.', 6, { slow, fast });
        return c.t.finish('no cycle');
      }
      slow = c.L.head;
      c.say('Find the entry: restart slow at head, keep fast at the meeting node, and move both one step at a time.', 7, { slow, fast }, { [slow.id]: 'active' });
      while (slow !== fast) {
        slow = slow.next;
        fast = fast.next;
        c.say(`Both move one step: slow is at ${slow.value}, fast is at ${fast.value}.`, 7, { slow, fast }, { [slow.id]: 'active' });
      }
      const entry = slow;
      c.say(`They meet at ${entry.value}: that node is where the cycle starts.`, 7, { slow, fast }, { [entry.id]: 'found' });
      while (fast.next !== entry) {
        fast = fast.next;
        c.say(`fast->next is not the entry yet, so move fast to ${fast.value}.`, 8, { entry, fast }, { [fast.id]: 'active' });
      }
      c.say(`fast (${fast.value}) is the last node: its next points at the entry.`, 8, { entry, fast }, { [fast.id]: 'compare' });
      fast.next = null;
      c.say(`Set fast->next to NULL. The cycle is broken and the list is an ordinary chain again: ${fmt(c.L)}.`, 9, { entry, fast }, { [fast.id]: 'done' });
      c.say('Now free can walk the list safely and stop at NULL. Freeing a cyclic list would loop forever or free a node twice.', 10);
      return c.t.finish(`cycle starts at ${entry.value}`);
    }
  });

  register({
    id: 'sll-dedupe',
    title: 'Remove duplicates',
    group: SINGLY,
    lesson: 'dsa-sll-dedupe',
    summary: 'For each node, scans the rest of the list and unlinks and frees any later node with the same value.',
    inputs: [valuesIn('10 20 10 30 20 10')],
    code: [
      'for each node cur, starting at head:',
      '  run = cur',
      '  while run->next is not NULL:',
      '    if run->next->value == cur->value:',
      '      victim = run->next, run->next = victim->next, free(victim)',
      '    else run = run->next'
    ],
    run({ values }) {
      const c = context(values);
      start(c);
      for (let cur = c.L.head; cur; cur = cur.next) {
        let run = cur;
        c.say(`cur is ${cur.value}. Scan everything after it for the same value.`, 2, { cur, run }, { [cur.id]: 'active' });
        while (run.next) {
          const look = run.next;
          if (look.value === cur.value) {
            c.say(`${look.value} equals cur's ${cur.value}: a duplicate.`, 4, { cur, run, victim: look }, { [look.id]: 'compare' });
            run.next = look.next;
            c.L.unlinked(look);
            c.say(`Point run->next past the duplicate. It is unlinked but not yet freed.`, 5, { cur, run, victim: look }, { [look.id]: 'error' });
            release(c, look, 'victim', 5, { cur, run });
          } else {
            c.say(`${look.value} differs from ${cur.value}, so run moves on.`, 6, { cur, run }, { [look.id]: 'compare' });
            run = look;
          }
        }
      }
      return finish(c, 'Every value now appears once, in its first position.', 6);
    }
  });

  // ---------------------------------------------------------------- doubly

  const DOPTS = { doubly: true };

  register({
    id: 'dll-insert-head',
    title: 'Insert at the beginning',
    group: DOUBLY,
    lesson: 'dsa-dll-insert',
    summary: 'Links the new node to the old head in both directions, then moves head.',
    inputs: [valuesIn('10 20 30'), intIn('value', 'Value to insert', 5)],
    code: [
      'node = allocate(value)',
      'node->prev = NULL',
      'node->next = head',
      'if head is not NULL: head->prev = node, else tail = node',
      'head = node'
    ],
    run({ values, value }) {
      const c = context(values, DOPTS);
      start(c);
      const node = c.L.allocate(value);
      c.say(`Allocate a node holding ${value}. Both links are NULL.`, 1, { node }, { [node.id]: 'active' });
      node.next = c.L.head;
      c.say('Point the new node\'s next at the old head. The new node has no predecessor, so its prev stays NULL.', 3, { node }, { [node.id]: 'active' });
      if (c.L.head) {
        c.L.head.prev = node;
        c.say('Point the old head\'s prev back at the new node. Both directions must agree.', 4, { node }, { [node.id]: 'active' });
      } else {
        c.L.tail = node;
        c.say('The list was empty, so the new node is also the tail.', 4, { node }, { [node.id]: 'active' });
      }
      c.L.head = node;
      c.L.loose = [];
      return finish(c, 'Move head to the new node.', 5, {}, { [node.id]: 'found' });
    }
  });

  register({
    id: 'dll-insert-tail',
    title: 'Insert at the end',
    group: DOUBLY,
    lesson: 'dsa-dll-insert',
    summary: 'With a tail pointer, appending takes constant time: no walk needed.',
    inputs: [valuesIn('10 20 30'), intIn('value', 'Value to insert', 40)],
    code: [
      'node = allocate(value)',
      'node->next = NULL',
      'node->prev = tail',
      'if tail is not NULL: tail->next = node, else head = node',
      'tail = node'
    ],
    run({ values, value }) {
      const c = context(values, DOPTS);
      start(c);
      const node = c.L.allocate(value);
      c.say(`Allocate a node holding ${value}. Both links are NULL.`, 1, { node }, { [node.id]: 'active' });
      node.prev = c.L.tail;
      c.say(c.L.tail ? `Point the new node's prev at the current tail (${c.L.tail.value}). No walk is needed, because tail already knows where the end is.` : 'The list was empty, so prev stays NULL.', 3, { node }, { [node.id]: 'active' });
      if (c.L.tail) {
        c.L.tail.next = node;
        c.say('Point the old tail\'s next at the new node.', 4, { node }, { [node.id]: 'active' });
      } else {
        c.L.head = node;
        c.say('The list was empty, so the new node is also the head.', 4, { node }, { [node.id]: 'active' });
      }
      c.L.tail = node;
      c.L.loose = [];
      return finish(c, 'Move tail to the new node.', 5, {}, { [node.id]: 'found' });
    }
  });

  register({
    id: 'dll-insert-pos',
    title: 'Insert at a position',
    group: DOUBLY,
    lesson: 'dsa-dll-insert',
    summary: 'Handles the head, the tail and the middle; the middle needs four pointer changes in a safe order.',
    inputs: [valuesIn('10 20 30'), intIn('pos', 'Position (0 is the head)', 1, -9, 99), intIn('value', 'Value to insert', 15)],
    code: [
      'if pos < 0 or pos > length: reject',
      'node = allocate(value)',
      'if pos == 0: node->next = head, head->prev = node, head = node',
      'else if pos == length: node->prev = tail, tail->next = node, tail = node',
      'else: walk = node at pos - 1',
      '  node->prev = walk, node->next = walk->next',
      '  walk->next->prev = node',
      '  walk->next = node'
    ],
    run({ values, pos, value }) {
      const c = context(values, DOPTS);
      const length = c.L.length();
      start(c, ` Insert ${value} at position ${pos}.`);
      if (pos < 0 || pos > length) {
        c.say(`Position ${pos} is outside 0..${length}, the range of valid insert positions for ${length} node${length === 1 ? '' : 's'}. The request is rejected and the list is unchanged.`, 1);
        return c.t.finish(fmt(c.L));
      }
      const node = c.L.allocate(value);
      c.say(`Position ${pos} is valid. Allocate a node holding ${value}.`, 2, { node }, { [node.id]: 'active' });
      if (pos === 0) {
        node.next = c.L.head;
        if (c.L.head) c.L.head.prev = node; else c.L.tail = node;
        c.L.head = node;
        c.L.loose = [];
        return finish(c, 'Position 0: link the node in front of the old head (or make it the only node) and move head.', 3, {}, { [node.id]: 'found' });
      }
      if (pos === length) {
        node.prev = c.L.tail;
        c.L.tail.next = node;
        c.L.tail = node;
        c.L.loose = [];
        return finish(c, 'Position equals the length: append after the old tail and move tail.', 4, {}, { [node.id]: 'found' });
      }
      let walk = c.L.head;
      c.say('Start walk at head.', 5, { node, walk }, { [walk.id]: 'active' });
      walk = advance(c, walk, pos - 1, 'walk', 5, { node });
      node.prev = walk;
      node.next = walk.next;
      c.say(`Fill in the new node's own links first: prev = ${walk.value}, next = ${walk.next.value}. The neighbours don't know about it yet, so the list is still intact.`, 6, { node, walk }, { [node.id]: 'active' });
      walk.next.prev = node;
      c.say(`Point ${walk.next.value}'s prev at the new node.`, 7, { node, walk }, { [node.id]: 'active' });
      walk.next = node;
      c.L.loose = [];
      return finish(c, `Point ${walk.value}'s next at the new node. Now both directions agree.`, 8, { walk }, { [node.id]: 'found' });
    }
  });

  register({
    id: 'dll-delete-head',
    title: 'Delete from the beginning',
    group: DOUBLY,
    lesson: 'dsa-dll-delete',
    summary: 'Moves head forward, clears the new head\'s prev, then frees the old head.',
    inputs: [valuesIn('10 20 30')],
    code: [
      'if head is NULL: report underflow',
      'victim = head',
      'head = victim->next',
      'if head is NULL: tail = NULL, else head->prev = NULL',
      'free(victim)'
    ],
    run({ values }) {
      const c = context(values, DOPTS);
      start(c);
      if (!c.L.head) {
        c.say('head is NULL: there is nothing to delete (underflow).', 1);
        return c.t.finish(fmt(c.L));
      }
      const victim = c.L.head;
      c.say(`Remember the head (${victim.value}) in victim.`, 2, { victim }, { [victim.id]: 'compare' });
      c.L.head = victim.next;
      c.say('Move head to the second node. It still has prev pointing at the victim.', 3, { victim }, { [victim.id]: 'compare' });
      if (c.L.head) c.L.head.prev = null; else c.L.tail = null;
      c.L.unlinked(victim);
      c.say(c.L.head ? 'Clear the new head\'s prev. Otherwise it would point at memory we are about to free.' : 'That was the only node, so tail becomes NULL as well.', 4, { victim }, { [victim.id]: 'error' });
      release(c, victim, 'victim', 5);
      return finish(c, 'The first node is gone.', 5);
    }
  });

  register({
    id: 'dll-delete-tail',
    title: 'Delete from the end',
    group: DOUBLY,
    lesson: 'dsa-dll-delete',
    summary: 'The prev link gives the second-last node directly, so no walk is needed.',
    inputs: [valuesIn('10 20 30')],
    code: [
      'if tail is NULL: report underflow',
      'victim = tail',
      'tail = victim->prev',
      'if tail is NULL: head = NULL, else tail->next = NULL',
      'free(victim)'
    ],
    run({ values }) {
      const c = context(values, DOPTS);
      start(c);
      if (!c.L.tail) {
        c.say('tail is NULL: there is nothing to delete (underflow).', 1);
        return c.t.finish(fmt(c.L));
      }
      const victim = c.L.tail;
      c.say(`Remember the tail (${victim.value}) in victim.`, 2, { victim }, { [victim.id]: 'compare' });
      c.L.tail = victim.prev;
      c.say('Move tail back using prev. A singly linked list would have to walk the whole list to find this node.', 3, { victim }, { [victim.id]: 'compare' });
      if (c.L.tail) c.L.tail.next = null; else c.L.head = null;
      c.L.unlinked(victim);
      c.say(c.L.tail ? 'Clear the new tail\'s next, so the list ends there.' : 'That was the only node, so head becomes NULL as well.', 4, { victim }, { [victim.id]: 'error' });
      release(c, victim, 'victim', 5);
      return finish(c, 'The last node is gone.', 5);
    }
  });

  register({
    id: 'dll-delete-node',
    title: 'Delete a specified node',
    group: DOUBLY,
    lesson: 'dsa-dll-delete',
    summary: 'Given a pointer to a node, bypass it in both directions. No predecessor search is needed.',
    inputs: [valuesIn('10 20 30 40'), intIn('value', 'Delete the node holding', 20)],
    code: [
      'node = first node whose value matches',
      'if node is NULL: report not found',
      'if node->prev is NULL: head = node->next, else node->prev->next = node->next',
      'if node->next is NULL: tail = node->prev, else node->next->prev = node->prev',
      'free(node)'
    ],
    run({ values, value }) {
      const c = context(values, DOPTS);
      start(c, ` Delete the first node holding ${value}.`);
      const hit = find(c, value, 1, 'node');
      if (!hit.node) {
        c.say(`No node holds ${value}, so there is nothing to delete.`, 2);
        return c.t.finish(fmt(c.L));
      }
      const node = hit.node;
      const before = node.prev;
      const after = node.next;
      if (before) before.next = after; else c.L.head = after;
      c.say(before ? `Point ${before.value}'s next past the node, at ${after ? after.value : 'NULL'}.` : 'The node has no prev, so it is the head: head moves forward.', 3, { node }, { [node.id]: 'compare' });
      if (after) after.prev = before; else c.L.tail = before;
      c.L.unlinked(node);
      c.say(after ? `Point ${after.value}'s prev back past the node, at ${before ? before.value : 'NULL'}.` : 'The node has no next, so it is the tail: tail moves back.', 4, { node }, { [node.id]: 'error' });
      release(c, node, 'node', 5);
      return finish(c, 'Both neighbours now point at each other.', 5);
    }
  });

  register({
    id: 'dll-traverse',
    title: 'Traverse forward and backward',
    group: DOUBLY,
    lesson: 'dsa-dll-nodes',
    summary: 'Forward follows next from head; backward follows prev from tail.',
    inputs: [valuesIn('10 20 30 40')],
    code: [
      'walk = head',
      'while walk is not NULL: visit walk, walk = walk->next',
      'walk = tail',
      'while walk is not NULL: visit walk, walk = walk->prev'
    ],
    run({ values }) {
      const c = context(values, DOPTS);
      start(c);
      const forward = [];
      const backward = [];
      let walk = c.L.head;
      c.say(walk ? 'Forward pass: walk starts at head.' : 'Forward pass: head is NULL, so there is nothing to visit.', 1, { walk }, walk ? { [walk.id]: 'active' } : {});
      while (walk) {
        forward.push(walk.value);
        c.say(`Visit ${walk.value}. Forward so far: ${forward.join(' ')}.`, 2, { walk }, { [walk.id]: 'found' });
        walk = walk.next;
      }
      walk = c.L.tail;
      c.say(walk ? 'Backward pass: walk starts at tail and follows prev.' : 'Backward pass: tail is NULL, so there is nothing to visit.', 3, { walk }, walk ? { [walk.id]: 'active' } : {});
      while (walk) {
        backward.push(walk.value);
        c.say(`Visit ${walk.value}. Backward so far: ${backward.join(' ')}.`, 4, { walk }, { [walk.id]: 'found' });
        walk = walk.prev;
      }
      c.say('Both passes visit the same nodes in opposite orders. That only works because next and prev always agree.', 4);
      return c.t.finish(`${forward.join(' ') || '(empty)'} | ${backward.join(' ') || '(empty)'}`);
    }
  });

  register({
    id: 'dll-search',
    title: 'Search',
    group: DOUBLY,
    lesson: 'dsa-dll-search-reverse',
    summary: 'Walks forward from head comparing each value; the first match wins.',
    inputs: [valuesIn('10 20 30 20'), intIn('target', 'Value to find', 30)],
    code: [
      'walk = head, index = 0',
      'while walk is not NULL:',
      '  if walk->value == target: return walk',
      '  walk = walk->next, index = index + 1',
      'return not found'
    ],
    run({ values, target }) {
      const c = context(values, DOPTS);
      start(c, ` Search for ${target}.`);
      const hit = find(c, target, 3);
      if (hit.node) {
        c.say(`Found ${target} at index ${hit.index}. The returned pointer lets the caller read hit->prev and hit->next immediately.`, 3, { walk: hit.node }, { [hit.node.id]: 'found' });
        return c.t.finish(`found at index ${hit.index}`);
      }
      c.say(`walk reached NULL: ${target} is not in the list.`, 5);
      return c.t.finish('not found');
    }
  });

  register({
    id: 'dll-reverse',
    title: 'Reverse',
    group: DOUBLY,
    lesson: 'dsa-dll-search-reverse',
    summary: 'Swaps every node\'s prev and next, then swaps head and tail.',
    inputs: [valuesIn('10 20 30 40')],
    code: [
      'walk = head',
      'while walk is not NULL:',
      '  swap walk->prev and walk->next',
      '  last = walk',
      '  walk = walk->prev (this is the old next)',
      'swap head and tail'
    ],
    run({ values }) {
      const c = context(values, DOPTS);
      start(c);
      let walk = c.L.head;
      c.say(walk ? 'Start walk at head.' : 'The list is empty, so the loop never runs.', 1, { walk }, walk ? { [walk.id]: 'active' } : {});
      while (walk) {
        const old = walk.next;
        walk.next = walk.prev;
        walk.prev = old;
        c.say(`Swap the two links of ${walk.value}. Its next and prev have traded places.`, 3, { walk }, { [walk.id]: 'swap' });
        walk = walk.prev;
        c.say(walk ? `Move to the old next, which is now reachable through prev: ${walk.value}.` : 'The old next was NULL: every node is flipped.', 5, { walk }, walk ? { [walk.id]: 'active' } : {});
      }
      const head = c.L.head;
      c.L.head = c.L.tail;
      c.L.tail = head;
      return finish(c, 'Swap head and tail, because the old last node now starts the list.', 6);
    }
  });

  // ---------------------------------------------------------------- circular

  const CIRC = { circular: true, showHead: false, showTail: true, tailName: 'last' };

  register({
    id: 'cll-traverse',
    title: 'Traverse a circular list',
    group: CIRCULAR,
    lesson: 'dsa-cll-basics',
    summary: 'Starts at last->next and stops when the walk returns to where it began, since there is no NULL.',
    inputs: [valuesIn('10 20 30 40')],
    code: [
      'if last is NULL: the list is empty',
      'start = last->next, walk = start',
      'do:',
      '  visit walk',
      '  walk = walk->next',
      'while walk != start'
    ],
    run({ values }) {
      const c = context(values, CIRC);
      start(c, ' A circular list keeps a pointer to the last node; its next is the head.');
      if (!c.L.tail) {
        c.say('last is NULL: the list is empty, so there is nothing to walk.', 1);
        return c.t.finish('(empty)');
      }
      const first = c.L.tail.next;
      let walk = first;
      const seen = [];
      c.say(`Start at last->next (${first.value}) and remember it as the starting point.`, 2, { walk, start: first }, { [walk.id]: 'active' });
      do {
        seen.push(walk.value);
        c.say(`Visit ${walk.value}.`, 4, { walk, start: first }, { [walk.id]: 'found' });
        walk = walk.next;
        c.say(walk === first ? `walk is back at the starting node (${first.value}), so the loop stops.` : `Move walk to ${walk.value}.`, 5, { walk, start: first }, { [walk.id]: 'active' });
      } while (walk !== first);
      c.say(`A loop that waited for NULL would never stop here. Visited: ${seen.join(' ')}.`, 6);
      return c.t.finish(seen.join(' '));
    }
  });

  register({
    id: 'cll-insert',
    title: 'Insert into a circular list',
    group: CIRCULAR,
    lesson: 'dsa-cll-modify',
    summary: 'Keeps the circle closed: the new node always has a successor, and last moves only when the node is appended.',
    inputs: [valuesIn('10 20 30'), intIn('pos', 'Position (0 is the head)', 3, -9, 99), intIn('value', 'Value to insert', 40)],
    code: [
      'if pos < 0 or pos > length: reject',
      'node = allocate(value)',
      'if last is NULL: node->next = node, last = node',
      'else if pos == 0: node->next = last->next, last->next = node',
      'else: walk = node at pos - 1',
      '  node->next = walk->next, walk->next = node',
      '  if walk == last: last = node'
    ],
    run({ values, pos, value }) {
      const c = context(values, CIRC);
      const length = c.L.length();
      start(c, ` Insert ${value} at position ${pos}.`);
      if (pos < 0 || pos > length) {
        c.say(`Position ${pos} is outside 0..${length}. The request is rejected and the list is unchanged.`, 1);
        return c.t.finish(fmt(c.L));
      }
      const node = c.L.allocate(value);
      c.say(`Allocate a node holding ${value}.`, 2, { node }, { [node.id]: 'active' });
      if (!c.L.tail) {
        node.next = node;
        c.L.setLast(node);
        c.L.loose = [];
        return finish(c, 'The list was empty. The node points at itself, which is a circle of one, and last takes it.', 3, {}, { [node.id]: 'found' });
      }
      if (pos === 0) {
        node.next = c.L.tail.next;
        c.say('Point the new node at the current head (last->next).', 4, { node }, { [node.id]: 'active' });
        c.L.tail.next = node;
        c.L.setLast(c.L.tail);
        c.L.loose = [];
        return finish(c, 'Point last->next at the new node. It is the new head; last does not move.', 4, {}, { [node.id]: 'found' });
      }
      let walk = c.L.head;
      c.say('Start walk at the head.', 5, { node, walk }, { [walk.id]: 'active' });
      walk = advance(c, walk, pos - 1, 'walk', 5, { node });
      node.next = walk.next;
      c.say(`Point the new node at ${walk.next.value}, the node that will follow it.`, 6, { node, walk }, { [node.id]: 'active' });
      walk.next = node;
      const wasLast = walk === c.L.tail;
      if (wasLast) c.L.setLast(node); else c.L.setLast(c.L.tail);
      c.L.loose = [];
      return finish(c, wasLast ? 'walk was last, so the new node is the new end of the circle. Move last to it.' : 'Point walk->next at the new node. last is unchanged.', wasLast ? 7 : 6, { walk }, { [node.id]: 'found' });
    }
  });

  register({
    id: 'cll-delete',
    title: 'Delete from a circular list',
    group: CIRCULAR,
    lesson: 'dsa-cll-modify',
    summary: 'Finds the first match with a trailing prev; handles a lone node and a deleted last.',
    inputs: [valuesIn('10 20 30 40'), intIn('value', 'Value to delete', 40)],
    code: [
      'if last is NULL: report underflow',
      'prev = last, cur = last->next',
      'loop: if cur->value == value: stop',
      '  if cur == last: report not found',
      '  prev = cur, cur = cur->next',
      'if cur == prev: last = NULL (the only node)',
      'else: prev->next = cur->next, and if cur == last: last = prev',
      'free(cur)'
    ],
    run({ values, value }) {
      const c = context(values, CIRC);
      start(c, ` Delete the first node holding ${value}.`);
      if (!c.L.tail) {
        c.say('last is NULL: the list is empty (underflow).', 1);
        return c.t.finish(fmt(c.L));
      }
      let prev = c.L.tail;
      let cur = c.L.head;
      c.say('prev starts at last (the node before the head) and cur starts at the head.', 2, { prev, cur }, { [cur.id]: 'active' });
      for (;;) {
        const hit = cur.value === value;
        c.say(`Compare ${cur.value} with ${value}: ${hit ? 'equal' : 'different'}.`, 3, { prev, cur }, { [cur.id]: hit ? 'found' : 'compare' });
        if (hit) break;
        if (cur === c.L.tail) {
          c.say(`cur was the last node and still no match: ${value} is not in the list. Without this check the loop would circle forever.`, 4);
          return c.t.finish(fmt(c.L));
        }
        prev = cur;
        cur = cur.next;
      }
      if (cur === prev) {
        c.L.setLast(null);
        c.L.unlinked(cur);
        c.say('cur is also prev, so this is the only node. The list becomes empty: last = NULL.', 6, { cur }, { [cur.id]: 'error' });
      } else {
        const wasLast = cur === c.L.tail;
        prev.next = cur.next;
        c.L.setLast(wasLast ? prev : c.L.tail);
        c.L.unlinked(cur);
        c.say(wasLast ? `Bypass the node. It was last, so last moves back to ${prev.value}.` : `Point ${prev.value}'s next past the node, at ${cur.next.value}.`, 7, { prev, cur }, { [cur.id]: 'error' });
      }
      release(c, cur, 'cur', 8);
      return finish(c, 'The circle is closed again.', 8);
    }
  });

  register({
    id: 'cdll-insert',
    title: 'Insert into a doubly circular list',
    group: CIRCULAR,
    lesson: 'dsa-cll-doubly',
    summary: 'Every insertion is "insert before a node"; the tail is simply head->prev.',
    inputs: [valuesIn('10 20 30'), intIn('pos', 'Position (0 is the head)', 3, -9, 99), intIn('value', 'Value to insert', 40)],
    code: [
      'if pos < 0 or pos > length: reject',
      'node = allocate(value)',
      'if head is NULL: node->next = node->prev = node, head = node',
      'else: after = node at pos (or head when pos == length), before = after->prev',
      '  node->prev = before, node->next = after',
      '  before->next = node, after->prev = node',
      '  if pos == 0: head = node'
    ],
    run({ values, pos, value }) {
      const c = context(values, { doubly: true, circular: true, showTail: false });
      const length = c.L.length();
      start(c, ' The tail is not stored: it is head->prev.');
      if (pos < 0 || pos > length) {
        c.say(`Position ${pos} is outside 0..${length}. The request is rejected and the list is unchanged.`, 1);
        return c.t.finish(fmt(c.L));
      }
      const node = c.L.allocate(value);
      c.say(`Allocate a node holding ${value}.`, 2, { node }, { [node.id]: 'active' });
      if (!c.L.head) {
        node.next = node;
        node.prev = node;
        c.L.head = node;
        c.L.tail = node;
        c.L.loose = [];
        return finish(c, 'The list was empty: the node is its own next and prev, and head takes it.', 3, {}, { [node.id]: 'found' });
      }
      const after = pos === length ? c.L.head : c.L.nodeAt(pos);
      const before = after.prev;
      c.say(`The new node goes between ${before.value} and ${after.value}${pos === length ? ' (position equals the length, so it lands just before head, at the end of the circle)' : ''}.`, 4, { node, before, after }, { [before.id]: 'compare', [after.id]: 'compare' });
      node.prev = before;
      node.next = after;
      c.say('Fill in the new node\'s own links first. The neighbours still link to each other.', 5, { node, before, after }, { [node.id]: 'active' });
      before.next = node;
      c.say(`Point ${before.value}'s next at the new node.`, 6, { node, before, after }, { [node.id]: 'active' });
      after.prev = node;
      if (pos === 0) c.L.head = node;
      c.L.tail = c.L.head.prev;
      c.L.loose = [];
      return finish(c, pos === 0 ? `Point ${after.value}'s prev at the new node, then head moves to it.` : `Point ${after.value}'s prev at the new node.`, pos === 0 ? 7 : 6, {}, { [node.id]: 'found' });
    }
  });

  register({
    id: 'cdll-delete',
    title: 'Delete from a doubly circular list',
    group: CIRCULAR,
    lesson: 'dsa-cll-doubly',
    summary: 'Neighbours are always present (a lone node is its own neighbour), so only head and the single-node case are special.',
    inputs: [valuesIn('10 20 30 40'), intIn('value', 'Value to delete', 10)],
    code: [
      'if head is NULL: report underflow',
      'node = first node whose value matches (at most length steps)',
      'if node is NULL: report not found',
      'if node->next == node: head = NULL',
      'else: node->prev->next = node->next, node->next->prev = node->prev',
      '  if node == head: head = node->next',
      'free(node)'
    ],
    run({ values, value }) {
      const c = context(values, { doubly: true, circular: true, showTail: false });
      start(c, ` Delete the first node holding ${value}.`);
      if (!c.L.head) {
        c.say('head is NULL: the list is empty (underflow).', 1);
        return c.t.finish(fmt(c.L));
      }
      const hit = find(c, value, 2, 'node');
      if (!hit.node) {
        c.say(`${value} is not in the list: the search stopped after one full lap. The list is unchanged.`, 3);
        return c.t.finish(fmt(c.L));
      }
      const node = hit.node;
      if (node.next === node) {
        c.L.head = null;
        c.L.tail = null;
        c.L.unlinked(node);
        c.say('The node is its own next, so it is the only node. The list becomes empty: head = NULL.', 4, { node }, { [node.id]: 'error' });
      } else {
        node.prev.next = node.next;
        node.next.prev = node.prev;
        const wasHead = node === c.L.head;
        if (wasHead) c.L.head = node.next;
        c.L.tail = c.L.head.prev;
        c.L.unlinked(node);
        c.say(`Bypass the node in both directions: ${node.prev.value} and ${node.next.value} now point at each other.${wasHead ? ' It was the head, so head moves to the next node.' : ''}`, wasHead ? 6 : 5, { node }, { [node.id]: 'error' });
      }
      release(c, node, 'node', 7);
      return finish(c, 'The circle is closed again.', 7);
    }
  });

  // ---------------------------------------------------------------- applications

  register({
    id: 'josephus',
    title: 'Josephus problem',
    group: APPS,
    lesson: 'dsa-ll-josephus',
    summary: 'People stand in a circle; every k-th is eliminated until one survives. A circular list does exactly this.',
    inputs: [intIn('n', 'People (n)', 7, 1, 12), intIn('k', 'Count (k)', 3, 1, 15)],
    code: [
      'build a circular list of people 1..n',
      'cur = the person just before person 1',
      'while cur->next != cur:',
      '  move cur forward k - 1 times',
      '  victim = cur->next; cur->next = victim->next; free(victim)',
      'survivor = cur->value'
    ],
    run({ n, k }) {
      const c = context(Array.from({ length: n }, (_, i) => i + 1), { circular: true, showHead: false, showTail: false });
      c.say(`Start: ${n} ${n === 1 ? 'person stands' : 'people stand'} in a circle. Counting starts at person 1 and every ${k}${k === 1 ? 'st' : k === 2 ? 'nd' : k === 3 ? 'rd' : 'th'} person is eliminated.`);
      let cur = c.L.tail;
      c.L.head = cur.next;
      c.say('cur points at the person just before person 1, so cur->next is where counting begins.', 2, { cur }, { [cur.id]: 'active' });
      const order = [];
      while (cur.next !== cur) {
        for (let i = 0; i < k - 1; i += 1) {
          cur = cur.next;
          c.say(`Count ${i + 1}: cur moves to person ${cur.value}.`, 4, { cur }, { [cur.id]: 'active' });
        }
        const victim = cur.next;
        c.say(`The next person, ${victim.value}, is the ${k}${k === 1 ? 'st' : k === 2 ? 'nd' : k === 3 ? 'rd' : 'th'} counted. They are eliminated.`, 5, { cur, victim }, { [victim.id]: 'compare' });
        cur.next = victim.next;
        c.L.head = cur.next;
        c.L.unlinked(victim);
        c.say(`Point cur->next past person ${victim.value}. The circle closes up.`, 5, { cur, victim }, { [victim.id]: 'error' });
        release(c, victim, 'victim', 5, { cur });
        order.push(victim.value);
      }
      c.say(`Only one node is left: cur->next == cur. Person ${cur.value} survives.`, 6, { cur }, { [cur.id]: 'found' });
      return c.t.finish(`eliminated ${order.join(' ') || '(none)'}; survivor ${cur.value}`);
    }
  });

  const term = (coef, exp) => (exp === 0 ? `${coef}` : exp === 1 ? `${coef}x` : `${coef}x^${exp}`);
  const polyText = (terms) => (terms.length ? terms.map(([coef, exp], i) => (i === 0 ? term(coef, exp) : `${coef < 0 ? '-' : '+'} ${term(Math.abs(coef), exp)}`)).join(' ') : '0');

  function readPoly(ints) {
    if (ints.length % 2 !== 0) return null;
    const terms = [];
    for (let i = 0; i < ints.length; i += 2) {
      const [coef, exp] = [ints[i], ints[i + 1]];
      if (coef === 0 || exp < 0 || (terms.length && exp >= terms[terms.length - 1][1])) return null;
      terms.push([coef, exp]);
    }
    return terms;
  }

  register({
    id: 'poly-add',
    title: 'Add two polynomials',
    group: APPS,
    lesson: 'dsa-ll-polynomial',
    summary: 'Each term is a node (coefficient, exponent) kept in decreasing exponent order; adding is a merge.',
    inputs: [
      { key: 'a', label: 'Polynomial A as coefficient exponent pairs', type: 'ints', default: '3 4 2 2 5 0', max: 12 },
      { key: 'b', label: 'Polynomial B as coefficient exponent pairs', type: 'ints', default: '4 3 -2 2 1 1', max: 12 }
    ],
    code: [
      'p = a, q = b, sum = empty',
      'while p and q are both not NULL:',
      '  if p->exp > q->exp: append p\'s term, p = p->next',
      '  else if p->exp < q->exp: append q\'s term, q = q->next',
      '  else: c = p->coef + q->coef; append (c, exp) if c != 0; advance both',
      'append whatever remains of p, then of q'
    ],
    run({ a, b }) {
      const termsA = readPoly(a);
      const termsB = readPoly(b);
      const c = context([], { showHead: false, showTail: false });
      if (!termsA || !termsB) {
        c.say('Each polynomial needs coefficient and exponent pairs, with non-zero coefficients and strictly decreasing, non-negative exponents. Example: 3 4 2 2 5 0 means 3x^4 + 2x^2 + 5.');
        c.say('Nothing is built until the input is valid.');
        return c.t.finish('invalid polynomial');
      }
      const make = (coef, exp) => {
        const node = c.L.allocate(term(coef, exp));
        node.coef = coef;
        node.exp = exp;
        return node;
      };
      const build = (terms) => {
        let head = null;
        let tail = null;
        terms.forEach(([coef, exp]) => {
          const node = make(coef, exp);
          if (tail) tail.next = node; else head = node;
          tail = node;
        });
        return head;
      };
      const headA = build(termsA);
      c.L.loose = [];
      const headB = build(termsB);
      let p = headA;
      let q = headB;
      let sum = null;
      let last = null;
      c.L.head = headA;
      const view = (msg, line, marks = {}) => c.say(msg, line, { a: headA, b: headB, p, q, sum }, marks);
      view(`Start: A = ${polyText(termsA)} and B = ${polyText(termsB)}. Each term is one node.`, null);
      const append = (coef, exp) => {
        const node = make(coef, exp);
        if (last) last.next = node; else sum = node;
        last = node;
        return node;
      };
      while (p && q) {
        if (p.exp > q.exp) {
          const node = append(p.coef, p.exp);
          view(`A's exponent ${p.exp} is larger than B's ${q.exp}, so only A has this power. Copy ${p.value} to the sum.`, 3, { [p.id]: 'compare', [node.id]: 'found' });
          p = p.next;
        } else if (p.exp < q.exp) {
          const node = append(q.coef, q.exp);
          view(`B's exponent ${q.exp} is larger than A's ${p.exp}, so only B has this power. Copy ${q.value} to the sum.`, 4, { [q.id]: 'compare', [node.id]: 'found' });
          q = q.next;
        } else {
          const coef = p.coef + q.coef;
          if (coef !== 0) {
            const node = append(coef, p.exp);
            view(`Equal exponents (${p.exp}): add the coefficients ${p.coef} + ${q.coef} = ${coef}.`, 5, { [p.id]: 'compare', [q.id]: 'compare', [node.id]: 'found' });
          } else {
            view(`Equal exponents (${p.exp}): ${p.coef} + ${q.coef} = 0, so the term cancels and no node is added.`, 5, { [p.id]: 'compare', [q.id]: 'compare' });
          }
          p = p.next;
          q = q.next;
        }
      }
      while (p || q) {
        const from = p || q;
        const node = append(from.coef, from.exp);
        view(`One polynomial is used up, so copy the remaining term ${from.value} unchanged.`, 6, { [from.id]: 'compare', [node.id]: 'found' });
        if (p) p = p.next; else q = q.next;
      }
      const out = [];
      for (let node = sum; node; node = node.next) out.push([node.coef, node.exp]);
      view(`Done. The sum is ${polyText(out)}.`, 6);
      return c.t.finish(polyText(out));
    }
  });
})();
