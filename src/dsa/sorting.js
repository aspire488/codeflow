// Searching and sorting. Every algorithm here really runs on an array and counts the
// comparisons, swaps and moves it really makes. Sorts work on {v, id} items, where id
// is the original position, so tests can check stability from the final order.

const DSA_SEARCH_INPUTS = (defaults, target) => [
  { key: 'values', label: 'Array', type: 'ints', default: defaults, max: 12 },
  { key: 'target', label: 'Target', type: 'int', default: target, minValue: -9999, maxValue: 9999 }
];
const DSA_SORT_INPUT = (defaults) => [{ key: 'values', label: 'Array', type: 'ints', default: defaults, max: 12 }];

const dsaIsSortedAsc = (a) => {
  for (let i = 1; i < a.length; i += 1) if (a[i - 1] > a[i]) return i;
  return -1;
};

// Marks every index outside [low, high] as dim, plus any extra marks.
function dsaSearchMarks(n, low, high, extra = {}) {
  const marks = {};
  for (let i = 0; i < n; i += 1) if (i < low || i > high) marks[i] = 'dim';
  return Object.assign(marks, extra);
}

function dsaSearchPointers(n, pointers) {
  const out = {};
  Object.entries(pointers).forEach(([name, idx]) => { if (idx >= 0 && idx < n) out[name] = idx; });
  return out;
}

const dsaSearchView = (cells, marks, pointers) => ({ cells: cells.slice(), marks, pointers: dsaSearchPointers(cells.length, pointers), aux: [] });

dsaRegisterAlgo({
  id: 'search-linear',
  title: 'Linear search',
  group: 'Searching',
  kind: 'array',
  lesson: 'dsa-search-linear',
  summary: 'Checks each element from the left until it finds the target or runs out.',
  inputs: DSA_SEARCH_INPUTS('7 3 9 3 5 8', 5),
  code: [
    'for i = 0 to n - 1:',
    '  if a[i] == target: return i',
    'return -1'
  ],
  run({ values, target }) {
    const trace = new DsaTrace('array');
    const n = values.length;
    let comparisons = 0;
    trace.step(n ? `Look for ${target}, starting at index 0 and moving right. Nothing is assumed about the order.` : `The array is empty, so there is nothing to look at and ${target} cannot be found.`, dsaSearchView(values, {}, {}), { vars: { comparisons } });
    for (let i = 0; i < n; i += 1) {
      comparisons += 1;
      const hit = values[i] === target;
      trace.step(hit ? `Compare a[${i}] = ${values[i]} with ${target}. They are equal, so the target is at index ${i}. Stop.` : `Compare a[${i}] = ${values[i]} with ${target}. Not equal, so move to the next index.`,
        dsaSearchView(values, hit ? { [i]: 'found' } : { [i]: 'compare' }, { i }), { line: hit ? 2 : 1, vars: { i, comparisons } });
      if (hit) return trace.finish(i);
    }
    trace.step(`Every element was checked (${comparisons} comparisons) and none equals ${target}. Return -1.`, dsaSearchView(values, {}, {}), { line: 3, vars: { comparisons } });
    return trace.finish(-1);
  }
});

dsaRegisterAlgo({
  id: 'search-binary',
  title: 'Binary search (iterative)',
  group: 'Searching',
  kind: 'array',
  lesson: 'dsa-search-binary',
  summary: 'Halves the range of a sorted array each step. Refuses unsorted input.',
  inputs: DSA_SEARCH_INPUTS('2 5 8 12 16 23 38 56 72 91', 23),
  code: [
    'if array is not sorted: refuse',
    'low = 0; high = n - 1',
    'while low <= high:',
    '  mid = low + (high - low) / 2',
    '  if a[mid] == target: return mid',
    '  if a[mid] < target: low = mid + 1',
    '  else: high = mid - 1',
    'return -1'
  ],
  run({ values, target }) {
    const trace = new DsaTrace('array');
    const n = values.length;
    const bad = dsaIsSortedAsc(values);
    if (bad !== -1) {
      trace.step(`Binary search needs a sorted array, but a[${bad - 1}] = ${values[bad - 1]} is bigger than a[${bad}] = ${values[bad]}.`, dsaSearchView(values, { [bad - 1]: 'error', [bad]: 'error' }, {}), { line: 1, vars: { comparisons: 0 } });
      trace.step('The precondition fails, so the search stops here. Running it anyway could discard the half that holds the target and report a wrong "not found". Sort first, or use linear search.', dsaSearchView(values, { [bad - 1]: 'error', [bad]: 'error' }, {}), { line: 1, vars: { comparisons: 0 } });
      return trace.finish('not sorted');
    }
    let low = 0;
    let high = n - 1;
    let comparisons = 0;
    trace.step(`The array is sorted. The target ${target} can only be inside the range low..high, which starts as the whole array.`, dsaSearchView(values, {}, { low, high }), { line: 2, vars: { low, high, comparisons } });
    while (low <= high) {
      const mid = low + Math.floor((high - low) / 2);
      comparisons += 1;
      trace.step(`mid = ${low} + (${high} - ${low}) / 2 = ${mid}. Compare a[${mid}] = ${values[mid]} with ${target}.`, dsaSearchView(values, dsaSearchMarks(n, low, high, { [mid]: 'compare' }), { low, mid, high }), { line: 4, vars: { low, mid, high, comparisons } });
      if (values[mid] === target) {
        trace.step(`a[${mid}] equals ${target}. Found at index ${mid} after ${comparisons} comparisons.`, dsaSearchView(values, dsaSearchMarks(n, low, high, { [mid]: 'found' }), { low, mid, high }), { line: 5, vars: { low, mid, high, comparisons } });
        return trace.finish(mid);
      }
      if (values[mid] < target) {
        trace.step(`${values[mid]} is smaller than ${target}, so the target can only be to the right. Discard indexes ${low} to ${mid}: low = ${mid + 1}.`, dsaSearchView(values, dsaSearchMarks(n, mid + 1, high, { [mid]: 'swap' }), { low: mid + 1, high }), { line: 6, vars: { low: mid + 1, high, comparisons } });
        low = mid + 1;
      } else {
        trace.step(`${values[mid]} is larger than ${target}, so the target can only be to the left. Discard indexes ${mid} to ${high}: high = ${mid - 1}.`, dsaSearchView(values, dsaSearchMarks(n, low, mid - 1, { [mid]: 'swap' }), { low, high: mid - 1 }), { line: 7, vars: { low, high: mid - 1, comparisons } });
        high = mid - 1;
      }
    }
    trace.step(`low (${low}) is now greater than high (${high}), so the range is empty. ${target} is not in the array. Return -1.`, dsaSearchView(values, dsaSearchMarks(n, 1, 0), {}), { line: 8, vars: { low, high, comparisons } });
    return trace.finish(-1);
  }
});

