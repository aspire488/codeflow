// ============================================
// DASHBOARD / TOPIC EXPLORER / PRACTICE / PROGRESS
// ============================================

const SUBJECTS = [
  { id: 'all', label: 'All subjects' },
  { id: 'c', label: 'C Programming' },
  { id: 'html', label: 'HTML' },
  { id: 'css', label: 'CSS' },
  { id: 'js', label: 'JavaScript' },
  { id: 'dsa', label: 'DSA in C' }
];

let activeSubject = 'all';
let topicQuery = '';
let heroMarkerPlayed = false;

function topicsOf(subject) {
  if (typeof TOPICS_DB === 'undefined') return [];
  return Object.entries(TOPICS_DB)
    .filter(([, topic]) => !subject || subject === 'all' || topic.subject === subject)
    .map(([id, topic]) => ({ id, ...topic }));
}

function subjectLabel(subject) {
  const found = SUBJECTS.find((s) => s.id === subject);
  return found ? found.label : 'Topic';
}

function languageForSubject(subject) {
  if (subject === 'js') return 'javascript';
  if (subject === 'dsa') return 'c';
  return subject || 'c';
}

// Course order: the first topic not yet completed (never one just finished).
function nextUpTopic() {
  return topicsOf('all').find((t) => !AppState.completedTopics.includes(t.id)) || null;
}

// "Lesson 3 of 53" counts within the topic's own subject.
function lessonPosition(topic) {
  const list = topicsOf(topic.subject);
  return { number: list.findIndex((t) => t.id === topic.id) + 1, total: list.length };
}

function topicSummary(topic) {
  return (topic.concept && topic.concept[0]) || topic.examTip || '';
}

// One row of the program-counter rail. State comes from real progress only.
// Topic-explorer rows pass a description and actions; the link stays separate from the buttons.
function railRowMarkup(topic, nextId, extraClass, description, actions, route = 'lesson') {
  const id = escapeHtml(topic.id);
  const done = AppState.completedTopics.includes(topic.id);
  const current = topic.id === nextId;
  const state = done ? 'done' : (current ? 'current' : '');
  const cue = done ? 'Completed: ' : (current ? 'Next: ' : '');
  const link = `<a class="rail-link${description === undefined ? '' : ' topic-link'}" href="#${route}/${id}"${current ? ' aria-current="step"' : ''}>${cue ? `<span class="sr-only">${cue}</span>` : ''}${escapeHtml(topic.title)}</a>`;
  const body = description === undefined
    ? link
    : `<div class="topic-main">${link}<p class="topic-desc">${escapeHtml(description)}</p></div>${actions}`;
  return `<li class="rail-row ${done ? 'is-done' : ''} ${current ? 'is-current' : ''} ${extraClass || ''}" data-topic="${id}"><span class="rail-node ${state}" aria-hidden="true"></span>${body}</li>`;
}

// The rail line starts at the first visible node and ends at the last.
function markRailEnds(list) {
  list.querySelectorAll('.rail-row').forEach((row) => row.classList.remove('is-first', 'is-last'));
  const rows = Array.from(list.querySelectorAll('.rail-row:not([hidden])'));
  if (!rows.length) return;
  rows[0].classList.add('is-first');
  rows[rows.length - 1].classList.add('is-last');
}

function pluralize(count, word) {
  if (count === 1) return `${count} ${word}`;
  return `${count} ${word === 'quiz' ? 'quizzes' : `${word}s`}`;
}

// How XP is earned; shown wherever a learner has no record yet, instead of zeros.
const XP_RULES = [
  ['Finish a lesson', 'the topic is marked done, +10 XP'],
  ['Pass its quiz with 70% or more', 'also marks it done, +20 XP the first time'],
  ['Predict a program\'s output', '+5 XP for each one you get right without revealing it']
];
function xpRulesMarkup() {
  return `<dl class="how-list">${XP_RULES.map(([act, result]) => `<div><dt>${act}</dt><dd>${result}</dd></div>`).join('')}</dl>`;
}

function subjectProgress() {
  return SUBJECTS.slice(1).map((s) => {
    const list = topicsOf(s.id);
    const done = list.filter((t) => AppState.completedTopics.includes(t.id)).length;
    return { id: s.id, label: s.label, list, done, total: list.length, percentage: list.length ? Math.round((done / list.length) * 100) : 0 };
  }).filter((s) => s.total > 0);
}

