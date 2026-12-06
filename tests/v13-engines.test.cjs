// v1.3 engine regression tests: one group per fixed bug. Run with: node --test tests/v13-engines.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { readFileSync } = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');

function loadEngine(file, extra = {}) {
  let stored = null;
  const sandbox = {
    console,
    window: {},
    localStorage: { getItem: () => stored, setItem: (_k, v) => { stored = String(v); }, removeItem: () => { stored = null; } },
    ...extra
  };
  vm.createContext(sandbox);
  vm.runInContext(read(file), sandbox);
  return sandbox;
}

const outputPredictionDB = vm.runInNewContext(`${read('data/outputPredictionDB.js')}; outputPredictionDB`);
const topicsDB = vm.runInNewContext(`${read('data/topicsDB.js')}; TOPICS_DB`);
const knowledgeBase = require('../data/knowledgeBase.js');
const { analyzeCodeLogic } = require('../src/engines/logicAnalyzerEngine.js');

// ---------- bug 1 and 2: output prediction ----------

test('bug 1: cond-switch-1 answer is what gcc prints ("Two Three", with a space)', () => {
  const q = outputPredictionDB.find((item) => item.id === 'cond-switch-1');
  assert.equal(q.answer, 'Two Three'); // verified with gcc in unslop-review/fix-engines/verify-predictions.cjs
  const engine = loadEngine('src/engines/outputPredictionEngine.js');
  assert.equal(engine.checkOutputAnswer('Two Three', q.answer).correct, true);
  assert.equal(engine.checkOutputAnswer('TwoThree', q.answer).correct, false, 'removing the space is a different output');
});

test('bug 2: whitespace runs collapse to one space and are never removed', () => {
  const engine = loadEngine('src/engines/outputPredictionEngine.js');
  assert.equal(engine.normalizeOutput('  1 \n\n 2\t 3  '), '1 2 3');
  assert.notEqual(engine.normalizeOutput('1 2 3'), engine.normalizeOutput('123'));
  assert.equal(engine.checkOutputAnswer('Two   Three', 'Two Three').correct, true);
  assert.equal(engine.checkOutputAnswer('two three', 'Two Three').correct, false, 'capital letters matter');
  assert.match(read('src/engines/outputPredictionEngine.js'), /Runs of spaces and line breaks count as one space, and capital letters matter/);
});

// ---------- bug 3: adaptive mastery ----------

test('bug 3: mastery is recoverable after many old mistakes, and old saved state still loads', () => {
  const stored = JSON.stringify({ loops: { correct: 3, wrong: 4, streak: 0, mastered: false } });
  const ctx = loadEngine('src/engines/adaptivePracticeEngine.js', { hasTopic: () => true });
  ctx.localStorage.setItem('codeflow_adaptive_state', stored);
  const engine = vm.runInContext('AdaptiveEngine', ctx);
  engine.loadState();
  assert.equal(engine.learningState.loops.wrong, 4, 'saved counters are kept');

  for (let i = 0; i < 9; i += 1) engine.recordAnswer('loops', true);
  assert.equal(engine.isTopicMastered('loops'), false, '9 in a row with 4 old misses is not yet mastery');
  engine.recordAnswer('loops', true);
  assert.equal(engine.isTopicMastered('loops'), true, '10 in a row recovers mastery');

  const fresh = vm.runInContext('AdaptiveEngine', loadEngine('src/engines/adaptivePracticeEngine.js', { hasTopic: () => true }));
  fresh.learningState = {};
  for (let i = 0; i < 5; i += 1) fresh.recordAnswer('arrays', true);
  assert.equal(fresh.isTopicMastered('arrays'), true, 'a clean topic still masters after 5');
  fresh.recordAnswer('strings', false); fresh.recordAnswer('strings', false);
  for (let i = 0; i < 5; i += 1) fresh.recordAnswer('strings', true);
  assert.equal(fresh.isTopicMastered('strings'), false, 'two misses and only 5 in a row is not enough');
  for (let i = 0; i < 18; i += 1) fresh.recordAnswer('pointers', i === 0 || i === 1 ? false : true);
  assert.equal(fresh.isTopicMastered('pointers'), true, '16 right in a row after 2 misses');
});

