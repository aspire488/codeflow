// DSA engine core. Every algorithm in src/dsa/* is a real implementation that
// records its own state as it runs; a step is never written by hand. The same
// run() backs the lab, lesson dry runs and the unit tests.

const DSA_ALGOS = {};
const DSA_MAX_STEPS = 5000;
// An input problem that belongs to one form field, so the lab can put the message and focus there.
class DsaInputError extends Error {
  constructor(field, message) { super(message); this.field = field; }
}

const DSA_KINDS = ['array', 'list', 'stack', 'queue', 'tree', 'graph', 'buckets', 'table', 'board'];

function dsaRegisterAlgo(algo) {
  DSA_ALGOS[algo.id] = algo;
}

// Records one snapshot per step. Views are deep-copied, so later mutation can't rewrite history.
class DsaTrace {
  constructor(kind) {
    this.kind = kind;
    this.steps = [];
    this.result = '';
  }

  step(msg, view, extra = {}) {
    if (this.steps.length >= DSA_MAX_STEPS) throw new Error(`Stopped after ${DSA_MAX_STEPS} steps. Try a smaller input.`);
    this.steps.push({
      msg,
      line: extra.line === undefined ? null : extra.line,
      view: JSON.parse(JSON.stringify(view)),
      vars: extra.vars ? JSON.parse(JSON.stringify(extra.vars)) : {},
      panels: extra.panels ? JSON.parse(JSON.stringify(extra.panels)) : []
    });
  }

  finish(result) {
    // A blank Result reads as a bug; say what it is.
    this.result = String(result) === '' ? '(empty)' : String(result);
    return { kind: this.kind, steps: this.steps, result: this.result };
  }
}

function dsaParseInts(text) {
  const tokens = String(text).trim().split(/[\s,]+/).filter(Boolean);
  const values = tokens.map(Number);
  const bad = tokens.find((token, index) => !Number.isSafeInteger(values[index]));
  return { values, bad };
}

// Turns raw strings from the input form into typed values, or an { error } a learner can act on.
function dsaParseInput(algo, raw = {}) {
  const parsed = {};
  const fail = (field, error) => ({ error, field: field.key });
  for (const field of algo.inputs || []) {
    const text = raw[field.key] === undefined ? String(field.default) : String(raw[field.key]);
    if (field.type === 'ints') {
      const { values, bad } = dsaParseInts(text);
      if (bad !== undefined) return fail(field, `${field.label}: "${bad}" is not a whole number.`);
      if (field.max && values.length > field.max) return fail(field, `${field.label}: use at most ${field.max} values.`);
      if (field.min && values.length < field.min) return fail(field, `${field.label}: use at least ${field.min} values.`);
      if (values.some((value) => Math.abs(value) > 9999)) return fail(field, `${field.label}: keep values between -9999 and 9999.`);
      parsed[field.key] = values;
    } else if (field.type === 'int') {
      const value = Number(text.trim());
      if (text.trim() === '' || !Number.isSafeInteger(value)) return fail(field, `${field.label}: enter a whole number.`);
      if (field.minValue !== undefined && value < field.minValue) return fail(field, `${field.label}: must be at least ${field.minValue}.`);
      if (field.maxValue !== undefined && value > field.maxValue) return fail(field, `${field.label}: must be at most ${field.maxValue}.`);
      parsed[field.key] = value;
    } else {
      const value = text.trim();
      if (field.pattern && !new RegExp(field.pattern).test(value)) return fail(field, `${field.label}: ${field.patternHelp || 'that format is not supported.'}`);
      if (field.maxLength && value.length > field.maxLength) return fail(field, `${field.label}: use at most ${field.maxLength} characters.`);
      parsed[field.key] = value;
    }
  }
  return { value: parsed };
}

// Parses the input and runs the algorithm. Always returns { steps, result } or { error }.
// Own-property lookup, so ids like __proto__ or constructor are unknown rather than Object.prototype members.
function dsaGetAlgo(algoId) {
  return Object.prototype.hasOwnProperty.call(DSA_ALGOS, algoId) ? DSA_ALGOS[algoId] : null;
}

function dsaRun(algoId, raw) {
  const algo = dsaGetAlgo(algoId);
  if (!algo) return { error: `Unknown visualization: ${algoId}` };
  const input = dsaParseInput(algo, raw);
  if (input.error) return { error: input.error, field: input.field };
  try {
    return algo.run(input.value);
  } catch (error) {
    // Engine errors name their field via DsaInputError; a lab with one input can only mean that one.
    const only = (algo.inputs || []).length === 1 ? algo.inputs[0].key : null;
    return { error: error.message, field: error.field || only };
  }
}
