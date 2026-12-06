// Arrays and matrices: a real fixed-capacity array (a JS array of `capacity` slots,
// empty slots are null) plus a logical length n, exactly like a C array and a counter.
// Every shift, swap and comparison below really happens on that array.

class DsaFixedArray {
  constructor(values, capacity = values.length) {
    if (values.length > capacity) throw new DsaInputError('capacity', `Capacity ${capacity} is smaller than the ${values.length} starting values. Raise the capacity.`);
    this.capacity = capacity;
    this.data = new Array(capacity).fill(null);
    values.forEach((value, index) => { this.data[index] = value; });
    this.n = values.length;
  }

  text() { return this.n ? this.data.slice(0, this.n).join(' ') : '(empty)'; }

  view(marks = {}, pointers = {}, aux = []) { return { cells: this.data.slice(), marks, pointers, aux }; }
}

const DSA_ARR_INPUTS = {
  values: { key: 'values', label: 'Array', type: 'ints', default: '10 20 30 40', max: 10 },
  capacity: { key: 'capacity', label: 'Capacity (slots)', type: 'int', default: 6, minValue: 1, maxValue: 12 },
  pos: { key: 'pos', label: 'Position (index)', type: 'int', default: 2, minValue: -9, maxValue: 20 },
  value: { key: 'value', label: 'Value', type: 'int', default: 99, minValue: -999, maxValue: 999 }
};

function dsaArrStart(trace, a, what) {
  trace.step(`Start: ${what}. The array holds ${a.n} of ${a.capacity} slots${a.n ? `: ${a.text()}` : ' and is empty'}.`, a.view(), { vars: { n: a.n, capacity: a.capacity } });
}

dsaRegisterAlgo({
  id: 'arr-traverse',
  title: 'Traverse an array',
  group: 'Arrays',
  kind: 'array',
  lesson: 'dsa-arr-basics',
  summary: 'Visits every element once, in index order, adding them up.',
  inputs: [DSA_ARR_INPUTS.values],
  code: ['sum = 0', 'for i from 0 to n - 1:', '  visit a[i]', '  sum = sum + a[i]', 'report sum and count'],
  run({ values }) {
    const trace = new DsaTrace('array');
    const a = new DsaFixedArray(values);
    dsaArrStart(trace, a, 'traverse');
    if (!a.n) trace.step('The array is empty, so the loop body never runs and the sum stays 0.', a.view(), { line: 2, vars: { n: 0, sum: 0 } });
    let sum = 0;
    for (let i = 0; i < a.n; i += 1) {
      const marks = {};
      for (let j = 0; j < i; j += 1) marks[j] = 'done';
      marks[i] = 'active';
      sum += a.data[i];
      trace.step(`Visit a[${i}] = ${a.data[i]}. Its address is the base address plus ${i} x 4 bytes, so it is reached in one step. The running sum is ${sum}.`, a.view(marks, { i }), { line: 3, vars: { i, sum, offsetBytes: i * 4 } });
    }
    trace.step(`Done: ${a.n} elements visited, one visit each, sum ${sum}.`, a.view(Object.fromEntries(a.data.slice(0, a.n).map((_, i) => [i, 'done']))), { line: 5, vars: { sum, count: a.n } });
    return trace.finish(`sum=${sum} count=${a.n}`);
  }
});