// ---------- bug 4: Challenge Path stage 1 ----------

test('bug 4: stage 1 accepts "Exit the loop" after the false condition and counts no wrong step', () => {
  const engine = loadEngine('src/engines/logicQuestEngine.js');
  const state = engine.beginExecution('loops-1');
  assert.equal(engine.applyExecutionAction(state, 'exit').ok, false, 'exit before the condition is still wrong');
  const results = [];
  const step = (action) => { const r = engine.applyExecutionAction(state, action); results.push([action, r.ok]); return r; };
  for (let i = 0; i < 3; i += 1) ['check', 'body', 'increment'].forEach(step);
  const last = step('check');
  assert.match(last.message, /exit the loop/i, 'the app asks for the exit step');
  assert.equal(step('exit').ok, true);
  assert.equal(step('body').ok, false, 'running the body after leaving is wrong');
  const done = step('finish');
  assert.deepEqual([done.ok, done.finished, done.success, state.output], [true, true, true, '***']);
  assert.deepEqual(results.filter(([, ok]) => !ok), [['body', false]], 'only the deliberate wrong step failed');
});

test('bug 4b: the path shows unlocked stages and one quiet line for the locked ones', () => {
  const { LOGIC_QUEST_LEVELS, LOGIC_QUEST_MAP } = require('../data/logicQuestDB.js');
  const host = { innerHTML: '', querySelector: () => null };
  const ctx = loadEngine('src/engines/logicQuestEngine.js', {
    LOGIC_QUEST_LEVELS, LOGIC_QUEST_MAP,
    document: { getElementById: (id) => (id === 'game-content' ? host : null) },
    emptyState: (title) => `EMPTY ${title}`,
    escapeHtml: (s) => String(s)
  });
  ctx.renderLogicQuestMap();
  assert.match(host.innerHTML, /Challenge Path/);
  assert.match(host.innerHTML, /Stage 1 of 12/);
  assert.match(host.innerHTML, /Stages 2 to 12 unlock in order/);
  assert.equal((host.innerHTML.match(/class="quest-step /g) || []).length, 1, 'only the current stage is a row');
  assert.doesNotMatch(host.innerHTML, /to unlock<\/span>/, 'no repeated "Finish ... to unlock" rows');
  assert.doesNotMatch(host.innerHTML, /Logic Quest|boss|Boss/i);
  assert.equal(LOGIC_QUEST_LEVELS.filter((l) => /boss/i.test(l.name)).length, 0);
});

// ---------- bug 5: code structure analyzer ----------

const kinds = (code) => analyzeCodeLogic(code, 'c').nodes.map((n) => n.label);

test('bug 5: compact one-line code is split into statements with real nesting', () => {
  const r = analyzeCodeLogic('for(int i=0;i<3;i++){ if(i==1){ printf("x"); } }', 'c');
  assert.deepEqual(r.nodes.map((n) => [n.label, n.depth]), [['Program Start', 0], ['For Loop', 0], ['If Statement', 1], ['printf', 2], ['Program End', 0]]);
});

test('bug 5: compound assignments and lines containing == are found', () => {
  assert.deepEqual(kinds('x += 2;\ny <<= 1;\nz = a == b;').slice(1, -1), ['x +=', 'y <<=', 'z =']);
  assert.deepEqual(kinds('if (a == b) c = 1;').slice(1, -1), ['If Statement', 'c =']);
  assert.deepEqual(kinds('if (x == 1) printf("one");\nelse printf("other");').slice(1, -1), ['If Statement', 'printf', 'Else', 'printf']);
});

test('bug 5: switch, case and do-while statements', () => {
  assert.deepEqual(kinds('switch(x){ case 1: printf("a"); break; default: printf("b"); }').slice(1, -1),
    ['Switch', 'Case 1', 'printf', 'Break', 'Default case', 'printf']);
  assert.deepEqual(kinds('do {\n  i++;\n} while (i < 3);').slice(1, -1), ['Do-While Loop', 'i++', 'Do-While Condition']);
  assert.deepEqual(kinds('while (x) { x--; }').slice(1, -1), ['While Loop', 'x--']);
});

test('bug 5: function definitions with unsigned int, static int and int * return types', () => {
  const r = kinds('unsigned int add(unsigned a, unsigned b) { return a + b; }\nstatic int helper(void) { return 1; }\nint *make(int n) { return 0; }');
  assert.deepEqual(r.filter((l) => l.startsWith('Function')), ['Function: add', 'Function: helper', 'Function: make']);
  assert.deepEqual(kinds('int main(void) { return 0; }').slice(1, 2), ['Function: main']);
});

test('bug 5: strings and comments are not scanned, initialisers stay one statement', () => {
  assert.deepEqual(kinds('printf("a; b { c }"); // x = 1;').slice(1, -1), ['printf']);
  assert.deepEqual(kinds('#include <stdio.h>\nint a[3] = {1, 2, 3};').slice(1, -1), ['a[3] =']);
});

test('bug 5: plain English is reported as not C code, not as "3 nodes"', () => {
  const r = analyzeCodeLogic('This is just a normal sentence about my day. It was a good day; nothing happened.', 'c');
  assert.equal(r.notCode, true);
  assert.match(r.message, /does not look like C code/);
  assert.deepEqual(r.nodes, []);
  assert.equal(r.error, undefined);
  assert.equal(analyzeCodeLogic('x = 1;', 'c').notCode, undefined, 'a real statement is still analysed');
  assert.equal(analyzeCodeLogic('x'.repeat(10001), 'c').error.includes('too long'), true);
});

// ---------- bug 6: analyzer UI ----------

test('bug 6: the analyzer UI drops maxlength, shows the over-limit state and has no filler line', () => {
  const src = read('src/ui/logicRenderer.js');
  assert.match(src, /removeAttribute\('maxlength'\)/);
  assert.match(src, /over the limit, too long to analyze/);
  assert.doesNotMatch(src, /Results will appear here/);
  assert.match(src, /analysis\.notCode/);
  assert.doesNotMatch(src, /Analyze code/);
});

// ---------- bug 7: study assistant ----------

test('bug 7: loop, flow-control, array and function questions get their own accurate entry', () => {
  const ask = (q) => knowledgeBase.getResponse(q);
  assert.match(ask('explain for loop'), /^A for loop repeats a block/);
  assert.match(ask('What is a while loop?'), /^A while loop repeats its body/);
  assert.match(ask('explain do while loop'), /^A do-while loop runs its body first/);
  assert.match(ask('break and continue'), /^break leaves the nearest enclosing loop/);
  assert.match(ask('continue'), /^break leaves the nearest/);
  assert.match(ask('switch statement'), /fall(s)? through/);
  assert.match(ask('if else'), /else if chains/);
  assert.match(ask('how do arrays work in C'), /fixed-size run of elements/);
  assert.match(ask('explain functions in c'), /return type, a name, parameters/);
});

test('bug 7: the most specific topic wins in a long message, and fallbacks are unchanged', () => {
  const ask = (q) => knowledgeBase.getResponse(q);
  const long = 'Hello, thanks for the help earlier! I am confused about how the for loop works in C, why the counter starts at zero and what the semicolons in the parentheses mean';
  assert.match(ask(long), /^A for loop repeats a block/);
  assert.match(ask('for loop versus while loop, I keep mixing up the while loop condition'), /./);
  assert.ok(Object.values(knowledgeBase.subjects.javascript.responses).flat().includes(ask('javascript functions')), 'a named language still gets its own entry');
  assert.match(ask('qwerty zzz'), /HTML, CSS and JavaScript/, 'no match keeps the honest fallback');
  assert.doesNotMatch(ask('explain for loop'), /^C programming focuses/);
});

// ---------- bug 8: authored walkthroughs ----------

const WALKTHROUGH_FIXTURES = {"c-basics":{"stdin":"","stdout":"Hello, World!\n"},"variables":{"stdin":"","stdout":"Age: 20\nHeight: 5.9\nGrade: A\n"},"data-types":{"stdin":"","stdout":"Size of int: 4 bytes\nSize of float: 4 bytes\nSize of char: 1 bytes\nSize of double: 8 bytes\n"},"operators":{"stdin":"","stdout":"a + b = 13\na - b = 7\na * b = 30\na / b = 3\na % b = 1\n"},"input-output":{"stdin":"John\n25\n","stdout":"Enter your name: Enter your age: Hello John, you are 25 years old!\n"},"conditionals":{"stdin":"","stdout":"Grade: B\n"},"switch-case":{"stdin":"","stdout":"Wednesday\n"},"loops":{"stdin":"","stdout":"1 2 3 4 5 \n1 2 3 4 5 "},"nested-loops":{"stdin":"","stdout":"1 2 3 \n2 4 6 \n3 6 9 \n"},"functions":{"stdin":"","stdout":"Sum: 8\n"},"recursion":{"stdin":"","stdout":"5! = 120\n"},"arrays":{"stdin":"","stdout":"Marks: 85 92 78 96 88 \nAverage: 87.80\n"},"multidimensional-arrays":{"stdin":"","stdout":"Matrix:\n1 2 3 \n4 5 6 \n7 8 9 \n"},"string-basics":{"stdin":"","stdout":"Name: John\nLength: 4\nCopy: John\n"},"string-functions":{"stdin":"","stdout":"Concatenated: Hello World\nStrings are equal\n"},"pointers":{"stdin":"","stdout":"x = 10\nAddress of x = 0xADDR\nptr = 0xADDR\n*ptr = 10\nAfter change: x = 20\n"},"pointer-arithmetic":{"stdin":"","stdout":"Using pointer arithmetic:\narr[0] = 10 (address: 0xADDR)\narr[1] = 20 (address: 0xADDR)\narr[2] = 30 (address: 0xADDR)\narr[3] = 40 (address: 0xADDR)\narr[4] = 50 (address: 0xADDR)\n"},"pointers-and-arrays":{"stdin":"","stdout":"1 2 3 4 5 \n"},"pointer-functions":{"stdin":"","stdout":"5 + 3 = 8\n5 - 3 = 2\n"},"structures":{"stdin":"","stdout":"Name: John\nRoll No: 101\nMarks: 85.50\n"},"nested-structures":{"stdin":"","stdout":"Employee: Alice (ID: 1001)\nAddress: Main St, NYC - 10001\n"},"array-of-structures":{"stdin":"","stdout":"Book 1: C Programming by Dennis Ritchie ($45.50)\nBook 2: Data Structures by Robert Sedgewick ($55.75)\n"},"unions":{"stdin":"","stdout":"data.i = 10\ndata.f = 3.14\ndata.str = Hello\n"},"file-basics":{"stdin":"","stdout":"Data written to file\n"},"file-read-write":{"stdin":"","stdout":"File contents:\n1\n2\n3\n4\n5\n"},"file-functions":{"stdin":"","stdout":"File contents: Hi!\n"},"dynamic-memory":{"stdin":"","stdout":"1 2 3 4 5 \n"},"bitwise-operators":{"stdin":"","stdout":"a = 12 (binary: 1100)\nb = 10 (binary: 1010)\na & b = 8 (1000)\na | b = 14 (1110)\na ^ b = 6 (0110)\na << 1 = 24 (11000)\na >> 1 = 6 (0110)\n"},"fibonacci-iterative":{"stdin":"5\n","stdout":"Enter number of terms: Fibonacci Series: 0 1 1 2 3 "},"fibonacci-recursive":{"stdin":"4\n","stdout":"Enter n: Fibonacci(4) = 3\n"},"factorial-iterative":{"stdin":"5\n","stdout":"Enter n: 5! = 120\n"},"factorial-recursive":{"stdin":"4\n","stdout":"Enter n: 4! = 24\n"},"prime-check":{"stdin":"17\n","stdout":"Enter number: 17 is prime\n"},"palindrome-number":{"stdin":"121\n","stdout":"Enter number: 121 is palindrome\n"},"palindrome-string":{"stdin":"radar\n","stdout":"Enter string: radar is palindrome\n"},"armstrong-number":{"stdin":"153\n","stdout":"Enter number: 153 is Armstrong number\n"},"sum-of-digits":{"stdin":"123\n","stdout":"Enter number: Sum of digits: 6\n"},"reverse-number":{"stdin":"123\n","stdout":"Enter number: Reversed number: 321\n"},"matrix-addition":{"stdin":"2 2\n1 2\n3 4\n5 6\n7 8\n","stdout":"Enter rows and columns: Enter first matrix:\nEnter second matrix:\nSum matrix:\n6 8 \n10 12 \n"},"matrix-multiplication":{"stdin":"2 2\n2 2\n1 2\n3 4\n5 6\n7 8\n","stdout":"Enter dimensions of first matrix: Enter dimensions of second matrix: Enter first matrix:\nEnter second matrix:\nProduct matrix:\n19 22 \n43 50 \n"},"linear-search":{"stdin":"","stdout":"Element found at index 2\n"},"binary-search":{"stdin":"","stdout":"Element found at index 2\n"},"bubble-sort":{"stdin":"","stdout":"Original array: 64 34 25 12 22 \nSorted array: 12 22 25 34 64 "},"selection-sort":{"stdin":"","stdout":"Original array: 64 25 12 22 11 \nSorted array: 11 12 22 25 64 "},"string-reverse":{"stdin":"hello\n","stdout":"Enter string: Original: hello\nReversed: olleh\n"},"vowel-count":{"stdin":"hello\n","stdout":"Enter string: Number of vowels: 2\n"},"gcd-recursion":{"stdin":"48 18\n","stdout":"Enter two numbers: GCD of 48 and 18 is 6\n"},"power-function":{"stdin":"2 3\n","stdout":"Enter base and exponent: 2^3 = 8\n"},"pointer-swap":{"stdin":"","stdout":"Before swap: x=10, y=20\nAfter swap: x=20, y=10\n"},"array-sum-pointer":{"stdin":"","stdout":"Sum of array elements: 15\n"},"student-struct":{"stdin":"Alice\n1\n90.5\nBob\n2\n80\nCarol\n3\n72.25\n","stdout":"Enter details for student 1:\nName: Roll No: Marks: Enter details for student 2:\nName: Roll No: Marks: Enter details for student 3:\nName: Roll No: Marks: \nStudent Details:\nName: Alice, Roll: 1, Marks: 90.50, Grade: A\nName: Bob, Roll: 2, Marks: 80.00, Grade: B\nName: Carol, Roll: 3, Marks: 72.25, Grade: C\n"},"file-read-write-program":{"stdin":"John\n101\n85.50\n","stdout":"Data from file:\nName: John, Roll: 101, Marks: 85.50\n"},"star-pattern":{"stdin":"","stdout":"Right Triangle:\n* \n* * \n* * * \n* * * * \n* * * * * \n\nInverted Right Triangle:\n* * * * * \n* * * * \n* * * \n* * \n* \n"}};
const mask = (s) => String(s).replace(/0x[0-9a-fA-F]+/g, '0xADDR');

test('bug 8: every authored walkthrough ends with the real gcc output (fixtures recorded with WSL gcc)', () => {
  const authored = Object.entries(topicsDB).filter(([, t]) => t.subject === 'c' && t.visualizationSteps.length);
  assert.ok(authored.length >= 53);
  for (const [key, topic] of authored) {
    assert.ok(WALKTHROUGH_FIXTURES[key], `${key} has a recorded gcc fixture`);
    assert.equal(mask(topic.visualizationSteps.at(-1).stdout), WALKTHROUGH_FIXTURES[key].stdout, `${key} final output`);
  }
  assert.ok(topicsDB['data-types'].visualizationSteps.length > 0, 'data-types now has a walkthrough');
});

test('bug 8: bubble sort keeps arr, i and j and shows each swap on the swap line', () => {
  const steps = topicsDB['bubble-sort'].visualizationSteps;
  const code = topicsDB['bubble-sort'].code.split('\n');
  steps.forEach((s, n) => assert.ok(s.variables.arr, `step ${n + 1} still shows arr`));
  const passes = steps.filter((s) => 'j' in s.variables);
  assert.equal(passes.length, 10, 'n=5 gives 4+3+2+1 comparisons');
  passes.forEach((s) => assert.ok('i' in s.variables, 'i travels with j'));

  const a = [64, 34, 25, 12, 22];
  passes.forEach((s, n) => {
    const i = Number(s.variables.i), j = Number(s.variables.j);
    const swapped = a[j] > a[j + 1];
    if (swapped) [a[j], a[j + 1]] = [a[j + 1], a[j]];
    assert.equal(s.variables.arr, `[${a.join(',')}]`, `comparison ${n + 1} shows the array after it`);
    assert.match(code[s.line - 1], swapped ? /arr\[j\+1\] = temp/ : /if \(arr\[j\] > arr\[j\+1\]\)/, `comparison ${n + 1} highlights the matching line`);
    assert.ok(i >= 0 && j >= 0);
  });
  assert.equal(steps.at(-1).variables.arr, '[12,22,25,34,64]');
  // output only grows on a printf line, never while the highlight is inside the sort
  steps.forEach((s, n) => {
    if (n && s.stdout !== steps[n - 1].stdout) assert.match(code[s.line - 1], /printf/, `step ${n + 1} prints on a printf line`);
  });
  assert.equal(steps[0].stdout, '', 'nothing is printed at the declaration line');
});

test('bug 8: star-pattern, student-struct and data-types print only on printf or scanf lines and end with the full output', () => {
  for (const key of ['star-pattern', 'student-struct', 'data-types']) {
    const steps = topicsDB[key].visualizationSteps;
    const code = topicsDB[key].code.split('\n');
    steps.forEach((s, n) => {
      if (n && s.stdout !== steps[n - 1].stdout) assert.match(code[s.line - 1], /printf|scanf/, `${key} step ${n + 1}`);
      assert.ok(s.stdout.startsWith(n ? steps[n - 1].stdout : ''), `${key} output only grows`);
    });
  }
  assert.match(topicsDB['star-pattern'].visualizationSteps.at(-1).stdout, /Inverted Right Triangle:\n\* \* \* \* \* \n\* \* \* \* \n\* \* \* \n\* \* \n\* \n$/);
  assert.match(topicsDB['student-struct'].visualizationSteps.at(-1).stdout, /Student Details:\nName: Alice, Roll: 1, Marks: 90\.50, Grade: A\n/);
  assert.equal(topicsDB['data-types'].visualizationSteps.at(-1).stdout, 'Size of int: 4 bytes\nSize of float: 4 bytes\nSize of char: 1 bytes\nSize of double: 8 bytes\n');
});

// ---------- v1.3 renames ----------

test('v1.3 renames: Predict the Output and Challenge Path wording', () => {
  const predict = read('src/engines/outputPredictionEngine.js');
  assert.match(predict, />Predict the Output</);
  assert.match(predict, />Show output</);
  assert.match(predict, /Try mixed questions/);
  assert.doesNotMatch(predict, /Practise|Reveal actual output/);
  const quest = read('src/engines/logicQuestEngine.js');
  assert.match(quest, /Choose each step/);
  assert.match(quest, /Predict the output/);
  assert.doesNotMatch(quest, /Logic Quest|Final boss|Prediction challenge|Execution challenge/);
});