// The memory map: one cell per real topic, drawn the way a memory diagram draws bytes.
// Cells are a mouse shortcut; keyboard and screen-reader users have the subject and next links.
function memoryMapMarkup() {
  const next = nextUpTopic();
  const rows = subjectProgress().map((s) => {
    const upcoming = s.list.find((t) => !AppState.completedTopics.includes(t.id));
    const cells = s.list.map((t) => {
      const done = AppState.completedTopics.includes(t.id);
      const isNext = next && t.id === next.id;
      return `<a class="map-cell${done ? ' done' : ''}${isNext ? ' next' : ''}" tabindex="-1" href="#lesson/${escapeHtml(t.id)}" title="${escapeHtml(t.title)}${done ? ' (completed)' : ''}"></a>`;
    }).join('');
    return `<li class="map-row map-${escapeHtml(s.id)}">
      <div class="map-head">
        <a class="map-name" href="#topics/${escapeHtml(s.id)}">${escapeHtml(s.label)}</a>
        <span class="map-count">${s.done}<span class="map-of"> of ${s.total}</span></span>
      </div>
      <div class="map-cells" aria-hidden="true">${cells}</div>
      ${upcoming
        ? `<a class="map-next" href="#lesson/${escapeHtml(upcoming.id)}">Next: ${escapeHtml(upcoming.title)}</a>`
        : '<span class="map-next is-complete">All topics completed</span>'}
    </li>`;
  }).join('');
  return `<ul class="memory-map">${rows}</ul>`;
}

