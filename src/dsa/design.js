// Algorithm design: dynamic programming, greedy and backtracking, run for real.
// Tables are the actual tables the algorithm fills; backtracking uses real recursion
// with real placement and undo. Inputs are small on purpose so every step stays legible.

// Records a step unless the budget is nearly spent; long searches go on silently after that.
function dsaDesignRecorder(trace, budget = 4600) {
  return (msg, view, extra) => { if (trace.steps.length < budget) trace.step(msg, view, extra); };
}

// ---------- Fibonacci ----------

dsaRegisterAlgo({
  id: 'fib-naive',
  title: 'Fibonacci: plain recursion',
  group: 'Dynamic programming',
  kind: 'array',
  lesson: 'dsa-design-fibonacci',
  summary: 'fib(n) = fib(n-1) + fib(n-2) with no memory. Counts every call: the same values are recomputed again and again.',
  inputs: [{ key: 'n', label: 'n (0 to 12)', type: 'int', default: 6, minValue: 0, maxValue: 12 }],
  code: [
    'fib(n):',
    'if n < 2: return n',
    'return fib(n-1) + fib(n-2)'
  ],
  run({ n }) {
    const trace = new DsaTrace('array');
    const calls = new Array(n + 1).fill(0);
    let total = 0;
    let depth = 0;
    const view = (cur) => ({ cells: calls.slice(), marks: { [cur]: 'active' }, pointers: {}, aux: [{ label: 'index = the n in fib(n); cell = how many times fib(n) has been called', cells: calls.map((_, i) => i) }] });
    trace.step(`Compute fib(${n}) by plain recursion. Each cell will count how many times fib(i) is called.`, view(n), { vars: { calls: 0 } });
    function fib(k) {
      total += 1;
      calls[k] += 1;
      depth += 1;
      trace.step(k < 2 ? `Call fib(${k}): base case, returns ${k}. This is call number ${total}; fib(${k}) has now been called ${calls[k]} time(s).` : `Call fib(${k}): needs fib(${k - 1}) and fib(${k - 2}). Call number ${total}; fib(${k}) called ${calls[k]} time(s).`, view(k), { line: k < 2 ? 2 : 3, vars: { n: k, calls: total, depth } });
      const value = k < 2 ? k : fib(k - 1) + fib(k - 2);
      depth -= 1;
      return value;
    }
    const value = fib(n);
    trace.step(`fib(${n}) = ${value} took ${total} calls. The call count grows about 1.6 times per step of n, which is exponential.`, view(n), { vars: { calls: total } });
    return trace.finish(`fib(${n})=${value} calls=${total}`);
  }
});

dsaRegisterAlgo({
  id: 'fib-memo',
  title: 'Fibonacci: memoization',
  group: 'Dynamic programming',
  kind: 'array',
  lesson: 'dsa-design-fibonacci',
  summary: 'Same recursion, but each answer is saved the first time it is computed. Top-down dynamic programming.',
  inputs: [{ key: 'n', label: 'n (0 to 30)', type: 'int', default: 8, minValue: 0, maxValue: 30 }],
  code: [
    'fib(n):',
    'if memo[n] is known: return it (cache hit)',
    'if n < 2: result = n',
    'else result = fib(n-1) + fib(n-2)',
    'memo[n] = result; return result'
  ],
  run({ n }) {
    const trace = new DsaTrace('array');
    const memo = new Array(n + 1).fill(null);
    let total = 0;
    const view = (cur, extra = {}) => ({ cells: memo.map((v) => (v === null ? '?' : v)), marks: { [cur]: 'active', ...extra }, pointers: {} });
    trace.step(`Compute fib(${n}) with a memo table. A ? means "not computed yet".`, view(n), { vars: { calls: 0 } });
    function fib(k) {
      total += 1;
      if (memo[k] !== null) {
        trace.step(`Call fib(${k}): memo[${k}] = ${memo[k]} is already known, so return it at once. Call number ${total}.`, view(k, { [k]: 'found' }), { line: 2, vars: { n: k, calls: total } });
        return memo[k];
      }
      trace.step(`Call fib(${k}): not in the memo, so compute it. Call number ${total}.`, view(k), { line: k < 2 ? 3 : 4, vars: { n: k, calls: total } });
      const result = k < 2 ? k : fib(k - 1) + fib(k - 2);
      memo[k] = result;
      trace.step(`Store memo[${k}] = ${result}.`, view(k, { [k]: 'done' }), { line: 5, vars: { n: k, calls: total } });
      return result;
    }
    const value = fib(n);
    trace.step(`fib(${n}) = ${value} took ${total} calls: about 2n instead of an exponential number.`, view(n, { [n]: 'found' }), { vars: { calls: total } });
    return trace.finish(`fib(${n})=${value} calls=${total}`);
  }
});

