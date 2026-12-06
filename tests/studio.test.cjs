// Pure-logic tests for the studio screens: visualizer trace honesty, Logic Quest persistence and chat input.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { readFileSync } = require('node:fs');
const path = require('node:path');

const progress = (engine) => JSON.parse(vm.runInContext('JSON.stringify(logicQuestProgress)', engine));

function loadEngine(file, extraGlobals = {}) {
  const sandbox = { console, window: {}, localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} }, ...extraGlobals };
  vm.createContext(sandbox);
  vm.runInContext(readFileSync(path.resolve(__dirname, '..', file), 'utf8'), sandbox);
  return sandbox;
}

test('traceLoop refuses bodies with branches, early exits or writes to the loop variable', () => {
  const { traceLoop } = loadEngine('src/engines/visualizationEngine.js');
  const bodies = [
    'if (i % 2 == 0) printf("%d ", i);',
    'if (i > 1) { printf("%d ", i); } else { printf("-"); }',
    'printf("%d ", i); break;',
    'if (i == 2) continue; printf("%d ", i);',
    'printf("%d ", i); return;',
    'switch (i) { case 1: printf("%d ", i); }',
    'printf("%d ", i); goto done;',
    'printf("%d ", i); i++;',
    'i = i + 1; printf("%d ", i);'
  ];
  bodies.forEach((body) => {
    assert.equal(traceLoop(`for (int i = 0; i < 5; i++) { ${body} }`), null, body);
  });
  // The reported case, braces or not.
  assert.equal(traceLoop('for(int i=0;i<5;i++){ if(i%2==0) printf("%d ",i); }'), null);
  assert.equal(traceLoop('for(int i=0;i<5;i++) if(i%2==0) printf("%d ",i);'), null);
});

test('traceLoop still traces plain loops, and keywords inside the printed text are not code', () => {
  const { traceLoop } = loadEngine('src/engines/visualizationEngine.js');
  assert.equal(traceLoop('for (int i = 0; i < 3; i++) { printf("%d ", i); }').output, '0 1 2 ');
  assert.equal(traceLoop('for (int i = 0; i < 2; i++) { printf("if %d, ", i); }').output, 'if 0, if 1, ');
  assert.equal(traceLoop('for (int i = 0; i != 3; i++) { printf("%d", i); }').output, '012', 'a comparison is not a write');
});

test('dsa topics are not offered by the visualizer and unknown keys fall back to a real topic', () => {
  const TOPICS_DB = { arrays: { subject: 'dsa', dsa: { lab: 'array-insert' } }, loops: { subject: 'c' }, 'dsa-x': { subject: 'dsa' } };
  const engine = loadEngine('src/engines/visualizationEngine.js', { TOPICS_DB, AppState: { currentTopic: 'dsa-x' }, escapeHtml: String });
  assert.equal(engine.vizIsDsa('arrays'), true);
  assert.equal(engine.vizIsDsa('loops'), false);
  assert.equal(engine.defaultVizTopic(), 'loops', 'a DSA current topic is not used as the default');
  assert.doesNotMatch(engine.vizTopicOptionsMarkup(), /dsa/i);
});

test('logic quest progress resets when another tab removes the key, but survives unavailable storage', () => {
  let stored = JSON.stringify({ completedLevels: ['loops-1'], totalXP: 10, attempts: 1 });
  let throwing = false;
  const localStorage = {
    getItem: () => { if (throwing) throw new Error('blocked'); return stored; },
    setItem: (_, value) => { stored = value; },
    removeItem: () => { stored = null; }
  };
  const engine = loadEngine('src/engines/logicQuestEngine.js', { localStorage });
  engine.loadLogicQuestProgress();
  assert.deepEqual(progress(engine).completedLevels, ['loops-1']);

  throwing = true;
  engine.loadLogicQuestProgress();
  assert.deepEqual(progress(engine).completedLevels, ['loops-1'], 'blocked storage keeps the in-session progress');

  throwing = false;
  stored = null;
  engine.loadLogicQuestProgress();
  assert.deepEqual(progress(engine), { completedLevels: [], totalXP: 0, attempts: 0 });
});

test('logic quest: the decoy action is a counted mistake and finishing is always a success', () => {
  const engine = loadEngine('src/engines/logicQuestEngine.js');
  const state = engine.beginExecution('loops-1');
  assert.equal(engine.applyExecutionAction(state, 'exit').ok, false, 'Exit the loop before evaluating the condition is a mistake');
  for (let i = 0; i < 3; i += 1) ['check', 'body', 'increment'].forEach((action) => engine.applyExecutionAction(state, action));
  engine.applyExecutionAction(state, 'check');
  // v1.3: after the condition is false the app says "leave the loop", so Exit is the correct step.
  assert.equal(engine.applyExecutionAction(state, 'exit').ok, true, 'Exit the loop is accepted once the condition is false');
  const done = engine.applyExecutionAction(state, 'finish');
  assert.deepEqual([done.ok, done.finished, done.success, state.output], [true, true, true, '***']);
});

test('chat: Enter during IME composition does not send', () => {
  const src = readFileSync(path.resolve(__dirname, '..', 'src/ui/chatbotRenderer.js'), 'utf8');
  assert.match(src, /event\.key === 'Enter' && !event\.shiftKey && !event\.isComposing/);
});
