# DSA track contract

DSA is a subject in CodeFlow (`subject: 'dsa'`), taught in C. Three rules keep it honest:

1. **C is really compiled.** Programs in `dsa/c/` go through gcc with `-Wall -Wextra -Wpedantic -Wshadow -Werror`, ASan, UBSan and LeakSanitizer, then again with allocation failure injected. The app only ships what `dsa/verified/` proves.
2. **Visualizations are real algorithms.** `src/dsa/*` runs the actual data structure and records its state. Steps are never hand-written.
3. **Nothing partial is exposed.** `tests/dsa/validate.test.cjs` fails if a lesson lacks any part, or a curriculum topic has no lesson.

The worked example is `dsa-sll-insert`: `dsa/c/dsa-sll-insert.c`, `src/dsa/lists.js`, `data/dsa/m03-linked-lists.js`.

## Commands

```
node scripts/dsa-verify.cjs --bless <prefix>   # compile, run, sanitize, fault-inject; writes .out and proof
node scripts/dsa-code-map.cjs                  # regenerate data/dsa/code.generated.js (refuses unverified code)
node --test tests/dsa/                         # validator and engine tests
```

`--bless` records whatever the program printed, so read the `.out` and confirm it is right.

## C programs: `dsa/c/<id>.c`

- Lesson programs are named after the lesson id. Prediction and arena programs use `p-<name>.c`.
- LF line endings, C11, complete programs, no keyboard input (use `<id>.in` only if a lesson needs stdin).
- Check every allocation. On failure free what you own, print to stderr and `return EXIT_FAILURE`. Never crash. The harness makes each of the first 6 allocations fail in turn.
- Free everything on the normal path: LeakSanitizer fails the build on a leak.
- Exercise the boundary cases in `main()`: empty, single element, full, overflow, underflow, invalid position, missing value, duplicates, and head/tail changes where they apply.
- Print `Result: <value>` for each cross-checked run. It must equal the engine's `result` string exactly.

## Engines: `src/dsa/<file>.js`

```js
dsaRegisterAlgo({
  id: 'sll-insert-head',         // used in #lab/<id>
  title: 'Insert at the beginning',
  group: 'Singly linked lists',  // heading in the lab catalog
  kind: 'list',                  // one of the view kinds below
  lesson: 'dsa-sll-insert',      // must exist
  summary: 'One sentence.',
  inputs: [                      // the lab builds its custom-input form from this
    { key: 'values', label: 'Starting list', type: 'ints', default: '10 20 30', max: 10 },
    { key: 'value', label: 'Value', type: 'int', default: 5, minValue: 0, maxValue: 99 },
    { key: 'text', label: 'Expression', type: 'text', default: 'a+b', maxLength: 30, pattern: '^[a-z+*()-]+$', patternHelp: 'use letters and + - * ( )' }
  ],
  code: ['pseudocode line 1', 'pseudocode line 2'], // step.line is 1-based into this
  run(input) { const trace = new DsaTrace('list'); /* ... */ trace.step(msg, view, { line, vars, panels }); return trace.finish(resultString); }
});
```

Rules: use real data structures (node objects with real references, a real queue array, real recursion). Derive each view from that structure. Report invalid operations (underflow, invalid position) as steps explaining what happened, not exceptions. Deterministic only: no `Math.random` or time. Every step needs a `msg` saying what happened and why, in plain sentences. Bound input sizes so views stay legible.

`vars` shows as the current-state table, for example `{ i: 2, top: 3 }`. `panels` shows extra structures: `[{ title: 'Queue', items: [1, 2] }]`.

### View kinds

```
array   { cells: [v...], marks: { idx: mark }, pointers: { name: idx }, aux: [{ label, cells: [v...] }], bars?: true }
list    { nodes: [{ id, value, next: id|null, prev?: id|null }], head: id|null, tail?: id|null, pointers: { name: id|null }, marks: { id: mark }, circular: bool, doubly?: bool }
stack   { items: [v...] (bottom to top), capacity?: n, marks: { idx: mark }, label?: string }
queue   { slots: [v|null...], front: idx|-1, rear: idx|-1, capacity: n, circular: bool, marks: { idx: mark } }
tree    { nodes: [{ id, value, left: id|null, right: id|null, children?: [id], note?: string }], root: id|null, marks: { id: mark } }
graph   { nodes: [{ id, label, x, y, note? }] (x and y 0..100), edges: [{ u, v, w?, directed? }], marks: { nodeId: mark }, edgeMarks: { 'u-v': mark } }
buckets { buckets: [[v...]...], marks: { 'b,i': mark }, labels?: [string] }
table   { rows: [label], cols: [label], cells: [[v...]], marks: { 'r,c': mark } }
board   { rows: n, cols: n, cells: [[v...]], marks: { 'r,c': mark } }
```

Marks: `active` (working on it now), `compare`, `swap`, `found`, `done`, `dim`, `error`.

## Lessons: `data/dsa/mNN-*.js`

`dsaRegisterLessons(moduleId, [lesson...])`. Each lesson has all of these:

| Field | Requirement |
|---|---|
| `id`, `title` | id starts `dsa-` and matches `dsa/c/<id>.c` |
| `covers` | exact strings from `tests/dsa/curriculum.cjs` for this module |
| `concept` | 2+ paragraphs, plain English, for a beginner |
| `diagram` | Computed `{ lab, input, show: [0, 'last'], caption }` or authored `{ authored: true, kind, view, caption }`. Prefer computed; authored is labelled as such in the UI |
| `pseudocode` | The algorithm |
| `lineNotes` | 3+ `{ lines: '12-18', text }` pointing at real lines of the C file. Count them |
| `sampleInput` | What the program works on |
| `dryRun` | Computed `{ lab, input }` or authored `{ authored: true, rows: [{ step, state }] }` |
| `time` | `{ best, average, worst, why }` |
| `space` | `{ value, why }` |
| `edgeCases` | 2+ `{ case, behaviour }` |
| `mistakes` | 2+ `{ mistake, fix }` |
| `exercises` | 2+ `{ level, prompt, hint }` |
| `quiz` | 3+ `{ question, options, correct, explanation }` |
| `memory` | Optional notes on ownership, leaks and dangling pointers |
| `lab` | Optional id of the main visualization |
| `crossChecks` | `[{ lab, input }]`: the engine's result must appear as a `Result:` line in the C output |
| `predict` | Optional `{ source: 'p-name', difficulty, explanation, hint }` referencing `dsa/c/p-name.c`; code and answer come from the compiled program |

Expected output is never authored: the UI shows the verified `.out`. Add at least one `crossChecks` entry to every lesson with a lab. Group related operations into one lesson when one program teaches them better, with one lab per operation.

Write for someone seeing this for the first time. Be technically exact. Use sentence case and no marketing words.

## Tests: `tests/dsa/<area>.test.cjs`

Use `loadDsa()` and `run()` from `tests/dsa/load.cjs`. Compare computed results against known reference answers and test boundary cases: empty, single, full, invalid, duplicates. Assert properties on the final state (BST ordering, heap property, balance factors, shortest distances against a known answer) and inspect steps (wraparound indexes, real queue order). Never only assert that a step exists.
