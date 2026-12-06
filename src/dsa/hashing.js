// Hash tables: real tables that are really probed. Every slot, chain and probe
// sequence shown is read back from the structure, never written by hand.
// Keys are whole numbers 0..999, so the hash is the plain division method: key mod size.

function dsaIsPrime(n) {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false;
  return true;
}

function dsaNextPrime(n) {
  let p = n;
  while (!dsaIsPrime(p)) p += 1;
  return p;
}

// "insert 12, search 22, delete 12" -> [{ op, key }]. Bad scripts become an error a learner can act on.
function dsaParseHashOps(text) {
  const parts = String(text).split(',').map((part) => part.trim()).filter(Boolean);
  if (!parts.length) throw new Error('Operations: write at least one, for example "insert 12, search 12".');
  if (parts.length > 14) throw new Error('Operations: use at most 14 operations.');
  return parts.map((part) => {
    const match = /^(insert|search|delete)\s+(\d{1,3})$/.exec(part);
    if (!match) throw new Error(`Operations: "${part}" is not valid. Use insert N, search N or delete N with N from 0 to 999.`);
    return { op: match[1], key: Number(match[2]) };
  });
}

// Slot reached on probe number i. Linear: h+i. Quadratic: h+i*i. Double: h+i*step, step = 1 + key mod (size-1).
function dsaProbeSlot(mode, key, size, i) {
  const home = key % size;
  if (mode === 'linear') return (home + i) % size;
  if (mode === 'quad') return (home + i * i) % size;
  return (home + i * (1 + (key % (size - 1)))) % size;
}

const DSA_HASH_INPUTS = (size, ops, extra = []) => [
  { key: 'size', label: 'Table size', type: 'int', default: size, minValue: 3, maxValue: 13 },
  { key: 'ops', label: 'Operations', type: 'text', default: ops, maxLength: 150, pattern: '^[a-z0-9 ,]+$', patternHelp: 'use insert N, search N or delete N separated by commas' },
  ...extra
];

class DsaChainTable {
  constructor(size) {
    this.size = size;
    this.buckets = Array.from({ length: size }, () => []);
    this.n = 0;
  }

  view(marks = {}) {
    return { buckets: this.buckets.map((b) => b.slice()), marks, labels: this.buckets.map((_, i) => String(i)) };
  }

  vars() {
    return { n: this.n, size: this.size, loadFactor: (this.n / this.size).toFixed(2) };
  }

  result() {
    return this.buckets.map((b) => (b.length ? b.join(',') : '-')).join(' ');
  }
}

function dsaRunChaining({ size, ops }) {
  const script = dsaParseHashOps(ops);
  const trace = new DsaTrace('buckets');
  const t = new DsaChainTable(size);
  trace.step(`Start: ${size} empty buckets. Each bucket will hold a chain of keys. Hash function: key mod ${size}.`, t.view(), { vars: t.vars() });
  script.forEach(({ op, key }) => {
    const b = key % size;
    trace.step(`${op} ${key}: ${key} mod ${size} = ${b}, so bucket ${b}.`, t.view({ [`${b},0`]: t.buckets[b].length ? 'compare' : undefined }), { line: 1, vars: { ...t.vars(), key, bucket: b } });
    const chain = t.buckets[b];
    let at = -1;
    for (let i = 0; i < chain.length; i += 1) {
      const hit = chain[i] === key;
      trace.step(hit ? `Walk bucket ${b}: position ${i} holds ${key}. Match.` : `Walk bucket ${b}: position ${i} holds ${chain[i]}, not ${key}. Go on.`, t.view({ [`${b},${i}`]: hit ? 'found' : 'compare' }), { line: 2, vars: { ...t.vars(), key, bucket: b } });
      if (hit) { at = i; break; }
    }
    if (op === 'insert') {
      if (at >= 0) {
        trace.step(`${key} is already in the chain, so nothing is added.`, t.view({ [`${b},${at}`]: 'found' }), { line: 3, vars: t.vars() });
      } else {
        chain.push(key);
        t.n += 1;
        trace.step(`Add ${key} at the end of chain ${b}.${chain.length > 1 ? ` The bucket already held ${chain.length - 1} key(s): that is a collision, resolved by chaining.` : ''}`, t.view({ [`${b},${chain.length - 1}`]: 'done' }), { line: 3, vars: t.vars() });
      }
    } else if (op === 'search') {
      trace.step(at >= 0 ? `Found ${key} at position ${at} of bucket ${b}.` : `Reached the end of bucket ${b} without finding ${key}: not in the table.`, t.view(at >= 0 ? { [`${b},${at}`]: 'found' } : {}), { line: 4, vars: t.vars() });
    } else if (at >= 0) {
      chain.splice(at, 1);
      t.n -= 1;
      trace.step(`Unlink ${key} from bucket ${b}. The rest of the chain stays in order, and nothing else needs a marker.`, t.view(), { line: 5, vars: t.vars() });
    } else {
      trace.step(`${key} is not in bucket ${b}, so there is nothing to delete.`, t.view(), { line: 5, vars: t.vars() });
    }
  });
  trace.step(`Done. n = ${t.n}, size = ${t.size}, load factor = ${(t.n / t.size).toFixed(2)}. A chained table can exceed load factor 1.`, t.view(), { vars: t.vars() });
  return trace.finish(t.result());
}