dsaRegisterAlgo({
  id: 'arr-insert',
  title: 'Insert into an array',
  group: 'Arrays',
  kind: 'array',
  lesson: 'dsa-arr-insert-delete',
  summary: 'Shifts the tail right one slot at a time, then writes the new value into the gap.',
  inputs: [DSA_ARR_INPUTS.values, DSA_ARR_INPUTS.capacity, { ...DSA_ARR_INPUTS.pos, default: 1 }, { ...DSA_ARR_INPUTS.value, default: 99 }],
  code: [
    'if n == capacity: report overflow, stop',
    'if pos < 0 or pos > n: report invalid position, stop',
    'for i from n - 1 down to pos:',
    '  a[i + 1] = a[i]',
    'a[pos] = value',
    'n = n + 1'
  ],
  run({ values, capacity, pos, value }) {
    const trace = new DsaTrace('array');
    const a = new DsaFixedArray(values, capacity);
    dsaArrStart(trace, a, `insert ${value} at position ${pos}`);
    if (a.n === a.capacity) {
      trace.step(`Overflow: all ${a.capacity} slots are in use, so there is nowhere to put ${value}. The array is unchanged.`, a.view(Object.fromEntries(a.data.map((_, i) => [i, 'error']))), { line: 1, vars: { n: a.n, capacity: a.capacity } });
      return trace.finish(`${a.text()} (overflow)`);
    }
    if (pos < 0 || pos > a.n) {
      trace.step(`Invalid position ${pos}. Valid positions are 0 to ${a.n} (${a.n} means append). The array is unchanged.`, a.view(), { line: 2, vars: { pos, n: a.n } });
      return trace.finish(`${a.text()} (invalid position)`);
    }
    let moves = 0;
    for (let i = a.n - 1; i >= pos; i -= 1) {
      a.data[i + 1] = a.data[i];
      moves += 1;
      trace.step(`Copy a[${i}] = ${a.data[i]} one slot right into a[${i + 1}]. Going from the end keeps this from overwriting a value that has not moved yet.`, a.view({ [i]: 'compare', [i + 1]: 'swap' }, { i }), { line: 4, vars: { i, moves } });
    }
    a.data[pos] = value;
    a.n += 1;
    trace.step(`Write ${value} into a[${pos}] and raise n to ${a.n}. ${moves} element${moves === 1 ? ' was' : 's were'} shifted.`, a.view({ [pos]: 'found' }, { pos }), { line: 5, vars: { n: a.n, moves } });
    return trace.finish(a.text());
  }
});

dsaRegisterAlgo({
  id: 'arr-delete',
  title: 'Delete from an array',
  group: 'Arrays',
  kind: 'array',
  lesson: 'dsa-arr-insert-delete',
  summary: 'Shifts the tail left over the deleted element, then shrinks the logical length.',
  inputs: [DSA_ARR_INPUTS.values, { ...DSA_ARR_INPUTS.pos, default: 1 }],
  code: [
    'if n == 0: report underflow, stop',
    'if pos < 0 or pos >= n: report invalid position, stop',
    'for i from pos to n - 2:',
    '  a[i] = a[i + 1]',
    'n = n - 1'
  ],
  run({ values, pos }) {
    const trace = new DsaTrace('array');
    const a = new DsaFixedArray(values, Math.max(values.length, 1));
    dsaArrStart(trace, a, `delete the element at position ${pos}`);
    if (a.n === 0) {
      trace.step('Underflow: the array is empty, so there is nothing to delete.', a.view({ 0: 'error' }), { line: 1, vars: { n: 0 } });
      return trace.finish(`${a.text()} (underflow)`);
    }
    if (pos < 0 || pos >= a.n) {
      trace.step(`Invalid position ${pos}. Valid positions are 0 to ${a.n - 1}. The array is unchanged.`, a.view(), { line: 2, vars: { pos, n: a.n } });
      return trace.finish(`${a.text()} (invalid position)`);
    }
    const removed = a.data[pos];
    trace.step(`Delete a[${pos}] = ${removed}. Nothing is erased yet: the elements after it will be copied over it.`, a.view({ [pos]: 'error' }, { pos }), { line: 3, vars: { pos, n: a.n } });
    let moves = 0;
    for (let i = pos; i <= a.n - 2; i += 1) {
      a.data[i] = a.data[i + 1];
      moves += 1;
      trace.step(`Copy a[${i + 1}] = ${a.data[i]} one slot left into a[${i}]. Going from the front is the safe direction here.`, a.view({ [i]: 'swap', [i + 1]: 'compare' }, { i }), { line: 4, vars: { i, moves } });
    }
    a.data[a.n - 1] = null;
    a.n -= 1;
    trace.step(`Lower n to ${a.n}. The last slot still held a stale copy in C; here it is cleared so you can see it is no longer part of the array. ${moves} element${moves === 1 ? ' was' : 's were'} shifted and ${removed} is gone.`, a.view({}, {}), { line: 5, vars: { n: a.n, moves } });
    return trace.finish(a.text());
  }
});