// The hero shows the next lesson's real code. On first view the marker runs down it once.
function heroCodeMarkup(topic) {
  if (!topic.code) return '';
  const language = languageForSubject(topic.subject);
  const lines = topic.code.split('\n').slice(0, 13);
  let target = lines.findIndex((line) => /\bmain\s*\(/.test(line));
  target = target >= 0 ? Math.min(target + 1, lines.length - 1) : Math.max(0, lines.findIndex((line) => line.trim()));
  const play = !heroMarkerPlayed;
  heroMarkerPlayed = true;
  const extension = { javascript: 'js', c: 'c', html: 'html', css: 'css' }[language] || 'txt';
  // The program's real output (recorded from gcc) prints once the marker reaches the end.
  const steps = Array.isArray(topic.visualizationSteps) ? topic.visualizationSteps : [];
  const stdout = steps.length && typeof steps[steps.length - 1].stdout === 'string' ? steps[steps.length - 1].stdout.replace(/\n$/, '') : '';
  // With output to show, the marker runs to the last line: the program has finished, so its output is real.
  if (stdout && topic.code.split('\n').length <= lines.length) target = lines.length - 1;
  return `
    <figure class="hero-code ${play ? 'play' : ''}" style="--target:${target};--steps:${Math.max(1, target)}">
      <figcaption class="code-panel-bar"><span>${escapeHtml(topic.id)}.${extension}</span><span>${stdout ? 'Runs in this lesson' : 'From this lesson'}</span></figcaption>
      <div class="hero-code-body" tabindex="0" role="region" aria-label="Example code for ${escapeHtml(topic.title)}">
        <span class="hero-marker" aria-hidden="true"></span>
        <span class="hero-active" aria-hidden="true"></span>
        <span class="hero-gutter" aria-hidden="true">${lines.map((_, index) => index + 1).join('\n')}</span>
        <pre><code>${highlightCode(lines.join('\n'), language)}</code></pre>
      </div>
      ${stdout ? `<div class="code-output"><span class="code-output-label">Output</span><pre>${escapeHtml(stdout.split('\n').slice(0, 4).join('\n'))}</pre></div>` : ''}
    </figure>`;
}

function renderDashboard() {
  const host = document.getElementById('dashboard-content');
  if (!host) return;

  const all = topicsOf('all');
  const completed = AppState.completedTopics.length;
  const next = nextUpTopic();

  let hero;
  if (next) {
    const position = lessonPosition(next);
    const id = escapeHtml(next.id);
    const list = topicsOf(next.subject);
    const index = list.findIndex((t) => t.id === next.id);
    const slice = list.slice(Math.max(0, index - 1), index + 4);
    hero = `
      <section class="dash-hero" aria-labelledby="dash-next">
        <div class="dash-next">
          ${completed === 0 ? `<p class="next-intro">${all.length} short topics in C, HTML, CSS, JavaScript and data structures. Each has a lesson, a quiz and code you can step through one line at a time.</p>` : ''}
          <h2 class="next-title" id="dash-next">${escapeHtml(next.title)}</h2>
          <p class="next-meta">${completed > 0 ? 'Next up in ' : ''}${escapeHtml(subjectLabel(next.subject))}, lesson ${position.number} of ${position.total}</p>
          <div class="next-actions">
            <a class="stitch-btn" href="#lesson/${id}" data-continue>${completed > 0 ? 'Continue lesson' : 'Start lesson'}</a>
            <a class="text-btn" href="#quiz/${id}">Take the quiz</a>
          </div>
        </div>
        <div class="dash-side">
          ${heroCodeMarkup(next)}
          <div class="course-rail">
            <h3 class="rail-title">Coming up in ${escapeHtml(subjectLabel(next.subject))}</h3>
            <ol class="rail">${slice.map((t) => railRowMarkup(t, next.id)).join('')}</ol>
          </div>
        </div>
      </section>`;
  } else {
    hero = `
      <section class="dash-hero is-single">
        <div class="dash-next">
          <h2 class="next-title">All topics completed</h2>
          <p class="next-meta">You finished all ${all.length} topics. Retake a quiz to improve a score, or review any lesson</p>
          <div class="next-actions">
            <a class="stitch-btn" href="#topics">Review topics</a>
            <a class="text-btn" href="#practice">Review Mistakes</a>
          </div>
        </div>
      </section>`;
  }

  const quizCount = Object.keys(AppState.quizScores).length;
  const summary = completed > 0 || quizCount > 0 || AppState.xp > 0
    ? [
      `${completed} of ${all.length} topics done`,
      AppState.xp > 0 ? `${AppState.xp} XP` : '',
      quizCount > 0 ? `${pluralize(quizCount, 'quiz')} taken` : ''
    ].filter(Boolean).join(' · ')
    : 'Each square is one topic. Finished topics fill in, and the triangle marks the one that runs next';

  const count = (value, word) => (value ? `${value} ${word}` : '');
  const walkthroughs = all.filter((t) => t.subject === 'c' && Array.isArray(t.visualizationSteps) && t.visualizationSteps.length).length;
  const weakCount = typeof AdaptiveEngine !== 'undefined' && AdaptiveEngine.getWeakTopics
    ? AdaptiveEngine.getWeakTopics().filter((t) => t.wrong > 0 && !t.mastered && hasTopic(t.topicKey)).length : 0;
  const stages = typeof LOGIC_QUEST_LEVELS !== 'undefined' && Array.isArray(LOGIC_QUEST_LEVELS) ? LOGIC_QUEST_LEVELS.length : 0;
  const tools = [
    ['predict', 'keyboard', 'Predict the Output', 'Read a C program and type exactly what it prints.', count(typeof outputPredictionDB !== 'undefined' ? outputPredictionDB.length : 0, 'programs')],
    ['visualize', 'terminal', 'C Visualizer', 'Step through C programs with the current line and variables in view.', count(walkthroughs, 'programs')],
    ['lab', 'account_tree', 'DSA Visualizer', 'Run real data structures and algorithms step by step on your own input.', count(typeof DSA_ALGOS !== 'undefined' ? Object.keys(DSA_ALGOS).length : 0, 'algorithms')],
    ['game', 'flag', 'Challenge Path', 'Work through a program one action at a time; each stage unlocks the next.', count(stages, 'stages')],
    ['practice', 'replay', 'Review Mistakes', 'Retake the topics where you answered wrong, most mistakes first.', weakCount ? pluralize(weakCount, 'topic') : 'None yet'],
    ['logic', 'schema', 'Code Structure', 'Paste C, JavaScript, HTML or CSS and see its structure.', '4 languages']
  ];

  host.innerHTML = `
    ${hero}
    <section class="dash-map" aria-labelledby="dash-map-title">
      <div class="dash-section-head">
        <h2 class="section-title" id="dash-map-title">All topics</h2>
        <p class="progress-summary">${escapeHtml(summary)}</p>
      </div>
      ${memoryMapMarkup()}
    </section>
    <section class="dash-tools" aria-labelledby="dash-tools-title">
      <h2 class="section-title" id="dash-tools-title">Practice and tools</h2>
      <ul class="tool-list">
        ${tools.map(([route, icon, name, desc, stat]) => `
          <li><a class="tool-link" href="#${route}">
            <span class="material-symbols-outlined tool-icon" aria-hidden="true">${icon}</span>
            <span class="tool-text"><span class="tool-name">${name}</span><span class="tool-desc">${desc}</span></span>
            ${stat ? `<span class="tool-stat">${stat}</span>` : ''}
          </a></li>`).join('')}
      </ul>
    </section>
  `;
  host.querySelectorAll('.rail').forEach(markRailEnds);
}

function topicRowMarkup(topic, nextId) {
  const id = escapeHtml(topic.id);
  const score = AppState.quizScores[topic.id];
  const canVisualize = topic.subject !== 'dsa' || (topic.dsa && topic.dsa.lab);
  const meta = `<div class="topic-meta">
      ${score ? `<span class="topic-score"><span class="sr-only">Quiz score </span>${escapeHtml(score.percentage)}%</span>` : ''}
      <button class="text-btn" data-action="start-quiz" data-topic="${id}">Quiz<span class="sr-only">: ${escapeHtml(topic.title)}</span></button>
      ${canVisualize ? `<button class="text-btn" data-action="visualize" data-topic="${id}">Step through<span class="sr-only">: ${escapeHtml(topic.title)}</span></button>` : ''}
    </div>`;
  return railRowMarkup(topic, nextId, 'topic-row', topicSummary(topic), meta);
}

// DSA reads as modules; the other subjects are one list.
function topicGroupBody(subjectId, list, nextId) {
  if (subjectId !== 'dsa' || typeof DSA_MODULES === 'undefined') {
    return `<ol class="rail">${list.map((t) => topicRowMarkup(t, nextId)).join('')}</ol>`;
  }
  return DSA_MODULES.map((module) => {
    const lessons = list.filter((t) => t.module === module.id);
    if (!lessons.length) return '';
    const done = lessons.filter((t) => AppState.completedTopics.includes(t.id)).length;
    return `<div class="topic-module">
      <div class="topic-module-head"><h4>${escapeHtml(module.title)}</h4><span class="topic-group-count">${done} of ${lessons.length}</span><p>${escapeHtml(module.blurb)}</p></div>
      <ol class="rail">${lessons.map((t) => topicRowMarkup(t, nextId)).join('')}</ol>
    </div>`;
  }).join('');
}

function renderTopicExplorer(routeParam) {
  const host = document.getElementById('topics-content');
  if (!host) return;
  if (routeParam && SUBJECTS.some((s) => s.id === routeParam)) activeSubject = routeParam;
  else {
    activeSubject = 'all';
    if (routeParam) window.history.replaceState(null, '', '#topics');
  }

  const all = topicsOf('all');
  const next = nextUpTopic();
  const nextId = next ? next.id : null;
  const groups = SUBJECTS.slice(1)
    .filter((s) => activeSubject === 'all' || s.id === activeSubject)
    .map((s) => ({ subject: s, list: topicsOf(s.id) }))
    .filter((g) => g.list.length);
  const counts = { all: all.length };
  SUBJECTS.slice(1).forEach((s) => { counts[s.id] = topicsOf(s.id).length; });
  const completed = AppState.completedTopics.length;

  host.innerHTML = `
    <div class="screen-heading">
      <div>
        <h2 class="screen-title">Topics</h2>
        <p class="screen-subtitle">${all.length} topics in ${SUBJECTS.length - 1} subjects${completed > 0 ? `, ${completed} done` : '. Open any lesson, or follow the triangle to the next one'}</p>
      </div>
    </div>
    <div class="topics-tools">
      <div class="topic-search">
        <span aria-hidden="true" class="material-symbols-outlined">search</span>
        <label class="sr-only" for="topic-search">Search topics</label>
        <input type="search" id="topic-search" class="input" autocomplete="off" placeholder="Search topics" value="${escapeHtml(topicQuery)}"/>
      </div>
      <div class="filter-row" role="group" aria-label="Filter by subject">
        ${SUBJECTS.map((s) => `
          <button class="filter-chip subj-${s.id} ${activeSubject === s.id ? 'active' : ''}" data-nav="${s.id === 'all' ? 'topics' : 'topics/' + s.id}"${activeSubject === s.id ? ' aria-current="true"' : ''}>${escapeHtml(s.label)}<span>${counts[s.id] || 0}</span></button>`).join('')}
      </div>
    </div>
    <p class="topic-status" id="topic-status" role="status"></p>
    ${groups.map((g) => {
      const done = g.list.filter((t) => AppState.completedTopics.includes(t.id)).length;
      // Long subjects collapse; the one holding the next lesson (or a filtered subject) starts open.
      const open = activeSubject !== 'all' || g.list.some((t) => t.id === nextId) || (!nextId && g === groups[0]);
      return `
      <details class="topic-group subj-${escapeHtml(g.subject.id)}" data-subject="${escapeHtml(g.subject.id)}"${open ? ' open' : ''}>
        <summary class="topic-group-head">
          <h3>${escapeHtml(g.subject.label)}</h3>
          <span class="topic-group-count">${done} of ${g.list.length}<span class="sr-only"> done</span></span>
          <span class="material-symbols-outlined group-chevron" aria-hidden="true">expand_more</span>
        </summary>
        ${topicGroupBody(g.subject.id, g.list, nextId)}
      </details>`;
    }).join('')}
    <div class="topic-empty" id="topic-empty" hidden>
      <h3 class="card-title" id="topic-empty-title"></h3>
      <p class="muted">Try a different word, or clear the search to see every topic.</p>
      <button class="stitch-btn secondary" id="topic-clear">Clear search</button>
    </div>
  `;

  // Lowercased title + description per row, computed once per render.
  const rows = Array.from(host.querySelectorAll('.topic-row')).map((el) => {
    const topic = TOPICS_DB[el.getAttribute('data-topic')];
    return { el, hay: `${topic.title} ${topicSummary(topic)}`.toLowerCase() };
  });
  const sections = Array.from(host.querySelectorAll('.topic-group'));
  const modules = Array.from(host.querySelectorAll('.topic-module'));
  const input = document.getElementById('topic-search');
  const status = document.getElementById('topic-status');
  const empty = document.getElementById('topic-empty');
  const emptyTitle = document.getElementById('topic-empty-title');
  const visibleTotal = rows.length;

  function applyTopicFilter() {
    const query = topicQuery.trim().toLowerCase();
    const terms = query.split(/\s+/).filter(Boolean);
    let shown = 0;
    rows.forEach((row) => {
      const match = terms.every((term) => row.hay.includes(term));
      if (row.el.hidden === match) row.el.hidden = !match;
      if (match) shown += 1;
    });
    host.querySelectorAll('.rail').forEach(markRailEnds);
    modules.forEach((module) => { module.hidden = !module.querySelector('.rail-row:not([hidden])'); });
    sections.forEach((section) => {
      section.hidden = !section.querySelector('.rail-row:not([hidden])');
      // A search looks through every subject, so matches inside collapsed groups are shown.
      if (terms.length && !section.hidden) section.open = true;
    });
    empty.hidden = shown > 0;
    emptyTitle.textContent = `No topics match “${topicQuery.trim()}”`;
    status.textContent = terms.length
      ? `${shown} of ${visibleTotal} topics match`
      : `${visibleTotal} topics${activeSubject === 'all' ? '' : ` in ${subjectLabel(activeSubject)}`}`;
  }

  function setTopicQuery(value) {
    topicQuery = value;
    if (input.value !== value) input.value = value;
    applyTopicFilter();
  }

  input.addEventListener('input', () => setTopicQuery(input.value));
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && input.value) {
      event.preventDefault();
      setTopicQuery('');
    }
  });
  document.getElementById('topic-clear').addEventListener('click', () => {
    setTopicQuery('');
    input.focus();
  });
  applyTopicFilter();
}

