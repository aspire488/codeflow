// ============================================
// QUIZ CENTER
// ============================================

let quizSession = null;

function questionsForTopic(topicId) {
  const fromDb = typeof QUIZ_DB !== 'undefined' && Object.prototype.hasOwnProperty.call(QUIZ_DB, topicId) ? QUIZ_DB[topicId] : null;
  if (Array.isArray(fromDb) && fromDb.length) return fromDb;
  const topic = hasTopic(topicId) ? TOPICS_DB[topicId] : null;
  if (topic && Array.isArray(topic.quiz) && topic.quiz.length) return topic.quiz;
  return [];
}

// Every topic that has questions, from QUIZ_DB or from its own topic.quiz.
function quizTopicKeys() {
  return Object.keys(typeof TOPICS_DB !== 'undefined' ? TOPICS_DB : {}).filter((key) => questionsForTopic(key).length > 0);
}

function quizSubjectName(subject) {
  return typeof lessonSubjectName === 'function' ? lessonSubjectName(subject) : subjectLabel(subject);
}

// One quiz row: same rail row as Topics, with the best score instead of a description pair.
function quizRowMarkup(topic, nextId) {
  const id = escapeHtml(topic.id);
  const score = AppState.quizScores[topic.id];
  const count = questionsForTopic(topic.id).length;
  const meta = `<div class="topic-meta">
      ${score ? `<span class="topic-score"><span class="sr-only">Best score </span>${escapeHtml(score.percentage)}%</span>` : ''}
      <button class="text-btn" data-action="start-quiz" data-topic="${id}">${score ? 'Retake' : 'Start'}<span class="sr-only"> quiz: ${escapeHtml(topic.title)}</span></button>
    </div>`;
  return railRowMarkup(topic, nextId, 'topic-row', `${pluralize(count, 'question')}${score ? `, best ${score.score} of ${score.total}` : ''}`, meta, 'quiz');
}

function renderQuiz(topicId) {
  const host = document.getElementById('quiz-content');
  if (!host) return;
  quizSession = null;
  bindQuizKeys();

  const quizTopics = quizTopicKeys();

  if (!topicId || !hasTopic(topicId)) {
    // The marker goes on the first quiz still to pass, and that row is always listed below.
    const nextKey = quizTopics.find((key) => !AppState.completedTopics.includes(key)) || null;
    const subjectIds = SUBJECTS.slice(1).map((s) => s.id);
    quizTopics.forEach((key) => { if (!subjectIds.includes(TOPICS_DB[key].subject)) subjectIds.push(TOPICS_DB[key].subject); });
    const groups = subjectIds
      .map((subject) => ({ subject, list: quizTopics.filter((key) => TOPICS_DB[key].subject === subject).map((key) => ({ id: key, ...TOPICS_DB[key] })) }))
      .filter((g) => g.list.length);
    const taken = quizTopics.filter((key) => AppState.quizScores[key]).length;

    host.innerHTML = `
      <div class="screen-heading">
        <div>
          <h2 class="screen-title">Quizzes</h2>
          <p class="screen-subtitle">${quizTopics.length ? `${pluralize(quizTopics.length, 'quiz')}${taken > 0 ? `, ${taken} taken` : ', each question with an explanation'}. Score 70% or more to pass` : 'Pick a topic'}</p>
        </div>
      </div>
      ${quizTopics.length ? groups.map((g) => {
        const done = g.list.filter((t) => AppState.quizScores[t.id]).length;
        // Collapsed by subject; the group holding the next quiz starts open.
        const open = g.list.some((t) => t.id === nextKey) || (!nextKey && g === groups[0]);
        return `
        <details class="topic-group quiz-group subj-${escapeHtml(g.subject)}" data-subject="${escapeHtml(g.subject)}"${open ? ' open' : ''}>
          <summary class="topic-group-head quiz-group-head">
            <h3>${escapeHtml(quizSubjectName(g.subject))}</h3>
            <span class="topic-group-count">${pluralize(g.list.length, 'quiz')}, ${done} taken</span>
            <span class="material-symbols-outlined group-chevron" aria-hidden="true">expand_more</span>
          </summary>
          <ol class="rail">${g.list.map((t) => quizRowMarkup(t, nextKey)).join('')}</ol>
        </details>`;
      }).join('')
        : emptyState('No quizzes loaded', 'The quiz database did not load.', 'Back to dashboard', 'dashboard')}
    `;
    host.querySelectorAll('.rail').forEach(markRailEnds);
    return;
  }

  const questions = questionsForTopic(topicId);
  if (!questions.length) {
    host.innerHTML = emptyState('No quiz for this topic yet', 'This topic has a lesson but no questions yet. Try predicting program output instead', 'Predict the Output', 'predict');
    return;
  }

  quizSession = { topicId, questions, index: 0, score: 0, selected: -1, answered: false, answers: [] };
  renderQuizQuestion();
}