dsaRegisterAlgo({
  id: 'search-binary-recursive',
  title: 'Binary search (recursive)',
  group: 'Searching',
  kind: 'array',
  lesson: 'dsa-search-binary-recursive',
  summary: 'The same halving, written as a function that calls itself on one half.',
  inputs: DSA_SEARCH_INPUTS('2 5 8 12 16 23 38 56 72 91', 23),
  code: [
    'search(low, high):',
    '  if low > high: return -1',
    '  mid = low + (high - low) / 2',
    '  if a[mid] == target: return mid',
    '  if a[mid] < target: return search(mid + 1, high)',
    '  return search(low, mid - 1)'
  ],
  run({ values, target }) {
    const trace = new DsaTrace('array');
    const n = values.length;
    const bad = dsaIsSortedAsc(values);
    if (bad !== -1) {
      trace.step(`Binary search needs a sorted array, but a[${bad - 1}] = ${values[bad - 1]} is bigger than a[${bad}] = ${values[bad]}. The search is refused instead of returning an answer that might be wrong.`, dsaSearchView(values, { [bad - 1]: 'error', [bad]: 'error' }, {}), { vars: { comparisons: 0 } });
      return trace.finish('not sorted');
    }
    const stack = [];
    let comparisons = 0;
    let deepest = 0;
    const panel = () => [{ title: 'Call stack', items: stack.slice().reverse() }];
    const vars = (extra) => Object.assign({ comparisons, depth: stack.length, deepest }, extra);
    const search = (low, high) => {
      stack.push(`search(${low}, ${high})`);
      deepest = Math.max(deepest, stack.length);
      trace.step(`Call search(${low}, ${high}). It owns the range ${low}..${high}.`, dsaSearchView(values, dsaSearchMarks(n, low, high), { low, high }), { line: 1, vars: vars({ low, high }), panels: panel() });
      let answer;
      if (low > high) {
        trace.step(`low (${low}) is greater than high (${high}), so the range is empty. Base case: return -1.`, dsaSearchView(values, dsaSearchMarks(n, 1, 0), {}), { line: 2, vars: vars({ low, high }), panels: panel() });
        answer = -1;
      } else {
        const mid = low + Math.floor((high - low) / 2);
        comparisons += 1;
        trace.step(`mid = ${mid}. Compare a[${mid}] = ${values[mid]} with ${target}.`, dsaSearchView(values, dsaSearchMarks(n, low, high, { [mid]: 'compare' }), { low, mid, high }), { line: 3, vars: vars({ low, mid, high }), panels: panel() });
        if (values[mid] === target) {
          trace.step(`Equal. Return ${mid}. Each waiting caller will pass this value straight back up.`, dsaSearchView(values, dsaSearchMarks(n, low, high, { [mid]: 'found' }), { low, mid, high }), { line: 4, vars: vars({ low, mid, high }), panels: panel() });
          answer = mid;
        } else if (values[mid] < target) {
          trace.step(`${values[mid]} < ${target}: recurse on the right half, search(${mid + 1}, ${high}).`, dsaSearchView(values, dsaSearchMarks(n, low, high, { [mid]: 'swap' }), { low, mid, high }), { line: 5, vars: vars({ low, mid, high }), panels: panel() });
          answer = search(mid + 1, high);
        } else {
          trace.step(`${values[mid]} > ${target}: recurse on the left half, search(${low}, ${mid - 1}).`, dsaSearchView(values, dsaSearchMarks(n, low, high, { [mid]: 'swap' }), { low, mid, high }), { line: 6, vars: vars({ low, mid, high }), panels: panel() });
          answer = search(low, mid - 1);
        }
      }
      stack.pop();
      return answer;
    };
    const index = search(0, n - 1);
    trace.step(`The outermost call returns ${index}. The deepest the stack got was ${deepest} frame${deepest === 1 ? '' : 's'}.`, dsaSearchView(values, index >= 0 ? { [index]: 'found' } : {}, {}), { vars: vars({}), panels: panel() });
    return trace.finish(index);
  }
});

dsaRegisterAlgo({
  id: 'search-first-last',
  title: 'First and last occurrence',
  group: 'Searching',
  kind: 'array',
  lesson: 'dsa-search-variations',
  summary: 'Two binary searches that keep going after a hit: one leftwards, one rightwards.',
  inputs: DSA_SEARCH_INPUTS('1 2 4 4 4 4 7 9', 4),
  code: [
    'first: low = 0; high = n - 1; found = -1',
    '  while low <= high: mid = low + (high - low) / 2',
    '    if a[mid] == target: found = mid; high = mid - 1',
    '    else if a[mid] < target: low = mid + 1 else high = mid - 1',
    'last: the same loop, but on a hit set low = mid + 1',
    'return first, last'
  ],
  run({ values, target }) {
    const trace = new DsaTrace('array');
    const n = values.length;
    const bad = dsaIsSortedAsc(values);
    if (bad !== -1) {
      trace.step(`Binary search needs a sorted array, but a[${bad - 1}] = ${values[bad - 1]} is bigger than a[${bad}] = ${values[bad]}. The search is refused.`, dsaSearchView(values, { [bad - 1]: 'error', [bad]: 'error' }, {}), { vars: { comparisons: 0 } });
      return trace.finish('not sorted');
    }
    let comparisons = 0;
    const found = {};
    [['first', 1], ['last', 5]].forEach(([name, lineBase]) => {
      let low = 0;
      let high = n - 1;
      let best = -1;
      const isFirst = name === 'first';
      trace.step(`Start the ${name}-occurrence search over the whole array. On a match we remember it and keep looking ${isFirst ? 'left' : 'right'} for a better one.`, dsaSearchView(values, {}, { low, high }), { line: lineBase, vars: { pass: name, low, high, comparisons } });
      while (low <= high) {
        const mid = low + Math.floor((high - low) / 2);
        comparisons += 1;
        const mark = best >= 0 ? { [best]: 'found', [mid]: values[mid] === target ? 'found' : 'compare' } : { [mid]: 'compare' };
        if (values[mid] === target) {
          best = mid;
          trace.step(`mid = ${mid}: a[${mid}] = ${values[mid]} matches. Remember ${mid} and search ${isFirst ? `left (high = ${mid - 1})` : `right (low = ${mid + 1})`} for a ${isFirst ? 'smaller' : 'larger'} index.`, dsaSearchView(values, dsaSearchMarks(n, low, high, mark), { low, mid, high }), { line: isFirst ? 3 : 5, vars: { pass: name, low, mid, high, best, comparisons } });
          if (isFirst) high = mid - 1; else low = mid + 1;
        } else if (values[mid] < target) {
          trace.step(`mid = ${mid}: ${values[mid]} < ${target}, so go right: low = ${mid + 1}.`, dsaSearchView(values, dsaSearchMarks(n, low, high, mark), { low, mid, high }), { line: isFirst ? 4 : 5, vars: { pass: name, low, mid, high, best, comparisons } });
          low = mid + 1;
        } else {
          trace.step(`mid = ${mid}: ${values[mid]} > ${target}, so go left: high = ${mid - 1}.`, dsaSearchView(values, dsaSearchMarks(n, low, high, mark), { low, mid, high }), { line: isFirst ? 4 : 5, vars: { pass: name, low, mid, high, best, comparisons } });
          high = mid - 1;
        }
      }
      found[name] = best;
      trace.step(best >= 0 ? `The ${name} occurrence is at index ${best}.` : `${target} was never matched, so there is no ${name} occurrence.`, dsaSearchView(values, best >= 0 ? { [best]: 'found' } : {}, {}), { line: isFirst ? 4 : 5, vars: { pass: name, [name]: best, comparisons } });
    });
    const count = found.first >= 0 ? found.last - found.first + 1 : 0;
    const marks = {};
    if (found.first >= 0) for (let i = found.first; i <= found.last; i += 1) marks[i] = 'found';
    trace.step(count ? `${target} occupies indexes ${found.first} to ${found.last}, so it appears ${count} time${count === 1 ? '' : 's'}. Total comparisons: ${comparisons}.` : `${target} is not in the array. Both answers are -1.`, dsaSearchView(values, marks, {}), { line: 6, vars: { first: found.first, last: found.last, count, comparisons } });
    return trace.finish(`${found.first} ${found.last}`);
  }
});