dsaRegisterAlgo({
  id: 'arr-search',
  title: 'Linear search in an array',
  group: 'Arrays',
  kind: 'array',
  lesson: 'dsa-arr-search',
  summary: 'Compares each element with the target from index 0 until one matches or the array ends.',
  inputs: [{ ...DSA_ARR_INPUTS.values, default: '7 3 9 3 5' }, { key: 'target', label: 'Value to find', type: 'int', default: 3, minValue: -999, maxValue: 999 }],
  code: ['for i from 0 to n - 1:', '  if a[i] == target: return i', 'return not found'],
  run({ values, target }) {
    const trace = new DsaTrace('array');
    const a = new DsaFixedArray(values);
    dsaArrStart(trace, a, `search for ${target}`);
    let comparisons = 0;
    for (let i = 0; i < a.n; i += 1) {
      comparisons += 1;
      if (a.data[i] === target) {
        trace.step(`Compare a[${i}] = ${a.data[i]} with ${target}: equal. Stop at the first match, index ${i}, after ${comparisons} comparison${comparisons === 1 ? '' : 's'}. Later duplicates are never looked at.`, a.view({ [i]: 'found' }, { i }), { line: 2, vars: { i, comparisons } });
        return trace.finish(`found at index ${i}`);
      }
      trace.step(`Compare a[${i}] = ${a.data[i]} with ${target}: not equal. Move on.`, a.view({ [i]: 'compare' }, { i }), { line: 2, vars: { i, comparisons } });
    }
    trace.step(a.n ? `All ${a.n} elements were compared and none equals ${target}, so the search ends at the bound n.` : 'The array is empty, so there is nothing to compare.', a.view(), { line: 3, vars: { comparisons } });
    return trace.finish('not found');
  }
});

dsaRegisterAlgo({
  id: 'arr-update',
  title: 'Update an array element',
  group: 'Arrays',
  kind: 'array',
  lesson: 'dsa-arr-basics',
  summary: 'Overwrites one element through its index: a single write, no shifting.',
  inputs: [DSA_ARR_INPUTS.values, { ...DSA_ARR_INPUTS.pos, default: 1 }, { ...DSA_ARR_INPUTS.value, default: 77 }],
  code: ['if pos < 0 or pos >= n: report invalid position, stop', 'old = a[pos]', 'a[pos] = value'],
  run({ values, pos, value }) {
    const trace = new DsaTrace('array');
    const a = new DsaFixedArray(values);
    dsaArrStart(trace, a, `set position ${pos} to ${value}`);
    if (pos < 0 || pos >= a.n) {
      trace.step(`Invalid position ${pos}${a.n ? `. Valid positions are 0 to ${a.n - 1}` : ': the array is empty'}. In C this write would corrupt memory, so the check comes first.`, a.view(), { line: 1, vars: { pos, n: a.n } });
      return trace.finish(`${a.text()} (invalid position)`);
    }
    const old = a.data[pos];
    trace.step(`Read the old value a[${pos}] = ${old}.`, a.view({ [pos]: 'compare' }, { pos }), { line: 2, vars: { pos, old } });
    a.data[pos] = value;
    trace.step(`Write ${value} into a[${pos}]. One write; no other element moved.`, a.view({ [pos]: 'found' }, { pos }), { line: 3, vars: { pos, old, value } });
    return trace.finish(a.text());
  }
});