// Per-question segments coloured by real results. State is also in text for screen readers.
function quizSegmentsMarkup(session, currentIndex) {
  return `<ol class="quiz-segs" aria-label="Question progress">${session.questions.map((_, index) => {
    const result = session.answers[index];
    const state = result ? (result.isCorrect ? 'correct' : 'wrong') : (index === currentIndex ? 'current' : 'todo');
    const label = { correct: 'answered correctly', wrong: 'answered incorrectly', current: 'current question', todo: 'not answered yet' }[state];
    return `<li class="seg ${state}"${state === 'current' ? ' aria-current="step"' : ''}><span class="sr-only">Question ${index + 1}: ${label}</span></li>`;
  }).join('')}</ol>`;
}

// Keys A to D choose an answer, Enter checks and then moves on. Ignored while typing, in a dialog or on the results.
let quizKeysBound = false;
function bindQuizKeys() {
  if (quizKeysBound) return;
  quizKeysBound = true;
  document.addEventListener('keydown', (event) => {
    const session = quizSession;
    if (!session || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
    const screen = document.getElementById('quiz-screen');
    if (!screen || !screen.classList.contains('active') || document.querySelector('.modal-overlay.active')) return;
    const target = event.target;
    if (target && target.closest && target.closest('input, textarea, select, [contenteditable="true"]')) return;
    const options = document.getElementById('quiz-options');
    if (!options) return;

    if (/^[a-d]$/i.test(event.key)) {
      const button = options.querySelector(`.quiz-option[data-option="${event.key.toUpperCase().charCodeAt(0) - 65}"]`);
      if (button && !session.answered) { event.preventDefault(); button.click(); }
      return;
    }
    if (event.key !== 'Enter') return;
    // Buttons and links keep their own Enter. A focused answer that is not chosen yet is chosen by Enter first.
    if (target && target.closest && target.closest('a, summary, #quiz-check, #quiz-next, .text-btn, .stitch-btn')) return;
    const focusedOption = target && target.closest ? target.closest('.quiz-option') : null;
    if (focusedOption && !session.answered && Number(focusedOption.getAttribute('data-option')) !== session.selected) return;
    event.preventDefault();
    document.getElementById(session.answered ? 'quiz-next' : 'quiz-check').click();
  });
}

function renderQuizQuestion() {
  const host = document.getElementById('quiz-content');
  const session = quizSession;
  if (!host || !session) return;

  const question = session.questions[session.index];
  const topic = TOPICS_DB[session.topicId];
  const total = session.questions.length;

  host.innerHTML = `
    <div class="quiz-head">
      <button class="text-btn quiz-back" data-nav="quiz"><span aria-hidden="true" class="material-symbols-outlined">arrow_back</span>Quizzes</button>
      <h2 class="screen-title">${escapeHtml(topic ? topic.title : session.topicId)}</h2>
      <p class="quiz-count">Question ${session.index + 1} of ${total}<span class="quiz-score"> &middot; ${session.score} correct so far</span></p>
      ${quizSegmentsMarkup(session, session.index)}
    </div>
    <section class="quiz-body" aria-labelledby="quiz-q">
      <h3 class="quiz-question" id="quiz-q">${escapeHtml(question.question)}</h3>
      <div class="quiz-options" id="quiz-options" role="group" aria-label="Answers">
        ${question.options.map((option, index) => `
          <button class="quiz-option" data-option="${index}" aria-pressed="false">
            <span class="key" aria-hidden="true">${String.fromCharCode(65 + index)}</span>
            <span class="label">${escapeHtml(option)}</span>
            <span class="state"><span aria-hidden="true" class="material-symbols-outlined"></span><span class="state-text"></span></span>
          </button>`).join('')}
      </div>
      <div id="quiz-feedback" role="status" aria-live="polite"></div>
      <div class="button-row quiz-actions">
        <button class="stitch-btn" id="quiz-check">Check answer</button>
        <button class="stitch-btn" id="quiz-next" hidden>${session.index < total - 1 ? 'Next question' : 'See results'}</button>
        <span class="quiz-keys faint">Press A to ${String.fromCharCode(64 + question.options.length)} to choose, Enter to check.</span>
      </div>
    </section>
  `;

  const optionButtons = Array.from(host.querySelectorAll('.quiz-option'));
  const check = document.getElementById('quiz-check');

  optionButtons.forEach((button) => {
    button.addEventListener('click', () => {
      if (session.answered) return;
      session.selected = Number(button.getAttribute('data-option'));
      optionButtons.forEach((b) => {
        const on = b === button;
        b.classList.toggle('selected', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.querySelector('.state-text').textContent = on ? 'Selected' : '';
      });
    });
  });

  check.addEventListener('click', () => {
    if (session.answered) return;
    if (session.selected < 0) {
      document.getElementById('quiz-feedback').innerHTML =
        '<div class="feedback bad"><strong><span aria-hidden="true" class="material-symbols-outlined">info</span>Pick an answer first</strong>Choose one of the options above.</div>';
      return;
    }

    session.answered = true;
    const isCorrect = session.selected === question.correct;
    if (isCorrect) session.score += 1;
    session.answers.push({ question: question.question, selected: session.selected, correct: question.correct, isCorrect, explanation: question.explanation || '', options: question.options });

    if (typeof AdaptiveEngine !== 'undefined' && AdaptiveEngine.recordAnswer) {
      AdaptiveEngine.recordAnswer(session.topicId, isCorrect);
    }

    // Icon + text + colour, so state never depends on colour alone.
    optionButtons.forEach((button, index) => {
      button.disabled = true;
      button.classList.remove('selected');
      const icon = button.querySelector('.material-symbols-outlined');
      const text = button.querySelector('.state-text');
      if (index === question.correct) {
        button.classList.add('correct');
        icon.textContent = 'check_circle';
        text.textContent = index === session.selected ? 'Your answer, correct' : 'Correct answer';
      } else if (index === session.selected) {
        button.classList.add('wrong');
        icon.textContent = 'cancel';
        text.textContent = 'Your answer, incorrect';
      } else {
        text.textContent = '';
      }
    });

    document.getElementById('quiz-feedback').innerHTML = `
      <div class="feedback ${isCorrect ? 'ok' : 'bad'}">
        <strong><span aria-hidden="true" class="material-symbols-outlined">${isCorrect ? 'check_circle' : 'info'}</span>${isCorrect ? 'Correct' : 'Not quite'}</strong>
        ${escapeHtml(question.explanation || '')}
      </div>`;

    const segment = host.querySelector('.quiz-segs .seg.current');
    if (segment) {
      segment.className = `seg ${isCorrect ? 'correct' : 'wrong'}`;
      segment.querySelector('.sr-only').textContent = `Question ${session.index + 1}: ${isCorrect ? 'answered correctly' : 'answered incorrectly'}`;
    }

    check.hidden = true; // answered: only "Next question" remains
    const nextButton = document.getElementById('quiz-next');
    nextButton.hidden = false;
    nextButton.focus(); // the options just became disabled; keep keyboard focus somewhere useful
  });

  document.getElementById('quiz-next').addEventListener('click', () => {
    if (!session.answered) return;
    if (session.index < session.questions.length - 1) {
      session.index += 1;
      session.selected = -1;
      session.answered = false;
      renderQuizQuestion();
      const heading = document.getElementById('quiz-q');
      if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true }); }
    } else {
      renderQuizResult();
    }
  });
}