dsaRegisterAlgo({
  id: 'search-rotated',
  title: 'Search in a rotated sorted array',
  group: 'Searching',
  kind: 'array',
  lesson: 'dsa-search-rotated',
  summary: 'Finds which half is in order, then decides whether the target lies inside it.',
  inputs: DSA_SEARCH_INPUTS('15 18 2 3 6 12', 6),
  code: [
    'low = 0; high = n - 1',
    'while low <= high:',
    '  mid = low + (high - low) / 2',
    '  if a[mid] == target: return mid',
    '  if a[low] <= a[mid]:   (left half sorted)',
    '    if a[low] <= target < a[mid]: high = mid - 1 else low = mid + 1',
    '  else:                  (right half sorted)',
    '    if a[mid] < target <= a[high]: low = mid + 1 else high = mid - 1',
    'return -1'
  ],
  run({ values, target }) {
    const trace = new DsaTrace('array');
    const n = values.length;
    let descents = 0;
    let equalNeighbours = false;
    for (let i = 1; i < n; i += 1) {
      if (values[i - 1] > values[i]) descents += 1;
      if (values[i - 1] === values[i]) equalNeighbours = true;
    }
    if (equalNeighbours || descents > 1 || (descents === 1 && values[n - 1] > values[0])) {
      trace.step('This is not a sorted array of distinct values that was rotated once, which is what this search assumes. With duplicates the sorted half cannot always be identified, so the search is refused.', dsaSearchView(values, {}, {}), { vars: { comparisons: 0 } });
      return trace.finish('not a rotated sorted array');
    }
    let low = 0;
    let high = n - 1;
    let comparisons = 0;
    trace.step(`The array is a sorted array of distinct values rotated once. Look for ${target} in the range low..high, which starts as everything.`, dsaSearchView(values, {}, { low, high }), { line: 1, vars: { low, high, comparisons } });
    while (low <= high) {
      const mid = low + Math.floor((high - low) / 2);
      comparisons += 1;
      trace.step(`mid = ${mid}. Compare a[${mid}] = ${values[mid]} with ${target}.`, dsaSearchView(values, dsaSearchMarks(n, low, high, { [mid]: 'compare' }), { low, mid, high }), { line: 3, vars: { low, mid, high, comparisons } });
      if (values[mid] === target) {
        trace.step(`Equal. Found at index ${mid}.`, dsaSearchView(values, dsaSearchMarks(n, low, high, { [mid]: 'found' }), { low, mid, high }), { line: 4, vars: { low, mid, high, comparisons } });
        return trace.finish(mid);
      }
      const leftSorted = values[low] <= values[mid];
      const sorted = {};
      for (let i = leftSorted ? low : mid; i <= (leftSorted ? mid : high); i += 1) sorted[i] = 'active';
      sorted[mid] = 'compare';
      if (leftSorted) {
        const inside = values[low] <= target && target < values[mid];
        trace.step(`a[${low}] = ${values[low]} <= a[${mid}] = ${values[mid]}, so indexes ${low}..${mid} are in order. ${target} ${inside ? 'lies' : 'does not lie'} between ${values[low]} and ${values[mid]}, so ${inside ? `keep the left half: high = ${mid - 1}` : `discard it: low = ${mid + 1}`}.`, dsaSearchView(values, dsaSearchMarks(n, low, high, sorted), { low, mid, high }), { line: inside ? 6 : 6, vars: { low, mid, high, comparisons } });
        if (inside) high = mid - 1; else low = mid + 1;
      } else {
        const inside = values[mid] < target && target <= values[high];
        trace.step(`a[${low}] = ${values[low]} is larger than a[${mid}] = ${values[mid]}, so the rotation point is on the left and indexes ${mid}..${high} are in order. ${target} ${inside ? 'lies' : 'does not lie'} between ${values[mid]} and ${values[high]}, so ${inside ? `keep the right half: low = ${mid + 1}` : `discard it: high = ${mid - 1}`}.`, dsaSearchView(values, dsaSearchMarks(n, low, high, sorted), { low, mid, high }), { line: 8, vars: { low, mid, high, comparisons } });
        if (inside) low = mid + 1; else high = mid - 1;
      }
    }
    trace.step(`The range is empty, so ${target} is not in the array. Return -1.`, dsaSearchView(values, {}, {}), { line: 9, vars: { low, high, comparisons } });
    return trace.finish(-1);
  }
});