class DsaOpenTable {
  constructor(mode, size) {
    this.mode = mode;
    this.size = size;
    this.slots = new Array(size).fill(null); // null = empty, 'X' = tombstone, number = key
    this.n = 0;
    this.tombs = 0;
  }

  view(marks = {}) {
    return { cells: this.slots.map((s) => (s === null ? '-' : s)), marks, pointers: {} };
  }

  vars(extra = {}) {
    return { n: this.n, size: this.size, tombstones: this.tombs, loadFactor: (this.n / this.size).toFixed(2), ...extra };
  }

  result() {
    return this.slots.map((s) => (s === null ? '-' : s)).join(' ');
  }
}

const DSA_PROBE_NAME = { linear: 'linear', quad: 'quadratic', double: 'double hashing' };

function dsaProbeText(mode, key, size, i, slot) {
  const home = key % size;
  if (mode === 'linear') return `(${home} + ${i}) mod ${size} = ${slot}`;
  if (mode === 'quad') return `(${home} + ${i}*${i}) mod ${size} = ${slot}`;
  return `(${home} + ${i}*${1 + (key % (size - 1))}) mod ${size} = ${slot}`;
}

function dsaOpenInsert(t, key, trace, quiet) {
  const { mode, size } = t;
  const seq = [];
  let firstTomb = -1;
  const say = (msg, marks, line) => { if (!quiet) trace.step(msg, t.view(marks), { line, vars: t.vars({ key }), panels: [{ title: 'Probe sequence (slots)', items: seq.slice() }] }); };
  const place = (slot) => {
    if (t.slots[slot] === 'X') t.tombs -= 1;
    t.slots[slot] = key;
    t.n += 1;
    return true;
  };
  for (let i = 0; i < size; i += 1) {
    const slot = dsaProbeSlot(mode, key, size, i);
    seq.push(slot);
    const cell = t.slots[slot];
    const how = dsaProbeText(mode, key, size, i, slot);
    if (cell === null) {
      const target = firstTomb >= 0 ? firstTomb : slot;
      const reuse = firstTomb >= 0 ? ` The key is not in the table, so reuse the tombstone seen earlier at slot ${firstTomb}.` : '';
      place(target);
      say(`Probe ${i}: ${how}. Slot ${slot} is empty, so the search is over: ${key} is not present.${reuse} Place ${key} in slot ${target}.`, { [target]: 'done' }, 3);
      return true;
    }
    if (cell === 'X') {
      if (firstTomb < 0) firstTomb = slot;
      say(`Probe ${i}: ${how}. Slot ${slot} holds a tombstone. Remember it, but keep probing: ${key} might still be further along.`, { [slot]: 'compare' }, 2);
    } else if (cell === key) {
      say(`Probe ${i}: ${how}. Slot ${slot} already holds ${key}, so there is nothing to insert.`, { [slot]: 'found' }, 2);
      return false;
    } else {
      say(`Probe ${i}: ${how}. Slot ${slot} holds ${cell}: collision. Try the next probe.`, { [slot]: 'error' }, 2);
    }
  }
  if (firstTomb >= 0) {
    place(firstTomb);
    say(`Every probe was used and none was empty, but a tombstone at slot ${firstTomb} is free to reuse. Place ${key} there.`, { [firstTomb]: 'done' }, 3);
    return true;
  }
  const reason = t.n + t.tombs >= size
    ? 'The table is full.'
    : `${DSA_PROBE_NAME[mode]} probing only reaches slots ${[...new Set(seq)].sort((a, b) => a - b).join(', ')}, all taken, even though other slots are empty. Use a prime size and keep the table under half full.`;
  say(`Could not insert ${key}: all ${size} probes failed. ${reason}`, Object.fromEntries(seq.map((s) => [s, 'error'])), 4);
  return false;
}