dsaRegisterAlgo({
  id: 'fib-table',
  title: 'Fibonacci: tabulation',
  group: 'Dynamic programming',
  kind: 'array',
  lesson: 'dsa-design-fibonacci',
  summary: 'Fill a table from the smallest subproblem upward with a loop. No recursion at all.',
  inputs: [{ key: 'n', label: 'n (0 to 30)', type: 'int', default: 8, minValue: 0, maxValue: 30 }],
  code: [
    'table[0] = 0; table[1] = 1',
    'for i from 2 to n:',
    'table[i] = table[i-1] + table[i-2]',
    'return table[n]'
  ],
  run({ n }) {
    const trace = new DsaTrace('array');
    const table = new Array(n + 1).fill(null);
    const view = (marks) => ({ cells: table.map((v) => (v === null ? '?' : v)), marks, pointers: {} });
    table[0] = 0;
    if (n >= 1) table[1] = 1;
    trace.step(`Base cases: table[0] = 0${n >= 1 ? ', table[1] = 1' : ''}.`, view({ 0: 'done', ...(n >= 1 ? { 1: 'done' } : {}) }), { line: 1, vars: { i: 1 } });
    for (let i = 2; i <= n; i += 1) {
      table[i] = table[i - 1] + table[i - 2];
      trace.step(`table[${i}] = table[${i - 1}] + table[${i - 2}] = ${table[i - 1]} + ${table[i - 2]} = ${table[i]}.`, view({ [i]: 'active', [i - 1]: 'compare', [i - 2]: 'compare' }), { line: 3, vars: { i } });
    }
    trace.step(`fib(${n}) = ${table[n]}. The loop ran ${Math.max(0, n - 1)} times, each step reading the two cells before it.`, view({ [n]: 'found' }), { line: 4, vars: { n } });
    return trace.finish(`fib(${n})=${table[n]}`);
  }
});

// ---------- 0/1 knapsack and fractional knapsack ----------

function dsaKnapsackCheck(weights, values, capacity) {
  if (weights.length !== values.length) throw new DsaInputError('values', 'Weights and values must have the same number of items.');
  if (weights.some((w) => w < 1) || values.some((v) => v < 0)) throw new DsaInputError(weights.some((w) => w < 1) ? 'weights' : 'values', 'Weights must be at least 1 and values at least 0.');
  return capacity;
}