dsaRegisterAlgo({
  id: 'search-hash',
  title: 'Hash lookup (linear probing)',
  group: 'Searching',
  kind: 'array',
  lesson: 'dsa-search-hash',
  summary: 'Jumps to slot key % 11 and probes forward only if that slot is taken.',
  inputs: [
    { key: 'values', label: 'Keys to insert (not negative)', type: 'ints', default: '22 13 35 3 44 33', max: 8 },
    { key: 'target', label: 'Key to find', type: 'int', default: 3, minValue: 0, maxValue: 9999 }
  ],
  code: [
    'slot = key % 11',
    'repeat up to 11 times:',
    '  probes = probes + 1',
    '  if table[slot] == key: return slot',
    '  if table[slot] is empty: return -1',
    '  slot = (slot + 1) % 11'
  ],
  run({ values, target }) {
    const SIZE = 11;
    if (values.some((key) => key < 0)) throw new DsaInputError('values', 'Keys must not be negative in this lab.');
    if (values.length >= SIZE) throw new DsaInputError('values', 'Use fewer keys than table slots, so an empty slot always ends a failed search.');
    const trace = new DsaTrace('array');
    const table = new Array(SIZE).fill('_');
    const view = (marks, pointers) => ({ cells: table.slice(), marks, pointers, aux: [] });
    trace.step(`An empty table of ${SIZE} slots (_ means empty). A key k goes to slot k % ${SIZE}.`, view({}, {}));
    values.forEach((key) => {
      let slot = key % SIZE;
      for (let tries = 0; tries < SIZE; tries += 1) {
        if (table[slot] === key) {
          trace.step(`Key ${key} is already in slot ${slot}, so it is not inserted twice.`, view({ [slot]: 'found' }, { slot }));
          return;
        }
        if (table[slot] === '_') {
          table[slot] = key;
          trace.step(`Insert ${key} (home slot ${key % SIZE}) into empty slot ${slot}.`, view({ [slot]: 'active' }, { slot }));
          return;
        }
        trace.step(`Slot ${slot} holds ${table[slot]}, so ${key} collides and moves on to slot ${(slot + 1) % SIZE}.`, view({ [slot]: 'compare' }, { slot }));
        slot = (slot + 1) % SIZE;
      }
    });
    let slot = target % SIZE;
    let probes = 0;
    trace.step(`Now look for ${target}. It hashes to slot ${slot} (${target} % ${SIZE}).`, view({ [slot]: 'compare' }, { slot }), { line: 1, vars: { slot, probes } });
    for (let tries = 0; tries < SIZE; tries += 1) {
      probes += 1;
      if (table[slot] === target) {
        trace.step(`Probe ${probes}: slot ${slot} holds ${target}. Found.`, view({ [slot]: 'found' }, { slot }), { line: 4, vars: { slot, probes } });
        return trace.finish(slot);
      }
      if (table[slot] === '_') {
        trace.step(`Probe ${probes}: slot ${slot} is empty. If ${target} had been inserted it would be here or earlier, so it is absent.`, view({ [slot]: 'error' }, { slot }), { line: 5, vars: { slot, probes } });
        return trace.finish(-1);
      }
      trace.step(`Probe ${probes}: slot ${slot} holds ${table[slot]}, not ${target}. Try slot ${(slot + 1) % SIZE}.`, view({ [slot]: 'compare' }, { slot }), { line: 6, vars: { slot, probes } });
      slot = (slot + 1) % SIZE;
    }
    return trace.finish(-1);
  }
});

// ---------------------------------------------------------------- sorting

class DsaSortRun {
  constructor(values, counts) {
    this.items = values.map((v, id) => ({ v, id }));
    this.trace = new DsaTrace('array');
    this.comparisons = 0;
    this.swaps = 0;
    this.moves = 0;
    this.counts = counts; // which counters this algorithm reports: 'swaps', 'moves'
  }

  get cells() { return this.items.map((item) => item.v); }

  vars(extra = {}) {
    const out = { comparisons: this.comparisons };
    if (this.counts.includes('swaps')) out.swaps = this.swaps;
    if (this.counts.includes('moves')) out.moves = this.moves;
    return Object.assign(out, extra);
  }

  step(msg, line, { marks = {}, pointers = {}, aux = [], panels = [], vars = {} } = {}) {
    const n = this.items.length;
    const kept = {};
    Object.entries(pointers).forEach(([name, idx]) => { if (idx >= 0 && idx < n) kept[name] = idx; });
    this.trace.step(msg, { cells: this.cells, marks, pointers: kept, aux, bars: true }, { line, vars: this.vars(vars), panels });
  }

  swap(i, j) {
    [this.items[i], this.items[j]] = [this.items[j], this.items[i]];
    this.swaps += 1;
  }

  finish() {
    const out = this.trace.finish(this.cells.join(' '));
    out.order = this.items.map((item) => item.id);
    return out;
  }
}

const dsaRange = (from, to) => { const out = []; for (let i = from; i <= to; i += 1) out.push(i); return out; };
const dsaMarkAll = (indexes, mark, base = {}) => { indexes.forEach((i) => { base[i] = mark; }); return base; };
const dsaStart = (s, text) => s.step(s.items.length ? text : 'The array is empty. There is nothing to sort, and the loops below never run.', null);

dsaRegisterAlgo({
  id: 'sort-bubble',
  title: 'Bubble sort',
  group: 'Sorting',
  kind: 'array',
  lesson: 'dsa-sort-bubble',
  summary: 'Swaps neighbours that are out of order; stops early when a whole pass makes no swap.',
  inputs: DSA_SORT_INPUT('5 1 4 2 8 3'),
  code: [
    'for pass = 0 to n - 2:',
    '  swapped = false',
    '  for j = 0 to n - 2 - pass:',
    '    if a[j] > a[j + 1]:',
    '      swap a[j], a[j + 1]; swapped = true',
    '  if not swapped: stop'
  ],
  run({ values }) {
    const s = new DsaSortRun(values, ['swaps']);
    const a = s.items;
    const n = a.length;
    dsaStart(s, 'Bubble sort compares neighbours and swaps them if they are out of order. After each pass the largest remaining value has bubbled to the end.');
    for (let pass = 0; pass < n - 1; pass += 1) {
      let swapped = false;
      const tail = dsaMarkAll(dsaRange(n - pass, n - 1), 'done');
      for (let j = 0; j < n - 1 - pass; j += 1) {
        s.comparisons += 1;
        const out = a[j].v > a[j + 1].v;
        s.step(`Pass ${pass + 1}: compare a[${j}] = ${a[j].v} with a[${j + 1}] = ${a[j + 1].v}. ${out ? 'The left one is bigger, so they are out of order.' : 'They are in order, so leave them.'}`, 4, { marks: Object.assign({}, tail, { [j]: 'compare', [j + 1]: 'compare' }), pointers: { j }, vars: { pass: pass + 1 } });
        if (out) {
          s.swap(j, j + 1);
          swapped = true;
          s.step(`Swap them. ${a[j + 1].v} moves one step right.`, 5, { marks: Object.assign({}, tail, { [j]: 'swap', [j + 1]: 'swap' }), pointers: { j }, vars: { pass: pass + 1 } });
        }
      }
      if (!swapped) {
        s.step(`Pass ${pass + 1} made no swaps, so every neighbouring pair is in order and the array is sorted. Stop early.`, 6, { marks: dsaMarkAll(dsaRange(0, n - 1), 'done'), vars: { pass: pass + 1 } });
        return s.finish();
      }
      s.step(`End of pass ${pass + 1}: ${a[n - 1 - pass].v} is now in its final place.`, 6, { marks: dsaMarkAll(dsaRange(n - 1 - pass, n - 1), 'done'), vars: { pass: pass + 1 } });
    }
    s.step(n ? 'Every pass is done. The array is sorted.' : 'Nothing to do. An empty array is sorted.', null, { marks: dsaMarkAll(dsaRange(0, n - 1), 'done') });
    return s.finish();
  }
});

