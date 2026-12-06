// ============================================
// OUTPUT PREDICTION ENGINE
// ============================================

let predictionState = { question: null, answered: false, revealed: false, topicFilter: null, index: 0, attempts: 0 };
// In-memory progress for this visit, and the last question shown so Next never repeats it.
const predictionSession = { answered: 0, firstTry: 0, lastId: null };

// Questions that already paid XP. Kept under its own storage key so it does not
// depend on AppState's sanitiser, which only keeps known fields.
const PREDICTION_XP_KEY = 'codeflow_prediction_xp_awarded';

function predictionXpAwardedIds() {
  try {
    const ids = JSON.parse(localStorage.getItem(PREDICTION_XP_KEY) || '[]');
    return Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : [];
  } catch (_) { return []; }
}

// Decides whether a check earns XP: only a correct, unrevealed first answer per question id.
function predictionXpDecision(questionId, correct, revealed, awardedIds) {
  if (!correct) return { award: false, reason: '' };
  if (revealed) return { award: false, reason: 'No XP: you showed the output first.' };
  if (awardedIds.includes(questionId)) return { award: false, reason: 'No XP: this question already earned XP.' };
  return { award: true, reason: '+5 XP' };
}

// Spaces and line breaks of any length count as one space; capital letters matter.
function normalizeOutput(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(/\s+/g, ' ').trim();
}

function checkOutputAnswer(userAnswer, correctAnswer) {
  if (!userAnswer || !String(userAnswer).trim()) {
    return { correct: false, message: 'Type the output you expect first.' };
  }
  if (normalizeOutput(userAnswer) === normalizeOutput(correctAnswer)) {
    return { correct: true, message: 'Correct. Your prediction matches the actual output.' };
  }
  return { correct: false, message: 'That is not what the program prints. Spaces and line breaks count as one space, and capital letters matter. Edit your prediction and check again, or show the output.' };
}

// Only the questions for this topic. An empty list is a real answer: callers say so instead of showing unrelated code.
function predictionPool(topicFilter) {
  const all = typeof outputPredictionDB !== 'undefined' ? outputPredictionDB : [];
  if (!topicFilter || topicFilter === 'all') return all;
  return all.filter((question) => question.topic === topicFilter);
}

// Never the question just shown, unless it is the only one.
function pickPredictionQuestion(pool, lastId, random = Math.random) {
  const choices = pool.length > 1 ? pool.filter((question) => question.id !== lastId) : pool;
  return choices[Math.floor(random() * choices.length)];
}

// Topics that have questions, in course order where the topic is known.
function predictionTopics() {
  const all = typeof outputPredictionDB !== 'undefined' ? outputPredictionDB : [];
  const order = typeof TOPICS_DB !== 'undefined' ? Object.keys(TOPICS_DB) : [];
  const rank = (id) => (order.indexOf(id) < 0 ? order.length : order.indexOf(id));
  return Array.from(new Set(all.map((question) => question.topic))).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}

function predictionTopicTitle(id) {
  return typeof TOPICS_DB !== 'undefined' && Object.prototype.hasOwnProperty.call(TOPICS_DB, id) ? TOPICS_DB[id].title : id;
}

function terminalMarkup(label, text, state) {
  const body = text === null ? '<span class="term-none">Not answered</span>' : escapeHtml(text);
  return `<figure class="term${state ? ` is-${state}` : ''}">
    <figcaption class="term-bar"><span>${label}</span>${state ? `<span class="term-state">${state === 'match' ? 'Matches' : 'Differs'}</span>` : ''}</figcaption>
    <pre class="term-out">${body}</pre>
  </figure>`;
}

