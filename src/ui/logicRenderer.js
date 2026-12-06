// ============================================
// LOGIC ANALYZER SCREEN
// ============================================

const ANALYZER_LIMIT = 10000;

const ANALYZER_SAMPLES = {
  c: {
    label: 'C',
    language: 'c',
    code: `#include <stdio.h>

int main() {
    int x = 5;
    int y = 10;
    int sum = x + y;

    printf("Sum: %d\\n", sum);
    return 0;
}`
  },
  javascript: {
    label: 'JavaScript',
    language: 'javascript',
    code: `function total(items) {
  let sum = 0;
  for (const item of items) {
    if (item.price > 0) {
      sum += item.price;
    }
  }
  return sum;
}

console.log(total([{ price: 3 }, { price: 4 }]));`
  },
  css: {
    label: 'CSS',
    language: 'css',
    code: `.card {
  display: flex;
  gap: 1rem;
  padding: 1rem;
}

.card:hover {
  background: #1c2026;
}`
  }
};

let analyzerBound = false;

function updateAnalyzerCount() {
  const codeInput = document.getElementById('analyzer-code');
  const count = document.getElementById('analyzer-count');
  if (!codeInput || !count) return;
  count.textContent = codeInput.value.length.toLocaleString();
  const length = codeInput.value.length;
  count.parentElement.classList.toggle('is-near-limit', length >= ANALYZER_LIMIT * 0.9);
  // Over the limit is stated next to the counter; Analyze then shows the full message.
  let over = document.getElementById('analyzer-over');
  if (!over) {
    over = document.createElement('span');
    over.id = 'analyzer-over';
    count.parentElement.appendChild(over);
  }
  over.textContent = length > ANALYZER_LIMIT ? ` - ${(length - ANALYZER_LIMIT).toLocaleString()} over the limit, too long to analyze` : '';
}

// Shown before the first run: say what happens and offer examples instead of an empty panel.
function analyzerEmptyMarkup() {
  return `
    <div class="analyzer-empty">
      <p class="muted">Press Show structure, or start from an example. You get the structure that was detected, and a list of what it did not look at.</p>
      <div class="button-row">
        ${Object.keys(ANALYZER_SAMPLES).map((key) => `<button class="stitch-btn secondary" data-analyzer-sample="${key}">${ANALYZER_SAMPLES[key].label} example</button>`).join('')}
      </div>
    </div>`;
}

// Counts per kind, derived from the nodes the engine returned and nothing else.
const ANALYZER_TALLY = {
  function: ['function', 'functions'], 'loop-start': ['loop', 'loops'], condition: ['decision', 'decisions'],
  output: ['output', 'outputs'], input: ['input', 'inputs'], return: ['return', 'returns'],
  element: ['element', 'elements'], rule: ['rule', 'rules'], property: ['property', 'properties'],
  dom: ['DOM call', 'DOM calls'], event: ['event', 'events']
};

function analyzerTallyMarkup(nodes) {
  const counts = {};
  nodes.forEach((node) => { if (ANALYZER_TALLY[node.type]) counts[node.type] = (counts[node.type] || 0) + 1; });
  const items = Object.keys(counts).map((type) => `<li><strong>${counts[type]}</strong> ${ANALYZER_TALLY[type][counts[type] === 1 ? 0 : 1]}</li>`);
  return items.length ? `<ul class="analysis-tally" aria-label="Detected by kind">${items.join('')}</ul>` : '';
}

const ANALYZER_NOT_CHECKED = [
  'Syntax and type errors, or whether the code compiles',
  'What values variables hold when the code runs, and what it prints',
  'Bugs, performance and style'
];

function loadAnalyzerSample(key) {
  const sample = ANALYZER_SAMPLES[key];
  const codeInput = document.getElementById('analyzer-code');
  const languageSelect = document.getElementById('analyzer-language');
  if (!sample || !codeInput || !languageSelect) return;
  codeInput.value = sample.code;
  languageSelect.value = sample.language;
  updateAnalyzerCount();
  analyzeCode();
}