function dsaOpenFind(t, key, trace, line) {
  const { mode, size } = t;
  const seq = [];
  for (let i = 0; i < size; i += 1) {
    const slot = dsaProbeSlot(mode, key, size, i);
    seq.push(slot);
    const cell = t.slots[slot];
    const how = dsaProbeText(mode, key, size, i, slot);
    const panels = [{ title: 'Probe sequence (slots)', items: seq.slice() }];
    if (cell === null) {
      trace.step(`Probe ${i}: ${how}. Slot ${slot} is empty. A key placed by probing would have stopped here or earlier, so ${key} is not in the table.`, t.view({ [slot]: 'compare' }), { line, vars: t.vars({ key }), panels });
      return -1;
    }
    if (cell === key) {
      trace.step(`Probe ${i}: ${how}. Slot ${slot} holds ${key}. Found.`, t.view({ [slot]: 'found' }), { line, vars: t.vars({ key }), panels });
      return slot;
    }
    trace.step(`Probe ${i}: ${how}. Slot ${slot} ${cell === 'X' ? 'holds a tombstone, which does not end a search' : `holds ${cell}, not ${key}`}. Keep probing.`, t.view({ [slot]: 'compare' }), { line, vars: t.vars({ key }), panels });
  }
  trace.step(`All ${size} probes done without an empty slot or a match: ${key} is not in the table.`, t.view(), { line, vars: t.vars({ key }), panels: [{ title: 'Probe sequence (slots)', items: seq.slice() }] });
  return -1;
}

function dsaRehash(t, trace) {
  const newSize = dsaNextPrime(t.size * 2);
  const live = t.slots.filter((s) => typeof s === 'number');
  trace.step(`Rehash: ${t.n} keys in ${t.size} slots, so the next insert would pass load factor 0.50. Allocate ${newSize} slots (the first prime at or above ${t.size * 2}). Every key must be hashed again, because key mod ${newSize} differs from key mod ${t.size}.`, t.view(), { line: 6, vars: t.vars() });
  const next = new DsaOpenTable(t.mode, newSize);
  live.forEach((key) => {
    dsaOpenInsert(next, key, trace, true);
    trace.step(`Reinsert ${key}: it now lands in slot ${next.slots.indexOf(key)} of ${newSize}.`, next.view({ [next.slots.indexOf(key)]: 'done' }), { line: 6, vars: next.vars() });
  });
  return next;
}

function dsaRunOpen(mode, { size, ops, naive = 0, grow = false }) {
  const script = dsaParseHashOps(ops);
  const trace = new DsaTrace('array');
  let t = new DsaOpenTable(mode, size);
  trace.step(`Start: ${size} empty slots (shown as -). Probing: ${DSA_PROBE_NAME[mode]}. Home slot = key mod ${size}.${mode === 'quad' && !dsaIsPrime(size) ? ` Note that ${size} is not prime, so quadratic probing may not reach every slot.` : ''}`, t.view(), { vars: t.vars() });
  script.forEach(({ op, key }) => {
    if (op === 'insert') {
      if (grow && 2 * (t.n + 1) > t.size) t = dsaRehash(t, trace);
      trace.step(`insert ${key}: home slot ${key} mod ${t.size} = ${key % t.size}.`, t.view(), { line: 1, vars: t.vars({ key }) });
      dsaOpenInsert(t, key, trace, false);
    } else if (op === 'search') {
      trace.step(`search ${key}: start at its home slot ${key % t.size}.`, t.view(), { line: 1, vars: t.vars({ key }) });
      dsaOpenFind(t, key, trace, 5);
    } else {
      trace.step(`delete ${key}: find it first.`, t.view(), { line: 1, vars: t.vars({ key }) });
      const slot = dsaOpenFind(t, key, trace, 6);
      if (slot >= 0) {
        t.n -= 1;
        if (naive) {
          t.slots[slot] = null;
          trace.step(`Empty slot ${slot} outright. This is the bug: any key whose probe sequence passed through slot ${slot} can no longer be reached.`, t.view({ [slot]: 'error' }), { line: 6, vars: t.vars() });
        } else {
          t.slots[slot] = 'X';
          t.tombs += 1;
          trace.step(`Mark slot ${slot} as a tombstone (X). Searches treat it as "occupied, keep going"; inserts may reuse it.`, t.view({ [slot]: 'swap' }), { line: 6, vars: t.vars() });
        }
      }
    }
  });
  trace.step(`Done. n = ${t.n}, size = ${t.size}, tombstones = ${t.tombs}, load factor = ${(t.n / t.size).toFixed(2)}.`, t.view(), { vars: t.vars() });
  return trace.finish(t.result());
}