function nextTopicKey(topicId) {
  const keys = Object.keys(TOPICS_DB || {});
  const index = keys.indexOf(topicId);
  return index >= 0 && index < keys.length - 1 ? keys[index + 1] : null;
}

function renderQuizResult() {
  const host = document.getElementById('quiz-content');
  const session = quizSession;
  if (!host || !session) return;

  const total = session.questions.length;
  const percentage = Math.round((session.score / total) * 100);
  const passed = percentage >= 70;

  // XP only on the first pass of a topic; a worse retake never overwrites the best score.
  const prior = AppState.quizScores[session.topicId];
  const alreadyPassed = !!prior && prior.percentage >= 70;
  if (!prior || percentage >= prior.percentage) AppState.quizScores[session.topicId] = { score: session.score, total, percentage };
  if (passed) markTopicComplete(session.topicId);
  else saveState();

  const firstPass = passed && !alreadyPassed;
  if (firstPass) addXP(20);
  syncChrome();
  const xpNote = firstPass ? '+20 XP for passing for the first time'
    : passed ? 'Already passed: no extra XP'
    : alreadyPassed ? 'No XP: you already passed this quiz'
    : 'No XP yet: score 70% or more to earn it';
  const bestNote = prior && prior.percentage > percentage ? `Best score kept: ${prior.percentage}%` : '';

  const topic = TOPICS_DB[session.topicId];
  const upcoming = nextTopicKey(session.topicId);
  const id = escapeHtml(session.topicId);

  const retake = `data-action="start-quiz" data-topic="${id}"`;
  const primary = passed && upcoming
    ? `<a class="stitch-btn" href="#lesson/${escapeHtml(upcoming)}">Next lesson: ${escapeHtml(TOPICS_DB[upcoming].title)}</a>`
    : passed
      ? '<a class="stitch-btn" href="#topics">Back to topics</a>'
      : `<button class="stitch-btn" ${retake}><span aria-hidden="true" class="material-symbols-outlined">refresh</span>Retake quiz</button>`;
  const wrongCount = total - session.score;

  host.innerHTML = `
    <section class="result-card ${passed ? 'is-passed' : 'is-failed'}">
      <button class="text-btn quiz-back" data-nav="quiz"><span aria-hidden="true" class="material-symbols-outlined">arrow_back</span>Quizzes</button>
      <p class="result-topic">${escapeHtml(topic ? topic.title : session.topicId)}</p>
      <h2 class="screen-title" id="quiz-result-title" tabindex="-1">${passed ? 'Passed' : 'Not passed yet'}</h2>
      <div class="result-score" aria-label="${session.score} of ${total} correct"><span class="result-got">${session.score}</span><span class="result-of">/${total}</span></div>
      ${quizSegmentsMarkup(session, -1)}
      <p class="result-line">${percentage}% correct. Pass mark is 70%.</p>
      <p class="result-xp"><span aria-hidden="true" class="material-symbols-outlined">${firstPass ? 'bolt' : 'info'}</span>${escapeHtml(xpNote)}${bestNote ? `. ${escapeHtml(bestNote)}` : ''}</p>
      <div class="button-row result-actions">
        <span class="next-action"><span class="marker-glyph" aria-hidden="true"></span>${primary}</span>
        ${passed ? `<button class="text-btn" ${retake}>Retake quiz</button>` : `<button class="text-btn" data-nav="lesson/${id}">Review the lesson</button>`}
        <button class="text-btn" data-nav="progress">View progress</button>
      </div>
    </section>
    <section class="quiz-review">
      <h3 class="section-title">Your answers</h3>
      <p class="muted">${wrongCount === 0 ? 'Every question was right.' : `${wrongCount === 1 ? '1 question' : `${wrongCount} questions`} to look at again.`}</p>
      <ol class="review-list">
        ${session.answers.map((answer, index) => `
          <li class="review-item ${answer.isCorrect ? 'is-right' : 'is-miss'}">
            <p class="review-q"><span class="review-n">${index + 1}</span>${escapeHtml(answer.question)}</p>
            <p class="review-line ${answer.isCorrect ? 'correct' : 'wrong'}"><span aria-hidden="true" class="material-symbols-outlined">${answer.isCorrect ? 'check_circle' : 'cancel'}</span><span><span class="review-tag">Your answer:</span> ${escapeHtml(answer.options[answer.selected])}</span></p>
            ${answer.isCorrect ? '' : `<p class="review-line correct"><span aria-hidden="true" class="material-symbols-outlined">check_circle</span><span><span class="review-tag">Correct answer:</span> ${escapeHtml(answer.options[answer.correct])}</span></p>`}
            ${answer.explanation ? `<p class="review-why">${escapeHtml(answer.explanation)}</p>` : ''}
          </li>`).join('')}
      </ol>
    </section>
  `;
  const heading = document.getElementById('quiz-result-title');
  if (heading) heading.focus({ preventScroll: true });
}