function renderLogicAnalyzer() {
  const codeInput = document.getElementById('analyzer-code');
  const languageSelect = document.getElementById('analyzer-language');
  const results = document.getElementById('analyzer-results');
  if (!codeInput || !languageSelect || !results) return;
  // The limit is enforced with a visible message; a maxlength would cut long pastes silently.
  codeInput.removeAttribute('maxlength');

  if (!codeInput.value.trim()) {
    codeInput.value = ANALYZER_SAMPLES.c.code;
    languageSelect.value = 'c';
    results.innerHTML = analyzerEmptyMarkup();
  } else if (!results.childElementCount) {
    results.innerHTML = analyzerEmptyMarkup();
  }
  updateAnalyzerCount();

  if (!analyzerBound) {
    analyzerBound = true;
    document.getElementById('analyze-btn')?.addEventListener('click', analyzeCode);
    codeInput.addEventListener('input', updateAnalyzerCount);
    codeInput.addEventListener('keydown', (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') analyzeCode();
    });
    results.addEventListener('click', (event) => {
      const button = event.target.closest('[data-analyzer-sample]');
      if (button) loadAnalyzerSample(button.getAttribute('data-analyzer-sample'));
    });
  }
}

function analyzerFallbackHtml(message) {
  return `<div class="callout"><strong>Code Structure unavailable.</strong> ${escapeHtml(message)}</div>`;
}

function analyzeCode() {
  const codeInput = document.getElementById('analyzer-code');
  const languageSelect = document.getElementById('analyzer-language');
  const results = document.getElementById('analyzer-results');
  if (!codeInput || !languageSelect || !results) return;

  const code = codeInput.value;
  const language = languageSelect.value;

  if (!code.trim()) {
    results.innerHTML = '<div class="feedback bad"><strong>Nothing to show</strong>Paste some code first.</div>';
    return;
  }

  if (typeof analyzeCodeLogic !== 'function') {
    results.innerHTML = analyzerFallbackHtml('The Code Structure engine did not load.');
    return;
  }

  let analysis;
  try {
    analysis = analyzeCodeLogic(code, language);
  } catch (error) {
    console.error('[analyzer] failed:', error);
    results.innerHTML = '<div class="feedback bad"><strong>Structure error</strong>The structure view could not process this input.</div>';
    return;
  }

  if (!analysis) {
    results.innerHTML = analyzerFallbackHtml('No analysis was returned.');
    return;
  }

  if (analysis.error) {
    results.innerHTML = `<div class="feedback bad"><strong>Could not show structure</strong>${escapeHtml(analysis.error)}</div>`;
    return;
  }

  if (analysis.notCode) {
    results.innerHTML = `<div class="feedback bad"><strong>Not C code</strong>${escapeHtml(analysis.message)}</div>`;
    return;
  }

  const nodes = Array.isArray(analysis.nodes) ? analysis.nodes : [];

  const languageLabel = languageSelect.options[languageSelect.selectedIndex].text;

  results.innerHTML = `
    <div class="analysis-detected">
      <p class="analysis-summary"><span class="analysis-count">${nodes.length}</span> <span class="analysis-label">Logical nodes detected</span> <span class="faint">in the code, read as ${escapeHtml(languageLabel)}</span></p>
      ${analyzerTallyMarkup(nodes)}
      <div id="analysis-body"></div>
    </div>
    <div class="analysis-scope">
      <h4>Not analyzed</h4>
      <ul>${ANALYZER_NOT_CHECKED.map((item) => `<li>${item}</li>`).join('')}</ul>
    </div>
  `;

  const body = document.getElementById('analysis-body');
  if (typeof renderLogicAnalysis === 'function') {
    renderLogicAnalysis(analysis, 'analysis-body');
  } else if (body) {
    body.innerHTML = '<p class="muted">Detailed rendering is unavailable.</p>';
  }
}