function renderOutputPrediction(param) {
  const host = document.getElementById('predict-content');
  if (!host) return;

  const filter = param && param !== 'all' ? param : 'all';
  const pool = predictionPool(filter);
  const topics = predictionTopics();
  const heading = `
    <div class="screen-heading">
      <div>
        <h2 class="screen-title">Predict the Output</h2>
        <p class="screen-subtitle">Type what the code prints, then check. Runs of spaces and line breaks count as one space, and capital letters matter. 5 XP the first time you answer correctly without showing the output.</p>
      </div>
    </div>`;

  if (!pool.length && filter === 'all') {
    host.innerHTML = emptyState('No prediction questions', 'The output prediction database did not load.', 'Back to dashboard', 'dashboard');
    return;
  }

  const topicPicker = `
    <div class="predict-filters field">
      <label class="field-label" for="predict-topic">Topic</label>
      <select id="predict-topic" class="select">
        <option value="all"${filter === 'all' ? ' selected' : ''}>All topics, mixed</option>
        ${topics.map((topic) => `<option value="${escapeHtml(topic)}"${filter === topic ? ' selected' : ''}>${escapeHtml(predictionTopicTitle(topic))}</option>`).join('')}
      </select>
    </div>`;
  const bindPicker = () => {
    const picker = document.getElementById('predict-topic');
    if (picker) picker.addEventListener('change', () => navigateTo(picker.value === 'all' ? 'predict' : `predict/${picker.value}`));
  };

  if (!pool.length) {
    const known = typeof hasTopic === 'function' && hasTopic(filter);
    host.innerHTML = `${heading}${topicPicker}
      <div class="notice" role="status">
        <span aria-hidden="true" class="material-symbols-outlined">info</span>
        <div>
          <p><strong>${known ? `There are no prediction questions for ${escapeHtml(predictionTopicTitle(filter))} yet.` : 'That topic has no prediction questions.'}</strong></p>
          <p>Try mixed questions from other topics instead${known ? ', or read the lesson first' : ''}.</p>
        </div>
      </div>
      <div class="button-row">
        <button class="stitch-btn" data-nav="predict">Try mixed questions</button>
        ${known ? `<button class="text-btn" data-nav="lesson/${escapeHtml(filter)}">Open the lesson</button>` : ''}
      </div>`;
    bindPicker();
    return;
  }

  const question = pickPredictionQuestion(pool, predictionSession.lastId);
  predictionSession.lastId = question.id;
  predictionState = { question, answered: false, revealed: false, topicFilter: filter, index: 0, attempts: 0 };
  const nextRoute = `predict${filter === 'all' ? '' : '/' + filter}`;
  const lessonLink = typeof hasTopic === 'function' && hasTopic(question.topic)
    ? `<button class="text-btn" data-nav="lesson/${escapeHtml(question.topic)}">Open the lesson</button>` : '';

  host.innerHTML = `${heading}${topicPicker}
    <div class="predict-layout">
      <section class="predict-code" aria-label="Code to predict">
        <div class="code-panel">
          <div class="code-panel-bar"><span>${escapeHtml(predictionTopicTitle(question.topic))}</span><span>${escapeHtml(question.difficulty || 'practice')}</span></div>
          <div class="code-scroll" tabindex="0" role="region" aria-label="Code for question ${escapeHtml(question.id)}"><pre><code>${codeLinesMarkup(question.code, 'c')}</code></pre></div>
        </div>
      </section>

      <section class="predict-answer" aria-label="Your answer">
        <p class="predict-session muted" id="predict-session"></p>
        <label class="field-label" for="prediction-input">What does it print?</label>
        <textarea id="prediction-input" class="text-input mono-input predict-input" rows="3" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type the output. Shift+Enter adds a line."></textarea>
        <div class="button-row predict-actions">
          <button class="stitch-btn" id="prediction-check">Check answer</button>
          <button class="text-btn" id="prediction-reveal">Show output</button>
        </div>
        <div id="prediction-feedback" role="status" aria-live="polite"></div>
        <div class="button-row predict-next">
          <button class="stitch-btn secondary" id="prediction-next" data-nav="${nextRoute}">Next question</button>
          ${lessonLink}
        </div>
      </section>
    </div>
  `;
  bindPicker();
  showPredictionSession();

  const input = document.getElementById('prediction-input');
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      checkPredictionAnswer();
    }
  });
  document.getElementById('prediction-check').addEventListener('click', checkPredictionAnswer);
  document.getElementById('prediction-reveal').addEventListener('click', revealPredictionAnswer);
  input.focus({ preventScroll: true });
}

function showPredictionSession() {
  const line = document.getElementById('predict-session');
  if (!line) return;
  const { answered, firstTry } = predictionSession;
  line.textContent = answered ? `This visit: ${answered} finished, ${firstTry} right on the first check.` : '';
}