function renderAdaptivePractice() {
  const host = document.getElementById('practice-content');
  if (!host) return;
  const engine = typeof AdaptiveEngine !== 'undefined' ? AdaptiveEngine : null;
  if (!engine) {
    host.innerHTML = emptyState('Practice engine unavailable', 'The adaptive practice module did not load.', 'Back to dashboard', 'dashboard');
    return;
  }
  if (engine.init) engine.init();

  // Only topics with at least one wrong answer on record, and not yet mastered, need practice.
  const weak = engine.getWeakTopics().filter((t) => t.wrong > 0 && !t.mastered && hasTopic(t.topicKey));
  const titleOf = (key) => (TOPICS_DB[key] && TOPICS_DB[key].title) || key;
  const next = weak[0];

  const heading = `
    <div class="screen-heading">
      <div>
        <h2 class="screen-title">Review Mistakes</h2>
        <p class="screen-subtitle">Topics where you answered quiz or prediction questions wrong, most mistakes first. A topic leaves this list once you answer it correctly again. Saved in this browser</p>
      </div>
    </div>`;

  if (!next) {
    host.innerHTML = `${heading}
      <section class="quiet-empty">
        <h3 class="section-title">No mistakes to review yet</h3>
        <p class="section-note">Questions you get wrong in quizzes and predictions show up here, grouped by topic</p>
        <div class="next-actions">
          <button class="stitch-btn" data-nav="quiz">Take a quiz</button>
          <a class="text-btn" href="#predict">Predict the Output</a>
        </div>
      </section>`;
    return;
  }

  host.innerHTML = `${heading}
    <section class="practice-next">
      <p class="next-meta">Most mistakes</p>
      <h3 class="next-title">${escapeHtml(titleOf(next.topicKey))}</h3>
      <p class="next-meta">${pluralize(next.wrong, 'wrong answer')} and ${pluralize(next.correct, 'correct answer')} recorded.</p>
      <div class="next-actions">
        <button class="stitch-btn" data-action="start-quiz" data-topic="${escapeHtml(next.topicKey)}"><span aria-hidden="true" class="material-symbols-outlined">play_arrow</span>Retake the quiz</button>
        <a class="text-btn" href="#lesson/${escapeHtml(next.topicKey)}">Review the lesson</a>
      </div>
    </section>
    <section class="progress-sec">
      <h3 class="section-title">Topics to review</h3>
      <p class="section-note">The bar shows the share of your recorded answers that were right</p>
      <ul class="plain-list">
        ${weak.slice(0, 10).map((t) => {
          const total = t.wrong + t.correct;
          return `
          <li class="plain-row">
            <div class="plain-main"><a class="plain-link" href="#lesson/${escapeHtml(t.topicKey)}">${escapeHtml(titleOf(t.topicKey))}</a>
              <span class="plain-meta">${t.wrong} wrong, ${t.correct} correct</span></div>
            <span class="answer-bar" aria-hidden="true"><span class="answer-right" style="width:${total ? Math.round((t.correct / total) * 100) : 0}%"></span></span>
            <button class="text-btn" data-action="start-quiz" data-topic="${escapeHtml(t.topicKey)}">Retake quiz<span class="sr-only">: ${escapeHtml(titleOf(t.topicKey))}</span></button>
          </li>`;
        }).join('')}
      </ul>
    </section>`;
}