dsaRegisterAlgo({
  id: 'hash-chaining',
  title: 'Separate chaining',
  group: 'Hash tables',
  kind: 'buckets',
  lesson: 'dsa-hash-chaining',
  summary: 'Each bucket holds a linked chain, so colliding keys simply share a bucket.',
  inputs: DSA_HASH_INPUTS(5, 'insert 12, insert 22, insert 7, insert 8, search 22, delete 12, search 12'),
  code: [
    'b = key mod size',
    'walk chain b comparing keys',
    'insert: not found -> append key to chain b',
    'search: report found or not found',
    'delete: unlink the node from chain b'
  ],
  run: dsaRunChaining
});

dsaRegisterAlgo({
  id: 'hash-linear',
  title: 'Linear probing',
  group: 'Hash tables',
  kind: 'array',
  lesson: 'dsa-hash-linear',
  summary: 'On a collision, try the next slot, then the next, wrapping around.',
  inputs: DSA_HASH_INPUTS(7, 'insert 14, insert 21, insert 7, insert 8, search 7, delete 21, search 7, insert 28'),
  code: [
    'slot = (key mod size + i) mod size, i = 0, 1, 2 ...',
    'occupied by another key or tombstone: i = i + 1',
    'insert: empty slot (or first tombstone) -> store key',
    'insert: size probes used -> table full',
    'search: stop at a match or an empty slot',
    'delete: find, then mark a tombstone'
  ],
  run: (input) => dsaRunOpen('linear', input)
});

dsaRegisterAlgo({
  id: 'hash-quadratic',
  title: 'Quadratic probing',
  group: 'Hash tables',
  kind: 'array',
  lesson: 'dsa-hash-quadratic',
  summary: 'Probe h, h+1, h+4, h+9 ... to avoid long runs. Not every size reaches every slot.',
  inputs: DSA_HASH_INPUTS(7, 'insert 7, insert 14, insert 21, insert 28, search 28'),
  code: [
    'slot = (key mod size + i*i) mod size, i = 0, 1, 2 ...',
    'occupied by another key or tombstone: i = i + 1',
    'insert: empty slot (or first tombstone) -> store key',
    'insert: size probes used -> failed, table may still have free slots',
    'search: stop at a match or an empty slot',
    'delete: find, then mark a tombstone'
  ],
  run: (input) => dsaRunOpen('quad', input)
});

dsaRegisterAlgo({
  id: 'hash-double',
  title: 'Double hashing',
  group: 'Hash tables',
  kind: 'array',
  lesson: 'dsa-hash-double',
  summary: 'A second hash decides the step size, so different keys follow different probe paths.',
  inputs: DSA_HASH_INPUTS(7, 'insert 10, insert 17, insert 24, insert 31, search 31'),
  code: [
    'step = 1 + key mod (size - 1); slot = (key mod size + i*step) mod size',
    'occupied by another key or tombstone: i = i + 1',
    'insert: empty slot (or first tombstone) -> store key',
    'insert: size probes used -> failed',
    'search: stop at a match or an empty slot',
    'delete: find, then mark a tombstone'
  ],
  run: (input) => dsaRunOpen('double', input)
});

dsaRegisterAlgo({
  id: 'hash-delete',
  title: 'Deletion: tombstone vs emptying',
  group: 'Hash tables',
  kind: 'array',
  lesson: 'dsa-hash-delete',
  summary: 'Delete from a linear-probing table, once correctly and once by simply emptying the slot.',
  inputs: DSA_HASH_INPUTS(7, 'insert 3, insert 10, insert 17, delete 10, search 17', [
    { key: 'naive', label: 'Empty the slot instead of using a tombstone (1 = yes)', type: 'int', default: 0, minValue: 0, maxValue: 1 }
  ]),
  code: [
    'slot = (key mod size + i) mod size',
    'occupied: i = i + 1',
    'insert: empty slot (or first tombstone) -> store key',
    'insert: size probes used -> table full',
    'search: stop at a match or an empty slot',
    'delete: tombstone (correct) or empty (breaks searches)'
  ],
  run: (input) => dsaRunOpen('linear', input)
});

dsaRegisterAlgo({
  id: 'hash-rehash',
  title: 'Load factor and rehashing',
  group: 'Hash tables',
  kind: 'array',
  lesson: 'dsa-hash-rehash',
  summary: 'Before an insert would push the load factor past 0.5, grow to the next prime size and re-hash every key.',
  inputs: DSA_HASH_INPUTS(5, 'insert 3, insert 8, insert 13, insert 18, insert 23, insert 28'),
  code: [
    'slot = (key mod size + i) mod size',
    'occupied: i = i + 1',
    'insert: empty slot (or first tombstone) -> store key',
    'insert: size probes used -> table full',
    'if 2 * (n + 1) > size: rehash',
    'rehash: new size = next prime >= 2 * size; reinsert every key'
  ],
  run: (input) => dsaRunOpen('linear', { ...input, grow: true })
});