// Shared by arr-reverse and arr-rotate: swaps inward from both ends of data[lo..hi].
function dsaArrReverseRange(trace, a, lo, hi, line, label) {
  let swaps = 0;
  for (let i = lo, j = hi; i < j; i += 1, j -= 1) {
    const before = `a[${i}] = ${a.data[i]} and a[${j}] = ${a.data[j]}`;
    [a.data[i], a.data[j]] = [a.data[j], a.data[i]];
    swaps += 1;
    trace.step(`${label}Swap ${before}. The two ends move toward each other.`, a.view({ [i]: 'swap', [j]: 'swap' }, { left: i, right: j }), { line, vars: { left: i, right: j, swaps } });
  }
  return swaps;
}

dsaRegisterAlgo({
  id: 'arr-reverse',
  title: 'Reverse an array in place',
  group: 'Arrays',
  kind: 'array',
  lesson: 'dsa-arr-rearrange',
  summary: 'Swaps the outermost pair, then the next pair in, until the pointers meet.',
  inputs: [DSA_ARR_INPUTS.values],
  code: ['left = 0, right = n - 1', 'while left < right:', '  swap a[left], a[right]', '  left = left + 1, right = right - 1'],
  run({ values }) {
    const trace = new DsaTrace('array');
    const a = new DsaFixedArray(values);
    dsaArrStart(trace, a, 'reverse in place');
    const swaps = dsaArrReverseRange(trace, a, 0, a.n - 1, 3, '');
    trace.step(a.n < 2 ? `With ${a.n} element${a.n === 1 ? '' : 's'} there is no pair to swap, so the array is already reversed.` : `The pointers met or crossed after ${swaps} swaps (floor of ${a.n} / 2). A middle element, if any, stays where it is.`, a.view(), { line: 2, vars: { swaps } });
    return trace.finish(a.text());
  }
});

dsaRegisterAlgo({
  id: 'arr-rotate',
  title: 'Rotate an array left (reversal method)',
  group: 'Arrays',
  kind: 'array',
  lesson: 'dsa-arr-rearrange',
  summary: 'Left rotation by k using three reversals: the first k, the rest, then everything.',
  inputs: [DSA_ARR_INPUTS.values, { key: 'k', label: 'Rotate left by k', type: 'int', default: 2, minValue: 0, maxValue: 99 }],
  code: ['if n == 0: stop', 'k = k mod n', 'if k == 0: stop', 'reverse a[0..k-1]', 'reverse a[k..n-1]', 'reverse a[0..n-1]'],
  run({ values, k }) {
    const trace = new DsaTrace('array');
    const a = new DsaFixedArray(values);
    dsaArrStart(trace, a, `rotate left by ${k}`);
    if (!a.n) {
      trace.step('The array is empty, so there is nothing to rotate. (k mod n would divide by zero.)', a.view(), { line: 1, vars: { n: 0, k } });
      return trace.finish(a.text());
    }
    const shift = k % a.n;
    trace.step(`Rotating by ${k} is the same as rotating by ${k} mod ${a.n} = ${shift}, because ${a.n} rotations bring every element home.`, a.view(), { line: 2, vars: { k, shift } });
    if (shift === 0) {
      trace.step('A shift of 0 leaves the array as it is.', a.view(), { line: 3, vars: { shift } });
      return trace.finish(a.text());
    }
    dsaArrReverseRange(trace, a, 0, shift - 1, 4, `Reverse the first ${shift}: `);
    dsaArrReverseRange(trace, a, shift, a.n - 1, 5, `Reverse the rest: `);
    dsaArrReverseRange(trace, a, 0, a.n - 1, 6, 'Reverse everything: ');
    trace.step(`Three reversals touched each element a constant number of times, so the cost is O(n) with O(1) extra space. Result: ${a.text()}.`, a.view(Object.fromEntries(a.data.map((_, i) => [i, 'done']))), { line: 6, vars: { shift } });
    return trace.finish(a.text());
  }
});

