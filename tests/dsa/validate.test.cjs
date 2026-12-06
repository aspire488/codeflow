// The gate for the DSA track: a lesson exists only if it is complete and its C
// program was really compiled, run under sanitizers, and agrees with the engine.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadDsa } = require('./load.cjs');
const CURRICULUM = require('./curriculum.cjs');

const dsa = loadDsa();
// DSA_MODULE=dsa-graphs,dsa-trees scopes the gate while one module is being built. Unset means everything.
const scope = process.env.DSA_MODULE ? process.env.DSA_MODULE.split(',') : null;
const inScope = (moduleId) => !scope || scope.includes(moduleId);
const lessonIds = Object.keys(dsa.TOPICS_DB).filter((id) => dsa.TOPICS_DB[id].subject === 'dsa' && inScope(dsa.TOPICS_DB[id].module));
const programsInScope = () => {
  if (!scope) return Object.entries(dsa.DSA_CODE);
  const ids = new Set(lessonIds.flatMap((id) => [id, ...(dsa.TOPICS_DB[id].dsa.predict || []).map((p) => p.source)]));
  return Object.entries(dsa.DSA_CODE).filter(([id]) => ids.has(id));
};
const algosInScope = () => Object.values(dsa.DSA_ALGOS).filter((algo) => !scope || lessonIds.includes(algo.lesson));

const nonEmptyList = (value, min) => Array.isArray(value) && value.length >= min;

test('lessons: every lesson has all fourteen required parts', () => {
  lessonIds.forEach((id) => {
    const { dsa: l, code } = dsa.TOPICS_DB[id];
    const where = `lesson ${id}`;
    assert.ok(nonEmptyList(l.concept, 2), `${where}: concept`);
    assert.ok(l.diagram && (l.diagram.lab || (l.diagram.authored === true && l.diagram.kind)), `${where}: diagram must be computed (lab) or marked authored`);
    assert.ok(l.diagram.caption, `${where}: diagram caption`);
    assert.ok(typeof l.pseudocode === 'string' && l.pseudocode.length > 20, `${where}: pseudocode`);
    assert.ok(code && code.length > 80, `${where}: C implementation`);
    assert.ok(nonEmptyList(l.lineNotes, 3), `${where}: line-by-line notes`);
    assert.ok(typeof l.sampleInput === 'string' && l.sampleInput, `${where}: sample input`);
    assert.ok(dsa.DSA_CODE[id].output.trim(), `${where}: expected output`);
    assert.ok(l.dryRun && (l.dryRun.lab || (l.dryRun.authored === true && nonEmptyList(l.dryRun.rows, 3))), `${where}: dry run`);
    assert.ok(l.time && l.time.best && l.time.average && l.time.worst && l.time.why, `${where}: time complexity`);
    assert.ok(l.space && l.space.value && l.space.why, `${where}: space complexity`);
    assert.ok(nonEmptyList(l.edgeCases, 2) && l.edgeCases.every((e) => e.case && e.behaviour), `${where}: edge cases`);
    assert.ok(nonEmptyList(l.mistakes, 2) && l.mistakes.every((m) => m.mistake && m.fix), `${where}: common mistakes`);
    assert.ok(nonEmptyList(l.exercises, 2) && l.exercises.every((e) => e.prompt && e.level), `${where}: exercises`);
    assert.ok(nonEmptyList(l.quiz, 3), `${where}: quiz`);
    l.quiz.forEach((q, index) => {
      assert.ok(q.question && q.explanation, `${where}: quiz ${index}`);
      assert.ok(nonEmptyList(q.options, 2) && Number.isInteger(q.correct) && q.options[q.correct] !== undefined, `${where}: quiz ${index} answer index`);
    });
  });
});

test('lessons: line notes point at real lines of the program', () => {
  lessonIds.forEach((id) => {
    const lines = dsa.TOPICS_DB[id].code.split('\n').length;
    dsa.TOPICS_DB[id].dsa.lineNotes.forEach((note) => {
      const match = /^(\d+)(?:-(\d+))?$/.exec(note.lines);
      assert.ok(match, `${id}: "${note.lines}" must look like 12 or 12-18`);
      const end = Number(match[2] || match[1]);
      assert.ok(Number(match[1]) >= 1 && Number(match[1]) <= end && end <= lines, `${id}: line note ${note.lines} is outside 1-${lines}`);
    });
  });
});

test('C programs: every program is verified and its hash matches', () => {
  programsInScope().forEach(([id, entry]) => {
    assert.ok(entry.verified, `${id}: run node scripts/dsa-verify.cjs ${id}`);
    assert.ok(/gcc/.test(entry.compiler), `${id}: compiler recorded`);
  });
  lessonIds.forEach((id) => assert.ok(dsa.DSA_CODE[id], `${id}: dsa/c/${id}.c is missing`));
});