dsaRegisterAlgo({
  id: 'knapsack-01',
  title: '0/1 knapsack (table)',
  group: 'Dynamic programming',
  kind: 'table',
  lesson: 'dsa-design-knapsack01',
  summary: 'Each item is taken whole or left. dp[i][w] is the best value using the first i items with capacity w.',
  inputs: [
    { key: 'weights', label: 'Weights', type: 'ints', default: '1 3 4 5', min: 1, max: 6 },
    { key: 'values', label: 'Values (same count)', type: 'ints', default: '1 4 5 7', min: 1, max: 6 },
    { key: 'capacity', label: 'Capacity (1 to 20)', type: 'int', default: 7, minValue: 1, maxValue: 20 }
  ],
  code: [
    'dp[0][w] = 0 for every w',
    'for each item i, for each capacity w:',
    'dp[i][w] = dp[i-1][w]  (leave item i)',
    'if weight[i] <= w: dp[i][w] = max(dp[i][w], dp[i-1][w - weight[i]] + value[i])',
    'walk back from dp[n][W] to find which items were taken'
  ],
  run({ weights, values, capacity }) {
    dsaKnapsackCheck(weights, values, capacity);
    const n = weights.length;
    const trace = new DsaTrace('table');
    const dp = Array.from({ length: n + 1 }, () => new Array(capacity + 1).fill(null));
    const rows = ['no items', ...weights.map((w, i) => `item ${i + 1} (w${w} v${values[i]})`)];
    const cols = Array.from({ length: capacity + 1 }, (_, w) => `w=${w}`);
    const view = (marks) => ({ rows, cols, cells: dp.map((r) => r.map((v) => (v === null ? '' : v))), marks });
    for (let w = 0; w <= capacity; w += 1) dp[0][w] = 0;
    trace.step('Row 0: with no items the best value is 0 at every capacity.', view({}), { line: 1 });
    for (let i = 1; i <= n; i += 1) {
      for (let w = 0; w <= capacity; w += 1) {
        const leave = dp[i - 1][w];
        let best = leave;
        let msg;
        const marks = { [`${i - 1},${w}`]: 'compare', [`${i},${w}`]: 'active' };
        if (weights[i - 1] <= w) {
          const take = dp[i - 1][w - weights[i - 1]] + values[i - 1];
          marks[`${i - 1},${w - weights[i - 1]}`] = 'compare';
          best = Math.max(leave, take);
          msg = `Item ${i}, capacity ${w}: leave it = ${leave}; take it = ${values[i - 1]} + dp[${i - 1}][${w - weights[i - 1]}] = ${take}. Best = ${best}.`;
        } else {
          msg = `Item ${i}, capacity ${w}: weight ${weights[i - 1]} does not fit, so dp = ${leave} (leave it).`;
        }
        dp[i][w] = best;
        trace.step(msg, view(marks), { line: weights[i - 1] <= w ? 4 : 3, vars: { i, w, best } });
      }
    }
    const taken = [];
    let w = capacity;
    const marks = {};
    for (let i = n; i >= 1; i -= 1) {
      marks[`${i},${w}`] = 'found';
      if (dp[i][w] !== dp[i - 1][w]) {
        taken.unshift(i);
        trace.step(`Walk back: dp[${i}][${w}] = ${dp[i][w]} differs from dp[${i - 1}][${w}] = ${dp[i - 1][w]}, so item ${i} was taken. Capacity left: ${w - weights[i - 1]}.`, view({ ...marks }), { line: 5, vars: { i, w } });
        w -= weights[i - 1];
      } else {
        trace.step(`Walk back: dp[${i}][${w}] equals dp[${i - 1}][${w}], so item ${i} was left.`, view({ ...marks }), { line: 5, vars: { i, w } });
      }
    }
    return trace.finish(`${dp[n][capacity]} items ${taken.length ? taken.join(',') : 'none'}`);
  }
});

dsaRegisterAlgo({
  id: 'knapsack-fractional',
  title: 'Fractional knapsack (greedy)',
  group: 'Greedy',
  kind: 'table',
  lesson: 'dsa-design-frac-knapsack',
  summary: 'Sort by value per weight and take the best first. Items may be split, which is what makes greedy optimal here.',
  inputs: [
    { key: 'weights', label: 'Weights', type: 'ints', default: '10 20 30', min: 1, max: 6 },
    { key: 'values', label: 'Values (same count)', type: 'ints', default: '60 100 120', min: 1, max: 6 },
    { key: 'capacity', label: 'Capacity (1 to 100)', type: 'int', default: 50, minValue: 1, maxValue: 100 }
  ],
  code: [
    'sort items by value / weight, highest first',
    'for each item in that order:',
    'if it fits whole: take all of it',
    'else take the fraction that fills the rest, then stop',
    'total = sum of value taken'
  ],
  run({ weights, values, capacity }) {
    dsaKnapsackCheck(weights, values, capacity);
    const trace = new DsaTrace('table');
    const order = weights.map((_, i) => i);
    order.sort((a, b) => values[b] * weights[a] - values[a] * weights[b] || a - b);
    const rows = order.map((i) => `item ${i + 1}`);
    const cols = ['weight', 'value', 'value/weight', 'taken'];
    const taken = order.map(() => '');
    const cells = () => order.map((i, r) => [weights[i], values[i], (values[i] / weights[i]).toFixed(2), taken[r]]);
    trace.step(`Sorted by value per weight, best first: ${order.map((i) => `item ${i + 1}`).join(', ')}.`, { rows, cols, cells: cells(), marks: {} }, { line: 1, vars: { room: capacity, total: 0 } });
    let room = capacity;
    let total = 0;
    order.forEach((i, r) => {
      if (room === 0) {
        taken[r] = '0';
        trace.step(`No room left, so item ${i + 1} is skipped.`, { rows, cols, cells: cells(), marks: { [`${r},3`]: 'dim' } }, { line: 2, vars: { room, total: total.toFixed(2) } });
        return;
      }
      if (weights[i] <= room) {
        room -= weights[i];
        total += values[i];
        taken[r] = 'all';
        trace.step(`Item ${i + 1} (weight ${weights[i]}) fits whole. Take all of it: +${values[i]}. Room left: ${room}.`, { rows, cols, cells: cells(), marks: { [`${r},3`]: 'done' } }, { line: 3, vars: { room, total: total.toFixed(2) } });
      } else {
        const part = (values[i] * room) / weights[i];
        total += part;
        taken[r] = `${room}/${weights[i]}`;
        trace.step(`Item ${i + 1} (weight ${weights[i]}) does not fit whole. Take ${room}/${weights[i]} of it: +${part.toFixed(2)}. The knapsack is now full.`, { rows, cols, cells: cells(), marks: { [`${r},3`]: 'active' } }, { line: 4, vars: { room: 0, total: total.toFixed(2) } });
        room = 0;
      }
    });
    trace.step(`Total value ${total.toFixed(2)}.`, { rows, cols, cells: cells(), marks: {} }, { line: 5, vars: { room, total: total.toFixed(2) } });
    return trace.finish(total.toFixed(2));
  }
});

