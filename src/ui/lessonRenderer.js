// ============================================
// LESSON RENDERER - a reading environment
// ============================================

// Wrap call-like tokens (main(), printf("x"), #include <stdio.h>, bare #include / #define, `return 0`) in <code>.
// Deliberately narrow: `return` is only matched before a number, so prose such as "return value" is untouched.
// Each piece is escaped on its own, so nothing from the data reaches the DOM raw.
const LESSON_CODE_TOKEN = /(#include\s*<[^>\s]+>|#(?:include|define)\b|\breturn\s+-?\d+\b|\b[A-Za-z_][\w.]*\([^()]*\))/;

// Set when the reader has just marked a lesson complete, so the next render can say so once.
let lessonJustCompleted = null;

function lessonInlineCode(text) {
  return String(text).split(LESSON_CODE_TOKEN)
    .map((piece, index) => (index % 2 ? `<code>${escapeHtml(piece)}</code>` : escapeHtml(piece)))
    .join('');
}

// "int main() - Entry point" renders as <code>int main()</code>: Entry point
function lessonPoint(point) {
  const text = String(point);
  const split = text.indexOf(' - ');
  if (split > 0) {
    return `<code>${escapeHtml(text.slice(0, split))}</code>: ${lessonInlineCode(text.slice(split + 3))}`;
  }
  return lessonInlineCode(text);
}

// "printf() - Outputs text" names the code it explains. Find that line so the note can point at it.
function explanationLine(point, codeLines) {
  const fragment = String(point).split(' - ')[0].replace(/\s+/g, '');
  if (!fragment || fragment.length > 60) return 0;
  const squash = codeLines.map((line) => line.replace(/\s+/g, ''));
  const tries = [fragment, fragment.replace(/\(\)$/, '('), fragment.split('(')[0] + (fragment.includes('(') ? '(' : '')];
  for (const needle of tries) {
    if (needle.length < 2) continue;
    const index = squash.findIndex((line) => line.includes(needle));
    if (index >= 0) return index + 1;
  }
  return 0;
}

function lessonLinkedList(heading, points, code) {
  if (!points.length) return '';
  const codeLines = String(code || '').split('\n');
  return `
    <section class="lesson-sec lesson-prose">
      <h3>${heading}</h3>
      <ul class="prose-list line-notes">${points.map((point) => {
        const line = code ? explanationLine(point, codeLines) : 0;
        return line
          ? `<li class="line-note" data-line="${line}" tabindex="0"><span class="line-ref">Line ${line}</span>${lessonPoint(point)}</li>`
          : `<li>${lessonPoint(point)}</li>`;
      }).join('')}</ul>
    </section>`;
}

// Hovering or focusing a note highlights the code line it explains.
function bindLineNotes(host) {
  host.querySelectorAll('.line-note').forEach((note) => {
    const target = host.querySelector(`.lesson-sec .cl[data-line="${note.dataset.line}"]`);
    if (!target) return;
    const on = () => target.classList.add('is-hl');
    const off = () => target.classList.remove('is-hl');
    note.addEventListener('mouseenter', on);
    note.addEventListener('mouseleave', off);
    note.addEventListener('focus', on);
    note.addEventListener('blur', off);
  });
}

function lessonList(heading, points) {
  if (!points.length) return '';
  return `
    <section class="lesson-sec lesson-prose">
      <h3>${heading}</h3>
      <ul class="prose-list">${points.map((point) => `<li>${lessonPoint(point)}</li>`).join('')}</ul>
    </section>`;
}

// Lines of already highlighted (or escaped) HTML, one block per line so CSS can number and mark them.
// A highlight span that runs across lines is closed at the line end and reopened on the next line.
function codeLinesFromHtml(html) {
  const open = [];
  return String(html).replace(/\n$/, '').split('\n').map((line, index) => {
    const reopened = open.join('');
    for (const tag of line.matchAll(/<(\/?)span\b[^>]*>/g)) {
      if (tag[1]) open.pop(); else open.push(tag[0]);
    }
    return `<span class="cl" data-line="${index + 1}">${reopened}${line}${'</span>'.repeat(open.length)}\n</span>`;
  }).join('');
}

function codeLinesMarkup(code, language) {
  return codeLinesFromHtml(highlightCode(code, language));
}

function lessonPagerLink(key, label, direction, isNext) {
  const topic = TOPICS_DB[key];
  return `<a class="pager-link ${direction}${isNext ? ' is-next' : ''}" href="#lesson/${escapeHtml(key)}">
    <span class="pager-label">${isNext ? '<span class="marker-glyph" aria-hidden="true"></span>' : ''}${label}</span>
    <span class="pager-title">${escapeHtml(topic.title)}</span>
  </a>`;
}

function lessonSubjectName(subject) {
  const name = subjectLabel(subject);
  return subject === 'dsa' && name === 'Topic' ? 'Data structures and algorithms' : name;
}

// The program's real output (recorded from gcc in the walkthrough), when the lesson has one.
function lessonOutputMarkup(topic) {
  const steps = Array.isArray(topic.visualizationSteps) ? topic.visualizationSteps : [];
  const last = steps[steps.length - 1];
  if (!last || typeof last.stdout !== 'string' || !last.stdout.trim()) return '';
  return `<div class="code-output"><span class="code-output-label">Output</span><pre>${escapeHtml(last.stdout.replace(/\n$/, ''))}</pre></div>`;
}

function lessonCodeSection(key, topic, language) {
  if (!topic.code) return '';
  const file = `${key}.${language === 'javascript' ? 'js' : language}`;
  return `
    <section class="lesson-sec">
      <h3>Example code</h3>
      <div class="code-panel">
        <div class="code-panel-bar"><span>${escapeHtml(file)}</span><span>${escapeHtml(language === 'javascript' ? 'js' : language)}</span></div>
        <div class="code-scroll" tabindex="0" role="region" aria-label="Example code for ${escapeHtml(topic.title)}"><pre><code>${codeLinesMarkup(topic.code, language)}</code></pre></div>
        ${lessonOutputMarkup(topic)}
      </div>
    </section>`;
}

function lessonStandardBody(key, topic, language) {
  const concepts = Array.isArray(topic.concept) ? topic.concept : [];
  const explanations = Array.isArray(topic.explanation) ? topic.explanation : [];
  return `
    ${lessonList('The concept', concepts)}
    ${lessonCodeSection(key, topic, language)}
    ${lessonLinkedList('Line by line', explanations, topic.code)}
    ${topic.examTip ? `<div class="callout lesson-prose"><strong>Exam tip</strong>${lessonInlineCode(topic.examTip)}</div>` : ''}
    ${topic.practiceQ ? `
      <section class="lesson-sec lesson-prose">
        <h3>Practice task</h3>
        <p>${lessonInlineCode(topic.practiceQ)}</p>
        <p class="muted">Write it in your own editor, then compare it with the example code above</p>
      </section>` : ''}`;
}

function renderLesson(topicId) {
  const host = document.getElementById('lesson-content');
  if (!host) return;

  const keys = Object.keys(TOPICS_DB || {});
  if (!keys.length) {
    host.innerHTML = emptyState('Content unavailable', 'The topic data did not load. Reload the page to try again.', 'Back to dashboard', 'dashboard');
    return;
  }

  // An id that does not exist says so instead of silently opening another lesson.
  if (topicId && !hasTopic(topicId)) {
    host.innerHTML = emptyState('Lesson not found', `There is no lesson called "${String(topicId).slice(0, 80)}". Pick one from Topics`, 'All topics', 'topics');
    return;
  }
  // No topic: open the next incomplete lesson and make the URL say so.
  let key = topicId || null;
  if (!key) {
    const next = nextUpTopic();
    key = next ? next.id : (hasTopic(AppState.currentTopic) ? AppState.currentTopic : keys[0]);
    window.history.replaceState(null, '', `#lesson/${encodeURIComponent(key)}`);
  }
  const topic = TOPICS_DB[key];
  AppState.currentTopic = key;
  saveState();

  const index = keys.indexOf(key);
  const previous = index > 0 ? keys[index - 1] : null;
  const next = index < keys.length - 1 ? keys[index + 1] : null;
  const position = lessonPosition({ id: key, subject: topic.subject });
  const language = topic.dsa ? 'c' : languageForSubject(topic.subject);
  const isDone = AppState.completedTopics.includes(key);
  const justCompleted = lessonJustCompleted === key;
  lessonJustCompleted = null;
  const id = escapeHtml(key);
  const title = escapeHtml(topic.title);
  const isDsa = !!topic.dsa && typeof renderDsaLessonBody === 'function';
  const moduleInfo = topic.module && typeof DSA_MODULES !== 'undefined' ? DSA_MODULES.find((m) => m.id === topic.module) : null;

  // Only offer what exists: prediction questions for this topic, a lab for a DSA topic.
  const canPredict = typeof predictionPool === 'function' && predictionPool(key).length > 0;
  const visualizeHref = topic.dsa ? (topic.dsa.lab ? `#lab/${escapeHtml(topic.dsa.lab)}` : '') : `#visualize/code/${id}`;

  const body = isDsa ? renderDsaLessonBody(key, topic) : lessonStandardBody(key, topic, language);

  host.innerHTML = `
    <article class="lesson${topic.dsa ? ' lesson-dsa' : ''}">
      <header class="lesson-head">
        <a class="back-link" href="#topics"><span aria-hidden="true" class="material-symbols-outlined">arrow_back</span>All topics</a>
        <h2 class="screen-title">${title}</h2>
        <p class="lesson-meta">
          <span>${escapeHtml(lessonSubjectName(topic.subject))}${moduleInfo ? `, ${escapeHtml(moduleInfo.title)}` : ''}, lesson ${position.number} of ${position.total}</span>
          ${isDone ? '<span class="status-done"><span aria-hidden="true" class="material-symbols-outlined">check_circle</span>Completed</span>' : ''}
        </p>
      </header>
      ${body}
      <section class="lesson-end lesson-prose">
        <h3>${topic.dsa ? 'Test yourself' : 'Next step'}</h3>
        <div class="button-row lesson-actions">
          <span class="next-action">
            ${isDone ? '' : '<span class="marker-glyph" aria-hidden="true"></span>'}
            <a class="stitch-btn${isDone ? ' secondary' : ''}" href="#quiz/${id}">Take the quiz</a>
          </span>
          ${isDone ? '' : '<button class="stitch-btn secondary" id="mark-complete">Mark as complete</button>'}
        </div>
        <div class="button-row lesson-links">
          ${visualizeHref ? `<a class="text-btn" href="${visualizeHref}">Step through the code</a>` : ''}
          ${canPredict ? `<a class="text-btn" href="#predict/${id}">Predict the Output</a>` : ''}
        </div>
        ${justCompleted ? `<p class="lesson-done" id="lesson-done" role="status" tabindex="-1"><span aria-hidden="true" class="material-symbols-outlined">check_circle</span>Marked complete, +10 XP</p>` : ''}
        ${isDone ? '' : '<p class="muted">Passing the quiz also marks this lesson complete</p>'}
        <nav class="lesson-pager" aria-label="Lesson navigation">
          ${previous ? lessonPagerLink(previous, 'Previous lesson', 'prev', false) : ''}
          ${next ? lessonPagerLink(next, 'Next lesson', 'next', isDone) : ''}
        </nav>
      </section>
    </article>
  `;

  if (isDsa && typeof bindDsaLesson === 'function') bindDsaLesson(host);
  bindLineNotes(host);

  const completeButton = document.getElementById('mark-complete');
  if (completeButton) {
    completeButton.addEventListener('click', () => {
      lessonJustCompleted = markTopicComplete(key) ? key : null;
      renderLesson(key);
      const done = document.getElementById('lesson-done') || host.querySelector('.status-done');
      if (done) { done.setAttribute('tabindex', '-1'); done.focus(); }
    });
  }
}