dsaRegisterAlgo({
  id: 'sort-selection',
  title: 'Selection sort',
  group: 'Sorting',
  kind: 'array',
  lesson: 'dsa-sort-selection',
  summary: 'Finds the smallest remaining value and swaps it to the front. At most n - 1 swaps.',
  inputs: DSA_SORT_INPUT('29 10 14 37 13 5'),
  code: [
    'for i = 0 to n - 2:',
    '  min = i',
    '  for j = i + 1 to n - 1:',
    '    if a[j] < a[min]: min = j',
    '  if min != i: swap a[i], a[min]'
  ],
  run({ values }) {
    const s = new DsaSortRun(values, ['swaps']);
    const a = s.items;
    const n = a.length;
    dsaStart(s, 'Selection sort scans the unsorted part for its smallest value and swaps it into the next front position.');
    for (let i = 0; i < n - 1; i += 1) {
      let min = i;
      const done = dsaMarkAll(dsaRange(0, i - 1), 'done');
      s.step(`Round ${i + 1}: assume a[${i}] = ${a[i].v} is the smallest of indexes ${i} to ${n - 1}.`, 2, { marks: Object.assign({}, done, { [i]: 'active' }), pointers: { i, min } });
      for (let j = i + 1; j < n; j += 1) {
        s.comparisons += 1;
        const smaller = a[j].v < a[min].v;
        s.step(`Compare a[${j}] = ${a[j].v} with the smallest so far, a[${min}] = ${a[min].v}. ${smaller ? `${a[j].v} is smaller, so min becomes ${j}.` : 'Not smaller, so min stays.'}`, 4, { marks: Object.assign({}, done, { [min]: 'active', [j]: 'compare' }), pointers: { i, j, min } });
        if (smaller) min = j;
      }
      if (min !== i) {
        s.swap(i, min);
        s.step(`Swap a[${i}] with the smallest, so ${a[i].v} lands in its final place. The old a[${i}] jumps to index ${min}, possibly past equal values.`, 5, { marks: Object.assign({}, done, { [i]: 'swap', [min]: 'swap' }), pointers: { i, min } });
      } else {
        s.step(`a[${i}] = ${a[i].v} was already the smallest, so no swap is needed.`, 5, { marks: Object.assign({}, done, { [i]: 'done' }), pointers: { i, min } });
      }
    }
    s.step(n ? 'All positions are filled. The array is sorted.' : 'Nothing to do. An empty array is sorted.', null, { marks: dsaMarkAll(dsaRange(0, n - 1), 'done') });
    return s.finish();
  }
});

dsaRegisterAlgo({
  id: 'sort-insertion',
  title: 'Insertion sort',
  group: 'Sorting',
  kind: 'array',
  lesson: 'dsa-sort-insertion',
  summary: 'Grows a sorted prefix by sliding each new value left into place.',
  inputs: DSA_SORT_INPUT('12 11 13 5 6'),
  code: [
    'for i = 1 to n - 1:',
    '  key = a[i]; j = i - 1',
    '  while j >= 0 and a[j] > key:',
    '    a[j + 1] = a[j]; j = j - 1',
    '  a[j + 1] = key'
  ],
  run({ values }) {
    const s = new DsaSortRun(values, ['moves']);
    const a = s.items;
    const n = a.length;
    dsaStart(s, 'Insertion sort keeps the left part sorted. Each new value is taken out and slid left past every bigger value.');
    for (let i = 1; i < n; i += 1) {
      const key = a[i];
      let j = i - 1;
      const prefix = dsaMarkAll(dsaRange(0, i - 1), 'done');
      s.step(`Take key = a[${i}] = ${key.v}. Indexes 0 to ${i - 1} are sorted; find where the key belongs.`, 2, { marks: Object.assign({}, prefix, { [i]: 'active' }), pointers: { i }, aux: [{ label: 'key', cells: [key.v] }] });
      while (j >= 0) {
        s.comparisons += 1;
        const bigger = a[j].v > key.v;
        s.step(`Compare a[${j}] = ${a[j].v} with the key ${key.v}. ${bigger ? `${a[j].v} is bigger, so shift it one place right.` : 'It is not bigger, so the key belongs right after it.'}`, 3, { marks: Object.assign({}, prefix, { [j]: 'compare', [j + 1]: 'active' }), pointers: { i, j }, aux: [{ label: 'key', cells: [key.v] }] });
        if (!bigger) break;
        a[j + 1] = a[j];
        s.moves += 1;
        s.step(`Shifted ${a[j + 1].v} to index ${j + 1}. The hole is now at index ${j}.`, 4, { marks: Object.assign({}, prefix, { [j]: 'swap', [j + 1]: 'swap' }), pointers: { i, j }, aux: [{ label: 'key', cells: [key.v] }] });
        j -= 1;
      }
      a[j + 1] = key;
      s.step(`Drop the key ${key.v} into index ${j + 1}. Indexes 0 to ${i} are now sorted.`, 5, { marks: dsaMarkAll(dsaRange(0, i), 'done', { [j + 1]: 'found' }), pointers: { i } });
    }
    s.step(n ? 'Every value has been inserted. The array is sorted.' : 'Nothing to do. An empty array is sorted.', null, { marks: dsaMarkAll(dsaRange(0, n - 1), 'done') });
    return s.finish();
  }
});

dsaRegisterAlgo({
  id: 'sort-merge',
  title: 'Merge sort',
  group: 'Sorting',
  kind: 'array',
  lesson: 'dsa-sort-merge',
  summary: 'Splits in half, sorts each half recursively, then merges them using auxiliary arrays.',
  inputs: DSA_SORT_INPUT('38 27 43 3 9 82 10'),
  code: [
    'merge_sort(lo, hi):',
    '  if lo >= hi: return',
    '  mid = (lo + hi) / 2',
    '  merge_sort(lo, mid); merge_sort(mid + 1, hi)',
    '  copy a[lo..mid] to left, a[mid+1..hi] to right',
    '  while both have values: take the smaller (left on ties)',
    '  copy whatever remains'
  ],
  run({ values }) {
    const s = new DsaSortRun(values, ['moves']);
    const a = s.items;
    const n = a.length;
    const stack = [];
    const panel = () => [{ title: 'Call stack', items: stack.slice().reverse() }];
    const outside = (lo, hi) => { const m = {}; for (let i = 0; i < n; i += 1) if (i < lo || i > hi) m[i] = 'dim'; return m; };
    dsaStart(s, 'Merge sort splits the array until each piece has one value, then merges neighbouring pieces back together in order.');
    const merge = (lo, mid, hi) => {
      const left = a.slice(lo, mid + 1);
      const right = a.slice(mid + 1, hi + 1);
      const out = [];
      const aux = () => [{ label: 'left copy', cells: left.map((x) => x.v) }, { label: 'right copy', cells: right.map((x) => x.v) }, { label: 'merged so far', cells: out.map((x) => x.v) }];
      s.step(`Merge indexes ${lo}..${mid} and ${mid + 1}..${hi}. Copy each half into its own auxiliary array, then write the smaller front value back each time.`, 5, { marks: outside(lo, hi), aux: aux(), panels: panel() });
      let i = 0;
      let j = 0;
      let k = lo;
      while (i < left.length && j < right.length) {
        s.comparisons += 1;
        const takeLeft = left[i].v <= right[j].v;
        const pick = takeLeft ? left[i] : right[j];
        s.step(`Compare ${left[i].v} (left) with ${right[j].v} (right). ${takeLeft ? (left[i].v === right[j].v ? 'Equal, so take the left one first, which keeps equal values in their original order.' : 'Take the left one.') : 'Take the right one.'}`, 6, { marks: Object.assign(outside(lo, hi), { [k]: 'active' }), aux: aux(), panels: panel(), pointers: { k } });
        a[k] = pick;
        out.push(pick);
        s.moves += 1;
        if (takeLeft) i += 1; else j += 1;
        k += 1;
      }
      const rest = i < left.length ? left.slice(i) : right.slice(j);
      if (rest.length) {
        rest.forEach((item) => { a[k] = item; out.push(item); s.moves += 1; k += 1; });
        s.step(`One half is used up. Copy the remaining ${rest.length} value${rest.length === 1 ? '' : 's'} (${rest.map((x) => x.v).join(', ')}) as they are; they are already in order.`, 7, { marks: outside(lo, hi), aux: aux(), panels: panel() });
      }
      s.step(`Indexes ${lo}..${hi} are now sorted: ${a.slice(lo, hi + 1).map((x) => x.v).join(' ')}.`, 7, { marks: Object.assign(outside(lo, hi), dsaMarkAll(dsaRange(lo, hi), 'done')), aux: aux(), panels: panel() });
    };
    const sort = (lo, hi) => {
      stack.push(`merge_sort(${lo}, ${hi})`);
      if (lo >= hi) {
        s.step(`merge_sort(${lo}, ${hi}) holds ${lo === hi ? `the single value ${a[lo].v}` : 'nothing'}, which is already sorted. Return.`, 2, { marks: lo === hi ? Object.assign(outside(lo, hi), { [lo]: 'done' }) : {}, panels: panel() });
      } else {
        const mid = Math.floor((lo + hi) / 2);
        s.step(`Split indexes ${lo}..${hi} at mid = ${mid}: left ${lo}..${mid}, right ${mid + 1}..${hi}.`, 3, { marks: outside(lo, hi), panels: panel(), pointers: { lo, mid, hi } });
        sort(lo, mid);
        sort(mid + 1, hi);
        merge(lo, mid, hi);
      }
      stack.pop();
    };
    sort(0, n - 1);
    s.step(n ? 'The outermost merge is finished. The array is sorted.' : 'Nothing to do.', null, { marks: dsaMarkAll(dsaRange(0, n - 1), 'done') });
    return s.finish();
  }
});