// ---------- Activity selection ----------

dsaRegisterAlgo({
  id: 'activity-selection',
  title: 'Activity selection (greedy)',
  group: 'Greedy',
  kind: 'table',
  lesson: 'dsa-design-activity',
  summary: 'Sort by finish time, then take every activity that starts after the last chosen one ends.',
  inputs: [
    { key: 'starts', label: 'Start times', type: 'ints', default: '1 3 0 5 3 5 6 8 8 2 12', min: 1, max: 11 },
    { key: 'finishes', label: 'Finish times (same count)', type: 'ints', default: '4 5 6 7 9 9 10 11 12 14 16', min: 1, max: 11 }
  ],
  code: [
    'sort activities by finish time',
    'last_finish = -infinity',
    'for each activity in that order:',
    'if start >= last_finish: choose it, last_finish = its finish',
    'else skip it (it overlaps)'
  ],
  run({ starts, finishes }) {
    if (starts.length !== finishes.length) throw new DsaInputError('finishes', 'Start and finish lists must have the same length.');
    if (starts.some((s, i) => finishes[i] <= s)) throw new DsaInputError('finishes', 'Every activity must finish after it starts.');
    const trace = new DsaTrace('table');
    const order = starts.map((_, i) => i).sort((a, b) => finishes[a] - finishes[b] || a - b);
    const rows = order.map((i) => `activity ${i + 1}`);
    const cols = ['start', 'finish', 'decision'];
    const decision = order.map(() => '');
    const view = (marks) => ({ rows, cols, cells: order.map((i, r) => [starts[i], finishes[i], decision[r]]), marks });
    trace.step(`Sorted by finish time: ${order.map((i) => i + 1).join(' ')}. Finishing early leaves the most room for what comes next.`, view({}), { line: 1, vars: { last_finish: '-' } });
    let last = -Infinity;
    const picked = [];
    order.forEach((i, r) => {
      if (starts[i] >= last) {
        picked.push(i + 1);
        decision[r] = 'chosen';
        trace.step(`Activity ${i + 1} starts at ${starts[i]}${last === -Infinity ? '' : `, not before ${last}`}: choose it. Last finish becomes ${finishes[i]}.`, view({ [`${r},2`]: 'done' }), { line: 4, vars: { last_finish: finishes[i], chosen: picked.length } });
        last = finishes[i];
      } else {
        decision[r] = 'skip';
        trace.step(`Activity ${i + 1} starts at ${starts[i]}, before the last finish ${last}: it overlaps, skip it.`, view({ [`${r},2`]: 'error' }), { line: 5, vars: { last_finish: last, chosen: picked.length } });
      }
    });
    return trace.finish(`${picked.length} (${picked.join(' ')})`);
  }
});

// ---------- LCS ----------