// Their prediction beside the actual output, then why. Words and icon carry the verdict, not colour alone.
function predictionFeedbackMarkup({ ok, headline, yours, question, extra }) {
  const state = yours === null ? '' : (normalizeOutput(yours) === normalizeOutput(question.answer) ? 'match' : 'differs');
  return `
    <div class="feedback ${ok ? 'ok' : ''}">
      <strong><span aria-hidden="true" class="material-symbols-outlined">${ok ? 'check_circle' : 'visibility'}</span>${escapeHtml(headline)}</strong>
      <div class="compare">
        ${terminalMarkup('Your prediction', yours, state)}
        ${terminalMarkup('Actual output', question.answer, '')}
      </div>
      <p class="compare-why">${escapeHtml(question.explanation || '')}</p>
      ${extra || ''}
    </div>`;
}

// After a correct answer or a reveal the question is finished: Next becomes the primary action.
function finishPredictionQuestion() {
  const check = document.getElementById('prediction-check');
  const next = document.getElementById('prediction-next');
  const input = document.getElementById('prediction-input');
  if (input) input.disabled = true;
  if (check) { check.disabled = true; check.classList.add('secondary'); }
  if (next) { next.classList.remove('secondary'); next.focus({ preventScroll: true }); }
  showPredictionSession();
}

function checkPredictionAnswer() {
  const input = document.getElementById('prediction-input');
  const feedback = document.getElementById('prediction-feedback');
  const question = predictionState.question;
  if (!input || !feedback || !question || predictionState.answered) return;

  const result = checkOutputAnswer(input.value, question.answer);
  if (!input.value.trim()) {
    feedback.innerHTML = `<div class="feedback bad"><strong><span aria-hidden="true" class="material-symbols-outlined">edit</span>${escapeHtml(result.message)}</strong></div>`;
    return;
  }

  const first = predictionState.attempts === 0;
  predictionState.attempts += 1;
  if (first && typeof AdaptiveEngine !== 'undefined' && AdaptiveEngine.recordAnswer) {
    AdaptiveEngine.recordAnswer(question.topic, result.correct);
  }

  if (!result.correct) {
    // Wrong: the learner keeps the input and tries again. The actual output stays hidden until they reveal it.
    feedback.innerHTML = `
      <div class="feedback bad">
        <strong><span aria-hidden="true" class="material-symbols-outlined">cancel</span>Not the same yet</strong>
        <p>${escapeHtml(result.message)}</p>
        ${question.hint ? `<p class="compare-why"><strong class="inline-strong">Hint:</strong> ${escapeHtml(question.hint)}</p>` : ''}
      </div>`;
    input.focus({ preventScroll: true });
    return;
  }

  predictionState.answered = true;
  predictionSession.answered += 1;
  if (first) predictionSession.firstTry += 1;
  const xp = predictionXpDecision(question.id, true, predictionState.revealed, predictionXpAwardedIds());
  if (xp.award) {
    addXP(5);
    try {
      localStorage.setItem(PREDICTION_XP_KEY, JSON.stringify(predictionXpAwardedIds().concat(question.id)));
    } catch (_) { /* storage unavailable: XP still granted once this session */ }
  }

  feedback.innerHTML = predictionFeedbackMarkup({
    ok: true,
    headline: 'Correct',
    yours: input.value,
    question,
    extra: xp.reason ? `<p class="compare-xp">${escapeHtml(xp.reason)}</p>` : ''
  });
  finishPredictionQuestion();
}

function revealPredictionAnswer() {
  const input = document.getElementById('prediction-input');
  const feedback = document.getElementById('prediction-feedback');
  const question = predictionState.question;
  if (!feedback || !question || predictionState.answered) return;
  predictionState.revealed = true;
  predictionState.answered = true;
  predictionSession.answered += 1;

  feedback.innerHTML = predictionFeedbackMarkup({
    ok: false,
    headline: 'Output shown',
    yours: input && input.value.trim() ? input.value : null,
    question,
    extra: `<p class="compare-xp">No XP for this question after showing the output.</p>${question.hint ? `<p class="compare-why"><strong class="inline-strong">Hint:</strong> ${escapeHtml(question.hint)}</p>` : ''}`
  });
  finishPredictionQuestion();
}