dsaRegisterAlgo({
  id: 'sort-quick',
  title: 'Quick sort (Lomuto, last element pivot)',
  group: 'Sorting',
  kind: 'array',
  lesson: 'dsa-sort-quick',
  summary: 'Partitions around the last element, puts the pivot in its final place, then sorts both sides.',
  inputs: DSA_SORT_INPUT('10 80 30 90 40 50 70'),
  code: [
    'quick_sort(lo, hi):',
    '  if lo >= hi: return',
    '  pivot = a[hi]; i = lo',
    '  for j = lo to hi - 1:',
    '    if a[j] < pivot: swap a[i], a[j]; i = i + 1',
    '  swap a[i], a[hi]          (pivot is now final)',
    '  quick_sort(lo, i - 1); quick_sort(i + 1, hi)'
  ],
  run({ values }) {
    const s = new DsaSortRun(values, ['swaps']);
    const a = s.items;
    const n = a.length;
    const stack = [];
    const finals = new Set();
    const panel = () => [{ title: 'Call stack', items: stack.slice().reverse() }];
    const shade = (lo, hi, extra = {}) => {
      const m = {};
      for (let i = 0; i < n; i += 1) m[i] = finals.has(i) ? 'done' : (i < lo || i > hi ? 'dim' : undefined);
      Object.keys(m).forEach((k) => { if (m[k] === undefined) delete m[k]; });
      return Object.assign(m, extra);
    };
    dsaStart(s, 'Quick sort picks the last element of a range as the pivot, moves smaller values left of it and the rest right, then repeats on both sides.');
    const sort = (lo, hi) => {
      stack.push(`quick_sort(${lo}, ${hi})`);
      if (lo >= hi) {
        if (lo === hi) finals.add(lo);
        s.step(`quick_sort(${lo}, ${hi}) has ${lo === hi ? 'one value' : 'no values'}, which needs no work. Return.`, 2, { marks: shade(lo, hi), panels: panel() });
        stack.pop();
        return;
      }
      const pivot = a[hi];
      let i = lo;
      s.step(`Range ${lo}..${hi}: the pivot is the last value, a[${hi}] = ${pivot.v}. i = ${lo} marks where the next smaller value will go.`, 3, { marks: shade(lo, hi, { [hi]: 'active' }), pointers: { i, pivot: hi }, panels: panel() });
      for (let j = lo; j < hi; j += 1) {
        s.comparisons += 1;
        const smaller = a[j].v < pivot.v;
        s.step(`Compare a[${j}] = ${a[j].v} with the pivot ${pivot.v}. ${smaller ? `Smaller, so it belongs in the left part${i === j ? ' (it is already at i)' : `: swap it with a[${i}]`}.` : 'Not smaller, so it stays in the right part.'}`, 5, { marks: shade(lo, hi, { [hi]: 'active', [j]: 'compare' }), pointers: { i, j, pivot: hi }, panels: panel() });
        if (smaller) {
          if (i !== j) {
            s.swap(i, j);
            s.step(`Swapped a[${i}] and a[${j}]. Everything before i = ${i + 1} is smaller than the pivot.`, 5, { marks: shade(lo, hi, { [hi]: 'active', [i]: 'swap', [j]: 'swap' }), pointers: { i: i + 1, j, pivot: hi }, panels: panel() });
          }
          i += 1;
        }
      }
      if (i !== hi) s.swap(i, hi);
      finals.add(i);
      s.step(`Put the pivot ${pivot.v} at index ${i}${i === hi ? ' (it was already there)' : ' by swapping it with a[' + i + ']'}. Everything left of it is smaller, everything right is not, and it will never move again.`, 6, { marks: shade(lo, hi, { [i]: 'found' }), pointers: { pivot: i }, panels: panel() });
      sort(lo, i - 1);
      sort(i + 1, hi);
      stack.pop();
    };
    sort(0, n - 1);
    s.step(n ? 'Every value has been a pivot or a one-value range. The array is sorted.' : 'Nothing to do.', null, { marks: dsaMarkAll(dsaRange(0, n - 1), 'done') });
    return s.finish();
  }
});