dsaRegisterAlgo({
  id: 'lcs',
  title: 'Longest common subsequence (table)',
  group: 'Dynamic programming',
  kind: 'table',
  lesson: 'dsa-design-lcs',
  summary: 'dp[i][j] is the LCS length of the first i letters of A and the first j letters of B.',
  inputs: [
    { key: 'a', label: 'String A', type: 'text', default: 'abcbdab', maxLength: 8, pattern: '^[a-z]+$', patternHelp: 'use 1 to 8 lowercase letters' },
    { key: 'b', label: 'String B', type: 'text', default: 'bdcaba', maxLength: 8, pattern: '^[a-z]+$', patternHelp: 'use 1 to 8 lowercase letters' }
  ],
  code: [
    'dp[0][j] = dp[i][0] = 0',
    'for i in 1..m, j in 1..n:',
    'if A[i] == B[j]: dp[i][j] = dp[i-1][j-1] + 1',
    'else dp[i][j] = max(dp[i-1][j], dp[i][j-1])',
    'walk back from dp[m][n] to read off the subsequence'
  ],
  run({ a, b }) {
    const m = a.length;
    const n = b.length;
    const trace = new DsaTrace('table');
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(null));
    const rows = ['-', ...a.split('')];
    const cols = ['-', ...b.split('')];
    const view = (marks) => ({ rows, cols, cells: dp.map((r) => r.map((v) => (v === null ? '' : v))), marks });
    for (let i = 0; i <= m; i += 1) dp[i][0] = 0;
    for (let j = 0; j <= n; j += 1) dp[0][j] = 0;
    trace.step('First row and column are 0: an empty string has nothing in common with anything.', view({}), { line: 1 });
    for (let i = 1; i <= m; i += 1) {
      for (let j = 1; j <= n; j += 1) {
        if (a[i - 1] === b[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1] + 1;
          trace.step(`A[${i}] = ${a[i - 1]} and B[${j}] = ${b[j - 1]} match: dp[${i}][${j}] = dp[${i - 1}][${j - 1}] + 1 = ${dp[i][j]}.`, view({ [`${i},${j}`]: 'found', [`${i - 1},${j - 1}`]: 'compare' }), { line: 3, vars: { i, j } });
        } else {
          dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
          trace.step(`A[${i}] = ${a[i - 1]} and B[${j}] = ${b[j - 1]} differ: dp[${i}][${j}] = max(${dp[i - 1][j]}, ${dp[i][j - 1]}) = ${dp[i][j]}.`, view({ [`${i},${j}`]: 'active', [`${i - 1},${j}`]: 'compare', [`${i},${j - 1}`]: 'compare' }), { line: 4, vars: { i, j } });
        }
      }
    }
    let i = m;
    let j = n;
    let out = '';
    const path = {};
    while (i > 0 && j > 0) {
      path[`${i},${j}`] = 'done';
      if (a[i - 1] === b[j - 1]) {
        out = a[i - 1] + out;
        trace.step(`Walk back at (${i}, ${j}): ${a[i - 1]} matched, so it is in the subsequence. Move diagonally.`, view({ ...path }), { line: 5, vars: { i, j, lcs: out } });
        i -= 1; j -= 1;
      } else if (dp[i - 1][j] >= dp[i][j - 1]) {
        trace.step(`Walk back at (${i}, ${j}): the value came from above (${dp[i - 1][j]}), so move up.`, view({ ...path }), { line: 5, vars: { i, j, lcs: out } });
        i -= 1;
      } else {
        trace.step(`Walk back at (${i}, ${j}): the value came from the left (${dp[i][j - 1]}), so move left.`, view({ ...path }), { line: 5, vars: { i, j, lcs: out } });
        j -= 1;
      }
    }
    trace.step(`Length ${dp[m][n]}, subsequence "${out}".`, view({ ...path }), { line: 5, vars: { lcs: out } });
    return trace.finish(`${dp[m][n]} "${out}"`);
  }
});

// ---------- Matrix chain multiplication ----------