dsaRegisterAlgo({
  id: 'arr-merge',
  title: 'Merge two sorted arrays',
  group: 'Arrays',
  kind: 'array',
  lesson: 'dsa-arr-rearrange',
  summary: 'Repeatedly copies the smaller front element of A or B into the output.',
  inputs: [
    { key: 'a', label: 'Sorted array A', type: 'ints', default: '1 4 9', max: 6 },
    { key: 'b', label: 'Sorted array B', type: 'ints', default: '2 4 7 10', max: 6 }
  ],
  code: ['i = 0, j = 0, k = 0', 'while i < na and j < nb:', '  if a[i] <= b[j]: out[k++] = a[i++]', '  else: out[k++] = b[j++]', 'copy what is left of A', 'copy what is left of B'],
  run({ a, b }) {
    const sorted = (list) => list.every((v, i) => i === 0 || list[i - 1] <= v);
    if (!sorted(a) || !sorted(b)) throw new DsaInputError(!sorted(a) ? 'a' : 'b', 'Both arrays must be sorted in ascending order for a sorted merge.');
    const trace = new DsaTrace('array');
    const out = new DsaFixedArray([], Math.max(a.length + b.length, 1));
    const aux = (marks) => [{ label: 'A', cells: a.slice() }, { label: 'B', cells: b.slice() }];
    const show = (marks, pointers) => out.view(marks, pointers, aux());
    trace.step(`Start: A has ${a.length} elements, B has ${b.length}. The output needs ${a.length + b.length} slots.`, show(), { vars: { i: 0, j: 0, k: 0 } });
    let i = 0;
    let j = 0;
    const put = (value, from, why) => {
      out.data[out.n] = value;
      out.n += 1;
      trace.step(why, show({ [out.n - 1]: 'found' }, { k: out.n - 1 }), { line: from === 'A' ? 3 : 4, vars: { i, j, k: out.n } });
    };
    while (i < a.length && j < b.length) {
      if (a[i] <= b[j]) {
        const why = `Compare A[${i}] = ${a[i]} with B[${j}] = ${b[j]}: ${a[i]} <= ${b[j]}, so take ${a[i]} from A. Taking from A on a tie keeps the merge stable.`;
        i += 1;
        put(a[i - 1], 'A', why);
      } else {
        const why = `Compare A[${i}] = ${a[i]} with B[${j}] = ${b[j]}: ${b[j]} is smaller, so take it from B.`;
        j += 1;
        put(b[j - 1], 'B', why);
      }
    }
    while (i < a.length) { i += 1; put(a[i - 1], 'A', `B is used up, so copy the remaining A[${i - 1}] = ${a[i - 1]}. No comparison is needed.`); }
    while (j < b.length) { j += 1; put(b[j - 1], 'B', `A is used up, so copy the remaining B[${j - 1}] = ${b[j - 1]}. No comparison is needed.`); }
    trace.step(`Merged ${a.length + b.length} elements with at most ${a.length + b.length - 1} comparisons. Each input element was copied exactly once.`, show(Object.fromEntries(out.data.map((_, x) => [x, 'done']).slice(0, out.n))), { line: 6, vars: { k: out.n } });
    return trace.finish(out.text());
  }
});

// ---- two-dimensional arrays (kind: table) ----

function dsaArrMatrix(values, rows, cols, name, field = name.toLowerCase()) {
  if (values.length !== rows * cols) throw new DsaInputError(field, `Matrix ${name} needs exactly ${rows * cols} values (${rows} rows x ${cols} columns), but ${values.length} were given.`);
  return Array.from({ length: rows }, (_, r) => values.slice(r * cols, (r + 1) * cols));
}

function dsaArrTable(cells, marks = {}) {
  return { rows: cells.map((_, r) => `row ${r}`), cols: (cells[0] || []).map((_, c) => `col ${c}`), cells: cells.map((row) => row.slice()), marks };
}

const dsaArrRows = (m) => m.map((row, r) => `row ${r}: ${row.join(' ')}`);
const dsaArrText = (m) => m.map((row) => row.join(' ')).join(' | ');
const DSA_DIM = (key, label, def) => ({ key, label, type: 'int', default: def, minValue: 1, maxValue: 4 });