dsaRegisterAlgo({
  id: 'sort-heap',
  title: 'Heap sort',
  group: 'Sorting',
  kind: 'array',
  lesson: 'dsa-sort-heap',
  summary: 'Builds a max-heap in place, then repeatedly swaps the maximum to the end.',
  inputs: DSA_SORT_INPUT('12 11 13 5 6 7'),
  code: [
    'for start = n / 2 - 1 down to 0: sift_down(start, n - 1)',
    'for end = n - 1 down to 1:',
    '  swap a[0], a[end]',
    '  sift_down(0, end - 1)',
    'sift_down(root, end):',
    '  child = larger of root\'s children (inside end)',
    '  if a[root] < a[child]: swap; root = child; repeat'
  ],
  run({ values }) {
    const s = new DsaSortRun(values, ['swaps']);
    const a = s.items;
    const n = a.length;
    const sortedFrom = (end) => dsaMarkAll(dsaRange(end + 1, n - 1), 'done');
    dsaStart(s, 'Heap sort treats the array as a binary tree: the children of index i are 2i+1 and 2i+2. First it rearranges the array into a max-heap, where every parent is at least as big as its children.');
    const siftDown = (start, end, phase) => {
      let root = start;
      while (2 * root + 1 <= end) {
        let child = 2 * root + 1;
        const base = sortedFrom(end);
        if (child + 1 <= end) {
          s.comparisons += 1;
          const right = a[child].v < a[child + 1].v;
          s.step(`${phase}: root a[${root}] = ${a[root].v}. Compare its children a[${child}] = ${a[child].v} and a[${child + 1}] = ${a[child + 1].v}. The larger is ${right ? a[child + 1].v : a[child].v}.`, 6, { marks: Object.assign({}, base, { [root]: 'active', [child]: 'compare', [child + 1]: 'compare' }), pointers: { root }, vars: { heapEnd: end } });
          if (right) child += 1;
        }
        s.comparisons += 1;
        const bigger = a[root].v < a[child].v;
        s.step(`Compare root ${a[root].v} with its larger child ${a[child].v}. ${bigger ? 'The child is bigger, so swap them and keep sifting down.' : 'The root is at least as big, so this subtree is a heap.'}`, 7, { marks: Object.assign({}, base, { [root]: 'active', [child]: 'compare' }), pointers: { root, child }, vars: { heapEnd: end } });
        if (!bigger) return;
        s.swap(root, child);
        s.step(`Swapped. ${a[child].v} moves down to index ${child}.`, 7, { marks: Object.assign({}, base, { [root]: 'swap', [child]: 'swap' }), pointers: { root: child }, vars: { heapEnd: end } });
        root = child;
      }
    };
    for (let start = Math.floor(n / 2) - 1; start >= 0; start -= 1) siftDown(start, n - 1, 'Build heap');
    if (n > 1) s.step(`The array is now a max-heap, so a[0] = ${a[0].v} is the largest value.`, 1, { marks: { 0: 'found' }, vars: { heapEnd: n - 1 } });
    for (let end = n - 1; end >= 1; end -= 1) {
      s.swap(0, end);
      s.step(`Swap the maximum a[0] with a[${end}]. ${a[end].v} is now in its final place, and the heap shrinks to indexes 0..${end - 1}.`, 3, { marks: Object.assign(sortedFrom(end - 1), { 0: 'swap', [end]: 'done' }), vars: { heapEnd: end - 1 } });
      siftDown(0, end - 1, 'Repair heap');
    }
    s.step(n ? 'The heap has shrunk to nothing. The array is sorted.' : 'Nothing to do.', null, { marks: dsaMarkAll(dsaRange(0, n - 1), 'done') });
    return s.finish();
  }
});

dsaRegisterAlgo({
  id: 'sort-shell',
  title: 'Shell sort',
  group: 'Sorting',
  kind: 'array',
  lesson: 'dsa-sort-shell',
  summary: 'Insertion sort on elements gap apart, with the gap shrinking to 1.',
  inputs: DSA_SORT_INPUT('23 12 1 8 34 54 2 3'),
  code: [
    'gap = n / 2',
    'while gap >= 1:',
    '  for i = gap to n - 1:',
    '    key = a[i]; j = i',
    '    while j >= gap and a[j - gap] > key: a[j] = a[j - gap]; j = j - gap',
    '    a[j] = key',
    '  gap = gap / 2'
  ],
  run({ values }) {
    const s = new DsaSortRun(values, ['moves']);
    const a = s.items;
    const n = a.length;
    dsaStart(s, 'Shell sort is insertion sort that first compares values far apart. Big gaps move values a long way cheaply; the last pass, with gap 1, is a normal insertion sort on an almost sorted array.');
    for (let gap = Math.floor(n / 2); gap >= 1; gap = Math.floor(gap / 2)) {
      s.step(`Gap = ${gap}. Insertion-sort each chain of values ${gap} apart.`, 2, { vars: { gap } });
      for (let i = gap; i < n; i += 1) {
        const key = a[i];
        let j = i;
        while (j >= gap) {
          s.comparisons += 1;
          const bigger = a[j - gap].v > key.v;
          s.step(`Key ${key.v} (index ${i}): compare a[${j - gap}] = ${a[j - gap].v} with it. ${bigger ? 'Bigger, so shift it right by the gap.' : 'Not bigger, so the key stays.'}`, 5, { marks: { [j - gap]: 'compare', [j]: 'active' }, pointers: { i, j }, aux: [{ label: 'key', cells: [key.v] }], vars: { gap } });
          if (!bigger) break;
          a[j] = a[j - gap];
          s.moves += 1;
          j -= gap;
        }
        a[j] = key;
        s.step(`Place the key ${key.v} at index ${j}.`, 6, { marks: { [j]: 'found' }, pointers: { i }, vars: { gap } });
      }
    }
    s.step(n ? 'The gap 1 pass is done. The array is sorted.' : 'Nothing to do.', null, { marks: dsaMarkAll(dsaRange(0, n - 1), 'done'), vars: { gap: 1 } });
    return s.finish();
  }
});

// Both counting-like sorts first scan for min and max; that costs 2(n - 1) comparisons.
function dsaScanRange(s) {
  const a = s.items;
  let min = a[0].v;
  let max = a[0].v;
  for (let i = 1; i < a.length; i += 1) {
    s.comparisons += 2;
    if (a[i].v < min) min = a[i].v;
    if (a[i].v > max) max = a[i].v;
  }
  return { min, max };
}