dsaRegisterAlgo({
  id: 'matrix-chain',
  title: 'Matrix chain multiplication (table)',
  group: 'Dynamic programming',
  kind: 'table',
  lesson: 'dsa-design-matrix-chain',
  summary: 'm[i][j] is the cheapest number of scalar multiplications to multiply matrices i through j.',
  inputs: [{ key: 'dims', label: 'Dimensions (matrix k is dims[k-1] x dims[k])', type: 'ints', default: '10 30 5 60', min: 2, max: 8 }],
  code: [
    'm[i][i] = 0',
    'for chain length 2..n, for each i (j = i + length - 1):',
    'for each split k between i and j-1:',
    'cost = m[i][k] + m[k+1][j] + d[i-1]*d[k]*d[j]',
    'm[i][j] = the smallest cost; remember k'
  ],
  run({ dims }) {
    if (dims.some((d) => d < 1)) throw new Error('Dimensions must be at least 1.');
    const n = dims.length - 1;
    const trace = new DsaTrace('table');
    const m = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(null));
    const s = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(0));
    const labels = Array.from({ length: n }, (_, i) => `A${i + 1}`);
    const view = (marks) => ({ rows: labels, cols: labels, cells: Array.from({ length: n }, (_, r) => Array.from({ length: n }, (__, c) => (m[r + 1][c + 1] === null ? '' : m[r + 1][c + 1]))), marks });
    for (let i = 1; i <= n; i += 1) m[i][i] = 0;
    trace.step(`${n} matrices: ${labels.map((l, k) => `${l} is ${dims[k]}x${dims[k + 1]}`).join(', ')}. A single matrix costs 0 to "multiply".`, view({}), { line: 1 });
    for (let len = 2; len <= n; len += 1) {
      for (let i = 1; i + len - 1 <= n; i += 1) {
        const j = i + len - 1;
        let best = Infinity;
        const tries = [];
        for (let k = i; k < j; k += 1) {
          const cost = m[i][k] + m[k + 1][j] + dims[i - 1] * dims[k] * dims[j];
          tries.push(`k=${k}: ${m[i][k]} + ${m[k + 1][j]} + ${dims[i - 1]}*${dims[k]}*${dims[j]} = ${cost}`);
          if (cost < best) { best = cost; s[i][j] = k; }
        }
        m[i][j] = best;
        trace.step(`A${i}..A${j}: ${tries.join('; ')}. Cheapest is ${best}, splitting after A${s[i][j]}.`, view({ [`${i - 1},${j - 1}`]: 'active' }), { line: 5, vars: { i, j, best, split: s[i][j] } });
      }
    }
    const paren = (i, j) => (i === j ? `A${i}` : `(${paren(i, s[i][j])}${paren(s[i][j] + 1, j)})`);
    const text = paren(1, n);
    trace.step(`Minimum cost ${m[1][n]}, with the order ${text}.`, view({ [`0,${n - 1}`]: 'found' }), { line: 5, vars: { cost: m[1][n] } });
    return trace.finish(`${m[1][n]} ${text}`);
  }
});

// ---------- N-Queens ----------