dsaRegisterAlgo({
  id: 'arr-2d-traverse',
  title: 'Traverse a 2D array',
  group: 'Arrays',
  kind: 'table',
  lesson: 'dsa-arr-2d',
  summary: 'Row-major or column-major visiting order, with the flat memory offset of every cell.',
  inputs: [DSA_DIM('rows', 'Rows', 3), DSA_DIM('cols', 'Columns', 4), { key: 'order', label: 'Order (row or col)', type: 'text', default: 'row', maxLength: 3, pattern: '^(row|col)$', patternHelp: 'type row or col' }],
  code: ['for r from 0 to rows - 1:', '  for c from 0 to cols - 1:', '    offset = r * cols + c', '    visit a[r][c]'],
  run({ rows, cols, order }) {
    const trace = new DsaTrace('table');
    const flat = Array.from({ length: rows * cols }, (_, i) => i + 1);
    const grid = dsaArrMatrix(flat, rows, cols, 'A');
    const memory = (at) => [{ title: 'Flat memory (offset: value)', items: flat.map((v, i) => `${i}: ${v}${i === at ? ' <-' : ''}`) }];
    trace.step(`A ${rows} x ${cols} array is stored as ${rows * cols} consecutive elements, one row after another (row-major). Cell [r][c] lives at offset r x ${cols} + c.`, dsaArrTable(grid), { vars: { rows, cols }, panels: memory(-1) });
    const visited = [];
    const marks = {};
    const visit = (r, c) => {
      const offset = r * cols + c;
      visited.push(grid[r][c]);
      marks[`${r},${c}`] = 'active';
      trace.step(`Visit [${r}][${c}]: offset = ${r} x ${cols} + ${c} = ${offset}, value ${grid[r][c]}.${order === 'col' && r > 0 ? ' Column order jumps ' + cols + ' elements between visits, which is slower on real hardware because the cache loads neighbours.' : ''}`, dsaArrTable(grid, { ...marks }), { line: 4, vars: { r, c, offset }, panels: memory(offset) });
      marks[`${r},${c}`] = 'done';
    };
    if (order === 'row') for (let r = 0; r < rows; r += 1) for (let c = 0; c < cols; c += 1) visit(r, c);
    else for (let c = 0; c < cols; c += 1) for (let r = 0; r < rows; r += 1) visit(r, c);
    return trace.finish(visited.join(' '));
  }
});

dsaRegisterAlgo({
  id: 'arr-sparse-triplet',
  title: 'Sparse matrix to triplet form',
  group: 'Arrays',
  kind: 'table',
  lesson: 'dsa-arr-sparse',
  summary: 'Scans the matrix and stores only the non-zero entries as (row, column, value).',
  inputs: [DSA_DIM('rows', 'Rows', 4), DSA_DIM('cols', 'Columns', 4), { key: 'values', label: 'Matrix values (row by row)', type: 'ints', default: '0 0 5 0 0 0 0 0 7 0 0 2 0 0 0 0', max: 16 }],
  code: ['count = 0', 'for each cell [r][c], row by row:', '  if a[r][c] != 0:', '    triplet[count] = (r, c, a[r][c])', '    count = count + 1', 'report count non-zero entries'],
  run({ rows, cols, values }) {
    const trace = new DsaTrace('table');
    const grid = dsaArrMatrix(values, rows, cols, 'A', 'values');
    const triplets = [];
    const marks = {};
    const panel = () => [{ title: 'Triplet list (row, column, value)', items: triplets.map(([r, c, v]) => `(${r}, ${c}, ${v})`) }];
    trace.step(`The matrix has ${rows * cols} cells. If most are zero, storing every cell wastes memory, so keep only the non-zero entries together with their positions.`, dsaArrTable(grid), { vars: { count: 0 }, panels: panel() });
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const key = `${r},${c}`;
        if (grid[r][c] !== 0) {
          triplets.push([r, c, grid[r][c]]);
          marks[key] = 'found';
          trace.step(`[${r}][${c}] = ${grid[r][c]} is not zero: store (${r}, ${c}, ${grid[r][c]}) as entry ${triplets.length - 1}.`, dsaArrTable(grid, { ...marks }), { line: 4, vars: { r, c, count: triplets.length }, panels: panel() });
        } else {
          marks[key] = 'dim';
          trace.step(`[${r}][${c}] is zero: skip it. Its absence from the list means zero.`, dsaArrTable(grid, { ...marks }), { line: 3, vars: { r, c, count: triplets.length }, panels: panel() });
        }
      }
    }
    const dense = rows * cols;
    const sparse = 3 * (triplets.length + 1);
    trace.step(`${triplets.length} non-zero entries. Dense storage needs ${dense} numbers; triplet storage needs 3 x (${triplets.length} + 1 header row) = ${sparse}. ${sparse < dense ? 'The triplet form is smaller.' : 'Here the triplet form is NOT smaller: it only pays off when the matrix is mostly zeros.'}`, dsaArrTable(grid, { ...marks }), { line: 6, vars: { nonZero: triplets.length, dense, sparse }, panels: panel() });
    return trace.finish(`nnz=${triplets.length}${triplets.map(([r, c, v]) => ` (${r},${c},${v})`).join('')}`);
  }
});