function renderProgressDashboard() {
  const host = document.getElementById('progress-content');
  if (!host) return;

  const all = topicsOf('all');
  const completed = all.filter((t) => AppState.completedTopics.includes(t.id));
  const quizzes = Object.entries(AppState.quizScores).filter(([topic]) => hasTopic(topic));
  const average = quizzes.length
    ? Math.round(quizzes.reduce((sum, entry) => sum + (entry[1].percentage || 0), 0) / quizzes.length)
    : 0;
  const hasProgress = completed.length > 0 || quizzes.length > 0 || AppState.xp > 0;
  const next = nextUpTopic();
  const overall = all.length ? Math.round((completed.length / all.length) * 100) : 0;

  const stats = [
    [completed.length, 'Topics completed', `of ${all.length} in the library`],
    [quizzes.length ? `${average}%` : '—', 'Average quiz score', quizzes.length ? 'Best score per quiz' : 'No scores recorded yet'],
    [quizzes.length, 'Quizzes taken', 'Best score kept per topic'],
    [AppState.xp, 'XP earned', 'From completed learning']
  ];

  const quizPanel = quizzes.length
    ? `<section class="progress-history">
        <div class="section-heading-row"><div><h3 class="section-title">Quiz history</h3><p class="section-note">Your best result for each quiz you have taken</p></div><a class="text-btn" href="#quiz">Quizzes</a></div>
        <div class="table-scroll"><table class="data-table"><thead><tr><th scope="col">Topic</th><th scope="col">Best score</th><th scope="col"><span class="sr-only">Action</span></th></tr></thead><tbody>
          ${quizzes.slice().reverse().map(([topic, score]) => `<tr>
            <td><a href="#lesson/${escapeHtml(topic)}">${escapeHtml(TOPICS_DB[topic].title)}</a></td>
            <td class="num">${escapeHtml(score.score)}/${escapeHtml(score.total)}, ${escapeHtml(score.percentage)}%</td>
            <td class="act"><button class="text-btn" data-action="start-quiz" data-topic="${escapeHtml(topic)}">Retake<span class="sr-only">: ${escapeHtml(TOPICS_DB[topic].title)}</span></button></td>
          </tr>`).join('')}
        </tbody></table></div>
      </section>`
    : '';

  host.innerHTML = `
    <header class="progress-page-head">
      <h2 class="screen-title">Progress</h2>
      <p class="privacy-note"><span class="material-symbols-outlined" aria-hidden="true">lock</span>Saved only in this browser</p>
    </header>
    ${hasProgress ? `<section class="progress-hero">
      <p class="progress-big" aria-label="${overall}% of topics done"><strong>${overall}%</strong><span>${completed.length} of ${all.length} topics done</span></p>
      <div class="progress-hero-copy">
        <h3>${next ? `Next: ${escapeHtml(next.title)}` : 'Every topic is done'}</h3>
        <p>${next ? `${escapeHtml(subjectLabel(next.subject))}, lesson ${lessonPosition(next).number} of ${lessonPosition(next).total}. Passing its quiz also marks it done` : 'Retake a quiz to improve a score, or review the topics where you made mistakes'}</p>
        <div class="button-row">
          ${next ? `<a class="stitch-btn" href="#lesson/${escapeHtml(next.id)}">Continue lesson</a>` : '<a class="stitch-btn" href="#topics">Review topics</a>'}
          <a class="text-btn" href="#topics">All topics</a>
        </div>
      </div>
    </section>
    <dl class="progress-stats stat-strip">${stats.map(([value, label, note]) => `<div class="stat"><dt class="stat-label">${label}</dt><dd class="stat-value">${escapeHtml(value)}</dd><dd class="stat-note">${escapeHtml(note)}</dd></div>`).join('')}</dl>`
    : `<section class="progress-first">
      <div class="progress-first-copy">
        <h3 class="next-title">No progress yet</h3>
        <p class="next-meta">Everything on this page comes from something you did, and is saved only in this browser. Here is how it is counted</p>
        ${xpRulesMarkup()}
        <div class="next-actions">
          ${next ? `<a class="stitch-btn" href="#lesson/${escapeHtml(next.id)}">Start ${escapeHtml(next.title)}</a>` : ''}
          <a class="text-btn" href="#topics">All topics</a>
        </div>
      </div>
    </section>`}
    <section class="progress-courses">
      <h3 class="section-title">By subject</h3>
      ${memoryMapMarkup()}
    </section>
    ${quizPanel}
    <details class="danger-zone progress-settings">
      <summary><span class="material-symbols-outlined" aria-hidden="true">settings</span><span><strong>Progress data</strong><small>Manage what's saved in this browser</small></span><span class="settings-chevron material-symbols-outlined" aria-hidden="true">expand_more</span></summary>
      <div class="danger-zone-body"><div><h3>Reset learning data</h3><p>This clears XP, completed topics, quiz scores and practice history from this browser.</p></div><button class="text-btn danger" data-action="reset-progress">Reset all progress</button></div>
    </details>
  `;
}