dsaRegisterAlgo({
  id: 'nqueens',
  title: 'N-Queens (backtracking)',
  group: 'Backtracking',
  kind: 'board',
  lesson: 'dsa-design-nqueens',
  summary: 'Place one queen per row. When a row has no safe column, undo the previous queen and try its next column.',
  inputs: [{ key: 'n', label: 'Board size n (1 to 8)', type: 'int', default: 4, minValue: 1, maxValue: 8 }],
  code: [
    'place(row):',
    'if row == n: record a solution',
    'for col in 0..n-1:',
    'if no queen attacks (row, col): put a queen there, place(row + 1)',
    'remove the queen (undo) and try the next column'
  ],
  run({ n }) {
    const trace = new DsaTrace('board');
    const rec = dsaDesignRecorder(trace);
    const cols = new Array(n).fill(-1);
    let solutions = 0;
    let first = null;
    let placements = 0;
    let undos = 0;
    const cells = () => Array.from({ length: n }, (_, r) => Array.from({ length: n }, (__, c) => (cols[r] === c ? 'Q' : '')));
    const safe = (row, col) => {
      for (let r = 0; r < row; r += 1) if (cols[r] === col || Math.abs(cols[r] - col) === row - r) return r;
      return -1;
    };
    const mark = () => Object.fromEntries(cols.map((c, r) => [`${r},${c}`, 'done']).filter(([k]) => !k.endsWith(',-1')));
    rec(`Place ${n} queens on a ${n}x${n} board, one per row, so that no two share a column or diagonal.`, { rows: n, cols: n, cells: cells(), marks: {} }, { vars: { placed: 0 } });
    function place(row) {
      if (row === n) {
        solutions += 1;
        if (!first) {
          first = cols.slice();
          rec(`All ${n} rows have a queen: a solution, columns ${first.map((c) => c + 1).join(' ')}. The count continues without drawing more steps.`, { rows: n, cols: n, cells: cells(), marks: Object.fromEntries(cols.map((c, r) => [`${r},${c}`, 'found'])) }, { line: 2, vars: { placed: n, solutions } });
        }
        return;
      }
      for (let col = 0; col < n; col += 1) {
        const hit = safe(row, col);
        if (hit >= 0) {
          if (!first) rec(`Row ${row + 1}, column ${col + 1}: attacked by the queen in row ${hit + 1}. Skip.`, { rows: n, cols: n, cells: cells(), marks: { ...mark(), [`${row},${col}`]: 'error' } }, { line: 4, vars: { row: row + 1, col: col + 1, placed: row } });
          continue;
        }
        cols[row] = col;
        placements += 1;
        if (!first) rec(`Row ${row + 1}, column ${col + 1}: safe. Place a queen.`, { rows: n, cols: n, cells: cells(), marks: { ...mark(), [`${row},${col}`]: 'active' } }, { line: 4, vars: { row: row + 1, col: col + 1, placed: row + 1 } });
        place(row + 1);
        cols[row] = -1;
        undos += 1;
        if (!first) rec(`Undo the queen at row ${row + 1}, column ${col + 1} and try the next column.`, { rows: n, cols: n, cells: cells(), marks: mark() }, { line: 5, vars: { row: row + 1, placed: row, undone: undos } });
      }
      if (!first) rec(`Row ${row + 1} has no safe column left. Backtrack to row ${row}.`, { rows: n, cols: n, cells: cells(), marks: mark() }, { line: 3, vars: { row: row + 1, placed: row } });
    }
    place(0);
    if (!first) trace.step(`No arrangement exists for n = ${n}: every branch was tried and undone.`, { rows: n, cols: n, cells: cells(), marks: {} }, { vars: { placements, undos } });
    return trace.finish(first ? `${solutions} solutions, first ${first.map((c) => c + 1).join(' ')}` : '0 solutions');
  }
});

// ---------- Rat in a maze ----------

dsaRegisterAlgo({
  id: 'rat-maze',
  title: 'Rat in a maze (backtracking)',
  group: 'Backtracking',
  kind: 'board',
  lesson: 'dsa-design-maze',
  summary: 'Depth-first search from the top left to the bottom right, trying Down, Right, Up, Left and backing out of dead ends.',
  inputs: [{ key: 'maze', label: 'Maze rows (1 open, 0 wall, / between rows)', type: 'text', default: '1000/1101/0111/0001', maxLength: 55, pattern: '^[01]+(/[01]+)*$', patternHelp: 'rows of 0 and 1 separated by /, for example 110/011/001' }],
  code: [
    'solve(r, c):',
    'if outside, a wall or visited: return false',
    'mark (r, c) visited and part of the path',
    'if (r, c) is the goal: return true',
    'try Down, Right, Up, Left; if one succeeds return true',
    'unmark from the path (dead end) and return false'
  ],
  run({ maze }) {
    const grid = maze.split('/');
    const rowsN = grid.length;
    const colsN = grid[0].length;
    if (grid.some((row) => row.length !== colsN) || rowsN > 7 || colsN > 7) throw new Error('Maze: use equal-length rows, at most 7 rows of 7.');
    const trace = new DsaTrace('board');
    const rec = dsaDesignRecorder(trace);
    const state = grid.map((row) => row.split('').map((ch) => (ch === '1' ? '.' : '#')));
    const moves = [[1, 0, 'D'], [0, 1, 'R'], [-1, 0, 'U'], [0, -1, 'L']];
    const path = [];
    const draw = (msg, cur, line) => {
      const marks = {};
      state.forEach((row, r) => row.forEach((ch, c) => { if (ch === '*') marks[`${r},${c}`] = 'done'; else if (ch === 'x') marks[`${r},${c}`] = 'dim'; }));
      if (cur) marks[`${cur[0]},${cur[1]}`] = 'active';
      rec(msg, { rows: rowsN, cols: colsN, cells: state.map((row) => row.slice()), marks }, { line, vars: { steps: path.length, row: cur ? cur[0] : '-', col: cur ? cur[1] : '-' } });
    };
    draw(`Maze ${rowsN}x${colsN}: # is a wall, . is open. Start at the top left, reach the bottom right.`, null);
    function solve(r, c) {
      if (r < 0 || c < 0 || r >= rowsN || c >= colsN || state[r][c] !== '.') return false;
      state[r][c] = '*';
      if (r === rowsN - 1 && c === colsN - 1) { draw(`Reached the goal at (${r}, ${c}).`, [r, c], 4); return true; }
      draw(`Enter (${r}, ${c}) and mark it as part of the path.`, [r, c], 3);
      for (const [dr, dc, name] of moves) {
        path.push(name);
        if (solve(r + dr, c + dc)) return true;
        path.pop();
      }
      state[r][c] = 'x';
      draw(`Every direction from (${r}, ${c}) failed. Mark it as a dead end and back up.`, [r, c], 6);
      return false;
    }
    const ok = solve(0, 0);
    if (!ok) trace.step('The start was fully explored and the goal was never reached: this maze has no path.', { rows: rowsN, cols: colsN, cells: state.map((row) => row.slice()), marks: {} });
    return trace.finish(ok ? (path.length ? `path ${path.join('')}` : 'path (start is the goal)') : 'no path');
  }
});