dsaRegisterAlgo({
  id: 'arr-matrix-add',
  title: 'Add two matrices',
  group: 'Arrays',
  kind: 'table',
  lesson: 'dsa-arr-matrix-ops',
  summary: 'Adds matching cells: C[i][j] = A[i][j] + B[i][j].',
  inputs: [DSA_DIM('rows', 'Rows', 2), DSA_DIM('cols', 'Columns', 3), { key: 'a', label: 'Matrix A (row by row)', type: 'ints', default: '1 2 3 4 5 6', max: 16 }, { key: 'b', label: 'Matrix B (row by row)', type: 'ints', default: '6 5 4 3 2 1', max: 16 }],
  code: ['for i from 0 to rows - 1:', '  for j from 0 to cols - 1:', '    c[i][j] = a[i][j] + b[i][j]'],
  run({ rows, cols, a, b }) {
    const A = dsaArrMatrix(a, rows, cols, 'A');
    const B = dsaArrMatrix(b, rows, cols, 'B');
    const C = Array.from({ length: rows }, () => new Array(cols).fill(null));
    const trace = new DsaTrace('table');
    const panels = () => [{ title: 'A', items: dsaArrRows(A) }, { title: 'B', items: dsaArrRows(B) }];
    trace.step('Matrices can be added only when both have the same shape. C starts empty and is filled one cell at a time.', dsaArrTable(C), { panels: panels() });
    const marks = {};
    for (let i = 0; i < rows; i += 1) {
      for (let j = 0; j < cols; j += 1) {
        C[i][j] = A[i][j] + B[i][j];
        marks[`${i},${j}`] = 'active';
        trace.step(`C[${i}][${j}] = A[${i}][${j}] + B[${i}][${j}] = ${A[i][j]} + ${B[i][j]} = ${C[i][j]}.`, dsaArrTable(C, { ...marks }), { line: 3, vars: { i, j }, panels: panels() });
        marks[`${i},${j}`] = 'done';
      }
    }
    return trace.finish(dsaArrText(C));
  }
});