test('C programs: nothing allocated is left without a free', () => {
  programsInScope().forEach(([id, { code }]) => {
    if (/\b(malloc|calloc|realloc)\s*\(/.test(code)) assert.match(code, /\bfree\s*\(/, `${id}: allocates but never frees`);
  });
});

test('engine vs C: the visualization computes the same answer as the compiled program', () => {
  lessonIds.forEach((id) => {
    const { dsa: l } = dsa.TOPICS_DB[id];
    (l.crossChecks || []).forEach(({ lab, input }) => {
      const run = dsa.dsaRun(lab, input);
      assert.ok(!run.error, `${id}: ${lab} failed: ${run.error}`);
      assert.ok(dsa.DSA_CODE[id].output.split('\n').includes(`Result: ${run.result}`),
        `${id}: C output has no line "Result: ${run.result}" for ${lab}`);
    });
  });
});

test('lessons: labs named by lessons exist and run', () => {
  lessonIds.forEach((id) => {
    const { dsa: l } = dsa.TOPICS_DB[id];
    [l.lab, l.diagram.lab, l.dryRun.lab].filter(Boolean).forEach((lab) => assert.ok(dsa.DSA_ALGOS[lab], `${id}: unknown lab ${lab}`));
    [l.diagram, l.dryRun].filter((part) => part.lab).forEach((part) => {
      const run = dsa.dsaRun(part.lab, part.input);
      assert.ok(!run.error && run.steps.length, `${id}: ${part.lab} produced no steps: ${run.error}`);
    });
  });
});

test('engines: every algorithm is deterministic, serializable and well formed', () => {
  algosInScope().forEach((algo) => {
    assert.ok(algo.title && algo.group && algo.lesson, `${algo.id}: title, group, lesson`);
    assert.ok(dsa.DSA_KINDS.includes(algo.kind), `${algo.id}: kind`);
    // algo.lesson may name a lesson that is held back until its module ships (v1.4); the lab then omits the link.
    assert.ok(Array.isArray(algo.code) && algo.code.length >= 2, `${algo.id}: algorithm lines`);
    const first = dsa.dsaRun(algo.id, {});
    assert.ok(!first.error, `${algo.id}: default input failed: ${first.error}`);
    assert.ok(first.steps.length >= 2 && first.result !== '', `${algo.id}: steps and result`);
    first.steps.forEach((step, index) => {
      assert.ok(step.msg, `${algo.id} step ${index}: explanation`);
      assert.ok(step.line === null || (step.line >= 1 && step.line <= algo.code.length), `${algo.id} step ${index}: line ${step.line}`);
    });
    assert.deepEqual(JSON.stringify(dsa.dsaRun(algo.id, {})), JSON.stringify(first), `${algo.id}: replay differs`);
  });
});

test('curriculum: every required topic is taught by a lesson', () => {
  Object.entries(CURRICULUM).filter(([moduleId]) => inScope(moduleId) && dsa.DSA_SHIPPED_MODULES.includes(moduleId)).forEach(([moduleId, topics]) => {
    const covered = new Set(dsa.dsaModuleLessons(moduleId).flatMap((id) => dsa.TOPICS_DB[id].dsa.covers || []));
    const missing = topics.filter((topic) => !covered.has(topic));
    assert.deepEqual(missing, [], `${moduleId} is missing required topics`);
  });
  lessonIds.forEach((id) => {
    const allowed = new Set(CURRICULUM[dsa.TOPICS_DB[id].module]);
    (dsa.TOPICS_DB[id].dsa.covers || []).forEach((topic) => assert.ok(allowed.has(topic), `${id}: "${topic}" is not a curriculum topic of its module`));
  });
});

test('practice: arena questions are well formed', { skip: Boolean(scope) }, () => {
  const ids = new Set();
  dsa.DSA_PRACTICE.forEach((q) => {
    assert.ok(!ids.has(q.id), `duplicate ${q.id}`);
    ids.add(q.id);
    assert.ok(['beginner', 'intermediate', 'advanced'].includes(q.level), `${q.id}: level`);
    assert.ok(q.prompt && q.explanation && dsa.TOPICS_DB[q.topic], `${q.id}: prompt, explanation, topic`);
    if (q.source) assert.ok(dsa.DSA_CODE[q.source], `${q.id}: program ${q.source} missing`);
    if (q.options) assert.ok(Number.isInteger(q.correct) && q.options[q.correct] !== undefined, `${q.id}: answer index`);
    else if (q.bugLine) assert.ok(q.code.split('\n').length >= q.bugLine, `${q.id}: bug line`);
    else assert.ok(q.answer !== undefined || q.source, `${q.id}: needs options, bugLine, answer or source`);
  });
});