// ---------- Subset sum ----------

dsaRegisterAlgo({
  id: 'subset-sum',
  title: 'Subset sum (backtracking)',
  group: 'Backtracking',
  kind: 'array',
  lesson: 'dsa-design-subset-sum',
  summary: 'For each number choose include or exclude, and abandon a branch the moment its sum passes the target.',
  inputs: [
    { key: 'values', label: 'Positive numbers', type: 'ints', default: '3 34 4 12 5 2', min: 1, max: 8 },
    { key: 'target', label: 'Target sum', type: 'int', default: 9, minValue: 1, maxValue: 200 }
  ],
  code: [
    'search(i, sum):',
    'if sum == target: found',
    'if i == n or sum > target: dead end, return',
    'include values[i]: search(i + 1, sum + values[i])',
    'exclude values[i]: search(i + 1, sum)'
  ],
  run({ values, target }) {
    if (values.some((v) => v < 1)) throw new Error('Positive numbers only: the sum > target pruning relies on that.');
    const trace = new DsaTrace('array');
    const rec = dsaDesignRecorder(trace);
    const chosen = new Array(values.length).fill(false);
    let nodes = 0;
    const view = (cur) => {
      const marks = {};
      chosen.forEach((c, i) => { if (c) marks[i] = 'done'; });
      if (cur !== null && cur < values.length) marks[cur] = 'active';
      return { cells: values.slice(), marks, pointers: {} };
    };
    rec(`Find numbers from the list that add up to ${target}.`, view(null), { vars: { sum: 0 } });
    let answer = null;
    function search(i, sum) {
      nodes += 1;
      if (sum === target) {
        answer = values.filter((_, k) => chosen[k]);
        rec(`Sum is ${sum}, the target. Found: ${answer.join(' + ')}.`, view(null), { line: 2, vars: { sum, nodes } });
        return true;
      }
      if (i === values.length || sum > target) {
        rec(i === values.length ? `Out of numbers with sum ${sum}: dead end.` : `Sum ${sum} is over ${target}: abandon this branch.`, view(null), { line: 3, vars: { sum, nodes } });
        return false;
      }
      chosen[i] = true;
      rec(`Include ${values[i]}: sum becomes ${sum + values[i]}.`, view(i), { line: 4, vars: { i, sum: sum + values[i], nodes } });
      if (search(i + 1, sum + values[i])) return true;
      chosen[i] = false;
      rec(`Undo ${values[i]} and exclude it instead: sum stays ${sum}.`, view(i), { line: 5, vars: { i, sum, nodes } });
      return search(i + 1, sum);
    }
    search(0, 0);
    if (!answer) trace.step(`Every include/exclude choice was tried: no subset adds up to ${target}.`, view(null), { vars: { nodes } });
    return trace.finish(answer ? `yes ${answer.join(' ')}` : 'no');
  }
});
