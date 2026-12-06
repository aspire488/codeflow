// DSA track registry. Lessons live in data/dsa/mNN-*.js and register here, so
// the Dashboard, Topic Explorer, Lessons, Quiz Center, Prediction, Adaptive
// Practice and Progress all see DSA as ordinary topics. Counts are always derived.
//
// ponytail: all lesson bodies load eagerly so every screen stays synchronous.
// Split into lazily injected per-module scripts if startup weight becomes a problem.

const DSA_MODULES = [
  { id: 'dsa-foundations', title: 'Foundations', blurb: 'What data structures are, how to measure algorithms, and the C you need.' },
  { id: 'dsa-arrays', title: 'Arrays', blurb: 'Contiguous memory, indexes and what each operation really costs.' },
  { id: 'dsa-linked-lists', title: 'Linked lists', blurb: 'Nodes, pointers and the head and tail changes that catch people out.' },
  { id: 'dsa-stacks', title: 'Stacks', blurb: 'Last in, first out, from array and list versions to expression evaluation.' },
  { id: 'dsa-queues', title: 'Queues', blurb: 'First in, first out, with wraparound, deques and priority queues.' },
  { id: 'dsa-trees', title: 'Trees', blurb: 'Binary trees, BSTs, AVL rotations, heaps and tries.' },
  { id: 'dsa-graphs', title: 'Graphs', blurb: 'Representations, traversals, shortest paths and spanning trees.' },
  { id: 'dsa-searching', title: 'Searching', blurb: 'Linear and binary search, their variations, and hash lookups.' },
  { id: 'dsa-sorting', title: 'Sorting', blurb: 'Ten sorting algorithms with comparisons, swaps, stability and cost.' },
  { id: 'dsa-hashing', title: 'Hashing', blurb: 'Hash functions, collisions, load factor and rehashing.' },
  { id: 'dsa-design', title: 'Algorithm design', blurb: 'Brute force, divide and conquer, greedy, DP and backtracking.' }
];

// v1.3 ships only Foundations. Lessons of other modules are kept in DSA_HELD (still validated by
// tests) but never reach TOPICS_DB, so no screen can list them. Add a module id here in v1.4.
const DSA_SHIPPED_MODULES = ['dsa-foundations'];
const DSA_HELD = {};

// Practice questions held for v1.4 (no screen shows them yet); filled by data/dsa/practice.js.
const DSA_PRACTICE = [];

function dsaCodeEntry(id) {
  return typeof DSA_CODE !== 'undefined' && Object.prototype.hasOwnProperty.call(DSA_CODE, id) ? DSA_CODE[id] : null;
}

function dsaRegisterLessons(moduleId, lessons) {
  if (!DSA_SHIPPED_MODULES.includes(moduleId)) {
    DSA_HELD[moduleId] = (DSA_HELD[moduleId] || []).concat(lessons);
    return;
  }
  lessons.forEach((lesson) => {
    const compiled = dsaCodeEntry(lesson.id);
    TOPICS_DB[lesson.id] = {
      title: lesson.title,
      subject: 'dsa',
      module: moduleId,
      concept: lesson.concept,
      code: compiled ? compiled.code : '',
      explanation: lesson.lineNotes.map((note) => `Lines ${note.lines} - ${note.text}`),
      examTip: lesson.examTip || '',
      practiceQ: lesson.exercises[0] ? lesson.exercises[0].prompt : '',
      quiz: lesson.quiz,
      visualizationSteps: [],
      dsa: lesson
    };
    QUIZ_DB[lesson.id] = lesson.quiz;
    [].concat(lesson.predict || []).forEach((question) => dsaRegisterPrediction(lesson.id, question));
  });
}

// A prediction's code and answer come straight from a compiled program, so the answer is real output.
function dsaRegisterPrediction(topicId, question) {
  const compiled = dsaCodeEntry(question.source);
  if (!compiled) return;
  outputPredictionDB.push({
    id: question.source,
    topic: topicId,
    difficulty: question.difficulty,
    code: compiled.code,
    answer: compiled.output.replace(/\n$/, ''),
    explanation: question.explanation,
    hint: question.hint
  });
}

function dsaModuleLessons(moduleId) {
  return Object.keys(TOPICS_DB).filter((id) => TOPICS_DB[id].module === moduleId);
}

// Modules that have at least one registered lesson, in curriculum order. Screens that list DSA
// modules (topics, quizzes, dashboard) should use this instead of DSA_MODULES.
function dsaAvailableModules() {
  return DSA_MODULES.filter((module) => dsaModuleLessons(module.id).length > 0);
}
