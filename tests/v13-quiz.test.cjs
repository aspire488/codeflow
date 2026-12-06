// v1.3 quiz coverage: every quiz needs enough questions that a 70% pass mark is not a coin flip.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { readFileSync } = require('node:fs');
const path = require('node:path');

const sandbox = { console };
vm.createContext(sandbox);
['data/topicsDB.js', 'data/quizDB.js'].forEach((file) => {
  vm.runInContext(readFileSync(path.resolve(__dirname, '..', file), 'utf8'), sandbox, { filename: file });
});
const { QUIZ_DB, TOPICS_DB } = vm.runInContext('({ QUIZ_DB, TOPICS_DB })', sandbox);

test('every topic in QUIZ_DB has at least 3 questions', () => {
  Object.entries(QUIZ_DB).forEach(([topic, qs]) => {
    assert.ok(Array.isArray(qs) && qs.length >= 3, `${topic} has ${qs && qs.length} question(s)`);
  });
});

test('every lesson in topicsDB.js has a QUIZ_DB entry, so none falls back to its single topic.quiz question', () => {
  const missing = Object.keys(TOPICS_DB).filter((id) => !Object.prototype.hasOwnProperty.call(QUIZ_DB, id));
  assert.deepEqual(missing, []);
});

test('each question has one valid correct index and distinct, non-empty options', () => {
  Object.entries(QUIZ_DB).forEach(([topic, qs]) => {
    qs.forEach((q, i) => {
      const where = `${topic} #${i + 1}`;
      assert.ok(typeof q.question === 'string' && q.question.trim(), `${where}: question text`);
      assert.ok(Array.isArray(q.options) && q.options.length >= 2, `${where}: options`);
      assert.ok(Number.isInteger(q.correct) && q.correct >= 0 && q.correct < q.options.length, `${where}: correct index ${q.correct}`);
      q.options.forEach((o) => assert.ok(typeof o === 'string' && o.trim(), `${where}: empty option`));
      assert.equal(new Set(q.options).size, q.options.length, `${where}: duplicate options (would give two correct answers)`);
      assert.ok(typeof q.explanation === 'string' && q.explanation.trim(), `${where}: explanation`);
    });
  });
});

test('no duplicate question text within a topic', () => {
  Object.entries(QUIZ_DB).forEach(([topic, qs]) => {
    const texts = qs.map((q) => q.question.trim().toLowerCase());
    assert.equal(new Set(texts).size, texts.length, `${topic} repeats a question`);
  });
});