dsaRegisterAlgo({
  id: 'arr-matrix-transpose',
  title: 'Transpose a matrix',
  group: 'Arrays',
  kind: 'table',
  lesson: 'dsa-arr-matrix-ops',
  summary: 'Turns rows into columns: T[j][i] = A[i][j].',
  inputs: [DSA_DIM('rows', 'Rows', 2), DSA_DIM('cols', 'Columns', 3), { key: 'a', label: 'Matrix A (row by row)', type: 'ints', default: '1 2 3 4 5 6', max: 16 }],
  code: ['for i from 0 to rows - 1:', '  for j from 0 to cols - 1:', '    t[j][i] = a[i][j]'],
  run({ rows, cols, a }) {
    const A = dsaArrMatrix(a, rows, cols, 'A');
    const T = Array.from({ length: cols }, () => new Array(rows).fill(null));
    const trace = new DsaTrace('table');
    const panels = () => [{ title: `A (${rows} x ${cols})`, items: dsaArrRows(A) }];
    trace.step(`A is ${rows} x ${cols}, so its transpose is ${cols} x ${rows}. A separate output array is used; transposing a non-square matrix in place is much harder.`, dsaArrTable(T), { panels: panels() });
    const marks = {};
    for (let i = 0; i < rows; i += 1) {
      for (let j = 0; j < cols; j += 1) {
        T[j][i] = A[i][j];
        marks[`${j},${i}`] = 'active';
        trace.step(`T[${j}][${i}] = A[${i}][${j}] = ${A[i][j]}. Row and column swap places.`, dsaArrTable(T, { ...marks }), { line: 3, vars: { i, j }, panels: panels() });
        marks[`${j},${i}`] = 'done';
      }
    }
    return trace.finish(dsaArrText(T));
  }
});

dsaRegisterAlgo({
  id: 'arr-matrix-multiply',
  title: 'Multiply two matrices',
  group: 'Arrays',
  kind: 'table',
  lesson: 'dsa-arr-matrix-ops',
  summary: 'Each C[i][j] is the dot product of row i of A and column j of B.',
  inputs: [DSA_DIM('ar', 'Rows of A', 2), DSA_DIM('ac', 'Columns of A = rows of B', 3), DSA_DIM('bc', 'Columns of B', 2), { key: 'a', label: 'Matrix A (row by row)', type: 'ints', default: '1 2 3 4 5 6', max: 16 }, { key: 'b', label: 'Matrix B (row by row)', type: 'ints', default: '7 8 9 10 11 12', max: 16 }],
  code: ['for i from 0 to ar - 1:', '  for j from 0 to bc - 1:', '    sum = 0', '    for k from 0 to ac - 1:', '      sum = sum + a[i][k] * b[k][j]', '    c[i][j] = sum'],
  run({ ar, ac, bc, a, b }) {
    const A = dsaArrMatrix(a, ar, ac, 'A');
    const B = dsaArrMatrix(b, ac, bc, 'B');
    const C = Array.from({ length: ar }, () => new Array(bc).fill(null));
    const trace = new DsaTrace('table');
    const panels = (extra = []) => [{ title: 'A', items: dsaArrRows(A) }, { title: 'B', items: dsaArrRows(B) }, ...extra];
    trace.step(`A is ${ar} x ${ac} and B is ${ac} x ${bc}. The inner sizes match (${ac}), so the product C is ${ar} x ${bc}. It costs ${ar} x ${bc} x ${ac} = ${ar * bc * ac} multiplications.`, dsaArrTable(C), { panels: panels() });
    const marks = {};
    for (let i = 0; i < ar; i += 1) {
      for (let j = 0; j < bc; j += 1) {
        let sum = 0;
        marks[`${i},${j}`] = 'active';
        for (let k = 0; k < ac; k += 1) {
          sum += A[i][k] * B[k][j];
          trace.step(`C[${i}][${j}]: add A[${i}][${k}] x B[${k}][${j}] = ${A[i][k]} x ${B[k][j]} = ${A[i][k] * B[k][j]}. Running sum ${sum}.`, dsaArrTable(C, { ...marks }), { line: 5, vars: { i, j, k, sum }, panels: panels() });
        }
        C[i][j] = sum;
        trace.step(`C[${i}][${j}] = ${sum}.`, dsaArrTable(C, { ...marks }), { line: 6, vars: { i, j, sum }, panels: panels() });
        marks[`${i},${j}`] = 'done';
      }
    }
    return trace.finish(dsaArrText(C));
  }
});