dsaRegisterAlgo({
  id: 'sort-counting',
  title: 'Counting sort',
  group: 'Sorting',
  kind: 'array',
  lesson: 'dsa-sort-counting',
  summary: 'Counts how often each value occurs, then places values by position. Handles negatives by shifting by the minimum.',
  inputs: DSA_SORT_INPUT('4 2 2 8 3 3 1'),
  code: [
    'min = smallest value; max = largest value',
    'count[v - min] += 1 for every v',
    'prefix sums: count[k] = number of values <= k',
    'for i = n - 1 down to 0:',
    '  count[a[i] - min] -= 1; out[count[a[i] - min]] = a[i]',
    'copy out back into a'
  ],
  run({ values }) {
    const s = new DsaSortRun(values, ['moves']);
    const a = s.items;
    const n = a.length;
    if (n === 0) { s.step('The array is empty, so there is no minimum or maximum. Nothing to do.', null); return s.finish(); }
    const { min, max } = dsaScanRange(s);
    const range = max - min + 1;
    if (range > 40) throw new Error(`The values span ${range} distinct slots. Counting sort needs a count array that big, so this lab limits the spread (max - min + 1) to 40.`);
    const count = new Array(range).fill(0);
    const label = `count, slot k holds value ${min} + k`;
    s.step(`Scan for the smallest (${min}) and largest (${max}) value. The count array needs ${range} slots, one for each value from ${min} to ${max}${min < 0 ? '. Negative values are fine because slot k stands for value min + k' : ''}.`, 1, { aux: [{ label, cells: count.slice() }] });
    a.forEach((item, i) => {
      count[item.v - min] += 1;
      s.step(`Count ${item.v}: slot ${item.v - min} becomes ${count[item.v - min]}.`, 2, { marks: { [i]: 'compare' }, aux: [{ label, cells: count.slice() }] });
    });
    for (let k = 1; k < range; k += 1) count[k] += count[k - 1];
    s.step(`Prefix sums turn each count into "how many values are <= this one", which is also one past the last output index for that value: ${count.join(', ')}.`, 3, { aux: [{ label: `prefix sums, slot k holds value ${min} + k`, cells: count.slice() }] });
    const out = new Array(n).fill('');
    const outItems = new Array(n).fill(null);
    for (let i = n - 1; i >= 0; i -= 1) {
      const slot = a[i].v - min;
      count[slot] -= 1;
      outItems[count[slot]] = a[i];
      out[count[slot]] = a[i].v;
      s.moves += 1;
      s.step(`Take a[${i}] = ${a[i].v} (scanning right to left keeps equal values in their original order). Its slot drops to ${count[slot]}, so it goes to output index ${count[slot]}.`, 5, { marks: { [i]: 'active' }, aux: [{ label: `prefix sums, slot k holds value ${min} + k`, cells: count.slice() }, { label: 'output', cells: out.slice() }] });
    }
    outItems.forEach((item, i) => { a[i] = item; });
    s.step('Copy the output array back. The array is sorted.', 6, { marks: dsaMarkAll(dsaRange(0, n - 1), 'done') });
    return s.finish();
  }
});

dsaRegisterAlgo({
  id: 'sort-radix',
  title: 'Radix sort (LSD, base 10)',
  group: 'Sorting',
  kind: 'array',
  lesson: 'dsa-sort-radix',
  summary: 'Sorts by the ones digit, then tens, then hundreds, each time with a stable pass.',
  inputs: DSA_SORT_INPUT('170 45 75 90 802 24 2 66'),
  code: [
    'offset = -min if min < 0, else 0 (keys = value + offset)',
    'for each digit place (1, 10, 100, ...) while max key / place > 0:',
    '  stable counting sort of the keys by that digit',
    'values come back in order'
  ],
  run({ values }) {
    const s = new DsaSortRun(values, ['moves']);
    const a = s.items;
    const n = a.length;
    if (n === 0) { s.step('The array is empty. Nothing to do.', null); return s.finish(); }
    const { min, max } = dsaScanRange(s);
    const offset = min < 0 ? -min : 0;
    const maxKey = max + offset;
    s.step(min < 0 ? `The smallest value is ${min}, so every key is value + ${offset} to make them all non-negative. Digits are read from the key; the displayed array still shows the real values.` : 'All values are non-negative, so each value is its own key.', 1);
    for (let place = 1; Math.floor(maxKey / place) > 0; place *= 10) {
      const digitOf = (item) => Math.floor((item.v + offset) / place) % 10;
      const buckets = Array.from({ length: 10 }, () => []);
      a.forEach((item, i) => {
        buckets[digitOf(item)].push(item);
        s.moves += 1;
        s.step(`Digit at place ${place} of ${item.v}${offset ? ` (key ${item.v + offset})` : ''} is ${digitOf(item)}. Append it to bucket ${digitOf(item)}.`, 3, { marks: { [i]: 'active' }, aux: buckets.map((b, d) => ({ label: `digit ${d}`, cells: b.map((x) => x.v) })), vars: { place } });
      });
      let k = 0;
      buckets.forEach((b) => b.forEach((item) => { a[k] = item; k += 1; }));
      s.step(`Read the buckets in order 0 to 9, keeping each bucket's order. That is a stable sort by the digit at place ${place}.`, 3, { aux: buckets.map((b, d) => ({ label: `digit ${d}`, cells: b.map((x) => x.v) })), vars: { place } });
    }
    s.step('No higher digit places remain. The array is sorted.', 4, { marks: dsaMarkAll(dsaRange(0, n - 1), 'done') });
    return s.finish();
  }
});

dsaRegisterAlgo({
  id: 'sort-bucket',
  title: 'Bucket sort',
  group: 'Sorting',
  kind: 'array',
  lesson: 'dsa-sort-bucket',
  summary: 'Spreads values into n ranges, insertion-sorts each range, then concatenates them.',
  inputs: DSA_SORT_INPUT('29 25 3 49 9 37 21 43'),
  code: [
    'min, max = smallest and largest value; range = max - min + 1',
    'make n buckets',
    'put each v in bucket (v - min) * n / range',
    'insertion sort every bucket',
    'concatenate buckets 0, 1, 2, ...'
  ],
  run({ values }) {
    const s = new DsaSortRun(values, ['moves']);
    const a = s.items;
    const n = a.length;
    if (n === 0) { s.step('The array is empty. Nothing to do.', null); return s.finish(); }
    const { min, max } = dsaScanRange(s);
    const range = max - min + 1;
    const buckets = Array.from({ length: n }, () => []);
    const aux = () => buckets.map((b, d) => ({ label: `bucket ${d}`, cells: b.map((x) => x.v) }));
    s.step(`Smallest ${min}, largest ${max}, so the values span ${range} numbers. Make ${n} buckets; value v goes to bucket floor((v - ${min}) * ${n} / ${range}).`, 2, { aux: aux() });
    a.forEach((item, i) => {
      const b = Math.floor(((item.v - min) * n) / range);
      buckets[b].push(item);
      s.moves += 1;
      s.step(`${item.v} -> bucket floor((${item.v} - ${min}) * ${n} / ${range}) = ${b}.`, 3, { marks: { [i]: 'active' }, aux: aux() });
    });
    buckets.forEach((b, d) => {
      if (b.length < 2) return;
      let comparisons = 0;
      for (let i = 1; i < b.length; i += 1) {
        const key = b[i];
        let j = i - 1;
        while (j >= 0) {
          comparisons += 1;
          if (!(b[j].v > key.v)) break;
          b[j + 1] = b[j];
          s.moves += 1;
          j -= 1;
        }
        b[j + 1] = key;
      }
      s.comparisons += comparisons;
      s.step(`Insertion-sort bucket ${d}: it is now ${b.map((x) => x.v).join(' ')} (${comparisons} comparison${comparisons === 1 ? '' : 's'}). Buckets are small, so this is cheap.`, 4, { aux: aux() });
    });
    let k = 0;
    buckets.forEach((b) => b.forEach((item) => { a[k] = item; k += 1; }));
    s.step('Concatenate the buckets from first to last. Every value in an earlier bucket is smaller than every value in a later one, so the array is sorted.', 5, { marks: dsaMarkAll(dsaRange(0, n - 1), 'done'), aux: aux() });
    return s.finish();
  }
});
