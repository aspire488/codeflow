// Loads the DSA engines and lesson data into a sandbox in index.html order,
// using the code map read directly from dsa/c, so tests run without a browser.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { buildCodeMap } = require('../../scripts/dsa-code-map.cjs');

const root = path.resolve(__dirname, '..', '..');

function loadDsa() {
  const context = { console, Math, JSON };
  vm.createContext(context);
  // The UI files only touch the DOM when called; these two helpers come from other UI files.
  context.escapeHtml = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  context.lessonInlineCode = (v) => context.escapeHtml(v);
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  const wanted = scripts.filter((src) => /^data\/(topicsDB|quizDB|outputPredictionDB)\.js$|^data\/dsa\/|^src\/dsa\/|^src\/ui\/dsa(Lesson|LabRenderer|Views)\.js$/.test(src));
  const code = buildCodeMap({ verifiedOnly: true });
  wanted.forEach((src) => {
    if (src.endsWith('code.generated.js')) {
      vm.runInContext(`const DSA_CODE = ${JSON.stringify(code)};`, context);
      return;
    }
    vm.runInContext(fs.readFileSync(path.join(root, src), 'utf8'), context, { filename: src });
  });
  // Top-level const/class bindings aren't context properties; expose what tests need.
  return vm.runInContext('({ DSA_MODULES, DSA_ALGOS, DSA_KINDS, DSA_PRACTICE, DSA_CODE, TOPICS_DB, QUIZ_DB, outputPredictionDB, dsaRun, dsaParseInput, dsaModuleLessons, dsaAvailableModules, dsaRegisterLessons, DSA_HELD, DSA_SHIPPED_MODULES, dsaRenderView, renderDsaLab, dsaCostCells, dsaGetAlgo, dsaLabLessonLink, dsaLabErrorTarget })', context);
}

// Runs an algorithm and fails loudly on an input error, so tests can't pass on a bad run.
function run(dsa, algoId, input) {
  const output = dsa.dsaRun(algoId, input);
  if (output.error) throw new Error(`${algoId}: ${output.error}`);
  return output;
}

module.exports = { loadDsa, run, root };
