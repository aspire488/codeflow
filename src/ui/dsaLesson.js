// ============================================
// DSA LESSON BODY - the 14 parts of a data structures lesson
// Called from renderLesson(); header, completion and pager are shared there.
// Everything shown is either data from the lesson, a computed run of the real
// algorithm, or the recorded output of the compiled C program.
// ============================================

// Cost in mono, the condition beside it. Accepts "O(1): at the head" and "O(n) for linear search".
// Text that does not start with a notation ("Depends on the structure") has no cost to show, so it all goes under When.
function dsaCostCells(text) {
  const value = String(text == null ? '' : text).trim();
  const lead = /^[OΘΩ]\((?:[^()]|\([^()]*\))*\)/.exec(value);
  if (!lead) return `<td class="cost">&mdash;</td><td>${lessonInlineCode(value)}</td>`;
  const when = value.slice(lead[0].length).replace(/^\s*:\s*/, '').trim();
  return `<td class="cost"><code>${escapeHtml(lead[0])}</code></td><td>${when ? lessonInlineCode(when) : ''}</td>`;
}

function dsaSection(title, inner, extraClass) {
  return `<section class="lesson-sec dsa-part ${extraClass || ''}"><h3>${title}</h3>${inner}</section>`;
}

function dsaNoteBox(text) {
  return `<p class="dsa-missing">${escapeHtml(text)}</p>`;
}

// One computed step as a figure: the picture comes from dsaRenderView, never from authored steps.
function dsaFigureMarkup(kind, view, caption) {
  const picture = typeof dsaRenderView === 'function' ? dsaRenderView(kind, view) : '';
  return `<figure class="dsa-fig">
    ${picture ? `<div class="dsa-view">${picture}</div>` : dsaNoteBox('The picture for this diagram is not available in this build.')}
    ${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ''}
  </figure>`;
}

function dsaDiagramMarkup(diagram) {
  if (!diagram) return dsaNoteBox('This lesson has no diagram.');
  if (diagram.lab) {
    const run = typeof dsaRun === 'function' ? dsaRun(diagram.lab, diagram.input || {}) : { error: 'The algorithm engine did not load.' };
    if (run.error || !run.steps || !run.steps.length) return dsaNoteBox(`The diagram could not be computed. ${run.error || ''}`.trim());
    const last = run.steps.length - 1;
    const picks = Array.from(new Set((diagram.show || [0, 'last']).map((n) => (n === 'last' ? last : Math.min(Number(n) || 0, last)))));
    return `
      <p class="dsa-label"><span class="badge success">Computed</span> ${escapeHtml(diagram.caption || '')} Drawn from steps recorded by running the algorithm.</p>
      <div class="dsa-figs">${picks.map((i) => dsaFigureMarkup(run.kind, run.steps[i].view, `Step ${i + 1} of ${run.steps.length}: ${run.steps[i].msg}`)).join('')}</div>`;
  }
  if (diagram.authored) {
    return `
      <p class="dsa-label"><span class="badge">Authored diagram</span> ${escapeHtml(diagram.caption || '')}</p>
      <div class="dsa-figs">${dsaFigureMarkup(diagram.kind, diagram.view, '')}</div>`;
  }
  return dsaNoteBox('This lesson has no diagram.');
}

function dsaDryRunMarkup(dryRun) {
  if (!dryRun) return dsaNoteBox('This lesson has no dry run.');
  if (dryRun.lab) {
    const run = typeof dsaRun === 'function' ? dsaRun(dryRun.lab, dryRun.input || {}) : { error: 'The algorithm engine did not load.' };
    if (run.error || !run.steps) return dsaNoteBox(`The dry run could not be computed. ${run.error || ''}`.trim());
    const shown = run.steps.slice(0, 40);
    return `
      <p class="dsa-label"><span class="badge success">Computed</span> Each step is recorded by running the algorithm on this input.</p>
      <ol class="dry-steps">${shown.map((step) => `<li>${escapeHtml(step.msg)}</li>`).join('')}</ol>
      ${run.steps.length > shown.length ? `<p class="muted">Showing the first ${shown.length} of ${run.steps.length} steps.</p>` : ''}
      <p><a class="text-btn" href="#lab/${escapeHtml(dryRun.lab)}">Step through it in the DSA Visualizer</a></p>`;
  }
  const rows = Array.isArray(dryRun.rows) ? dryRun.rows : [];
  return `
    <p class="dsa-label"><span class="badge">Authored</span> Written by hand to explain the idea. It is not computed.</p>
    <div class="table-scroll"><table class="dsa-table">
      <caption class="sr-only">Authored dry run</caption>
      <thead><tr><th scope="col">Step</th><th scope="col">State</th></tr></thead>
      <tbody>${rows.map((row) => `<tr><td>${escapeHtml(row.step)}</td><td>${escapeHtml(row.state)}</td></tr>`).join('')}</tbody>
    </table></div>`;
}

function renderDsaLessonBody(key, topic) {
  const lesson = topic.dsa;
  const entry = typeof DSA_CODE !== 'undefined' && Object.prototype.hasOwnProperty.call(DSA_CODE, key) ? DSA_CODE[key] : null;
  const verified = !!(entry && entry.verified === true);
  const time = lesson.time || {};
  const space = lesson.space || {};
  const memory = [].concat(lesson.memory || []).filter(Boolean);
  const pseudocode = String(lesson.pseudocode || '');

  const compileBadge = verified
    ? '<span class="badge success"><span aria-hidden="true" class="material-symbols-outlined">verified</span>Compiled with gcc, checked with ASan and UBSan</span>'
    : '<span class="badge warn">Example, not compiled</span>';
  const outputLabel = verified
    ? 'Output recorded from the compiled program'
    : 'Output recorded with the example, which was not compiled here';

  return [
    dsaSection('Concept', (lesson.concept || []).map((p) => `<p>${lessonInlineCode(p)}</p>`).join(''), 'lesson-prose'),
    dsaSection('Diagram', dsaDiagramMarkup(lesson.diagram)),
    dsaSection('Algorithm', pseudocode ? `
      <div class="code-panel">
        <div class="code-panel-bar"><span>pseudocode</span><span>not C</span></div>
        <div class="code-scroll" tabindex="0" role="region" aria-label="Pseudocode for ${escapeHtml(topic.title)}"><pre><code>${codeLinesFromHtml(escapeHtml(pseudocode))}</code></pre></div>
      </div>` : dsaNoteBox('This lesson has no pseudocode.')),
    `<div class="dsa-codewrap">
      <section class="lesson-sec dsa-part dsa-code-sec">
        <h3>C implementation</h3>
        <p class="dsa-label">${compileBadge}</p>
        ${topic.code ? `
        <div class="code-panel">
          <div class="code-panel-bar"><span>${escapeHtml(key)}.c</span><span>c</span></div>
          <div class="code-scroll dsa-code" tabindex="0" role="region" aria-label="C source for ${escapeHtml(topic.title)}"><pre><code>${codeLinesMarkup(topic.code, 'c')}</code></pre></div>
        </div>` : dsaNoteBox('The C source for this lesson is not available.')}
      </section>
      <section class="lesson-sec dsa-part dsa-notes-sec">
        <h3>Line-by-line notes</h3>
        <p class="muted">Select a note to highlight its lines in the code.</p>
        <ul class="dsa-notes">${(lesson.lineNotes || []).map((note) => `
          <li><button type="button" class="dsa-note" data-lines="${escapeHtml(note.lines)}" aria-pressed="false">
            <span class="dsa-note-lines">Lines ${escapeHtml(note.lines)}</span>
            <span class="dsa-note-text">${lessonInlineCode(note.text)}</span>
          </button></li>`).join('')}</ul>
      </section>
    </div>`,
    dsaSection('Sample input', `<p>${lessonInlineCode(lesson.sampleInput || 'The program takes no input.')}</p>`, 'lesson-prose'),
    dsaSection('Expected output', entry && entry.output ? `
      <figure class="term">
        <figcaption class="term-bar"><span>${outputLabel}</span></figcaption>
        <pre class="term-out">${escapeHtml(entry.output.replace(/\n$/, ''))}</pre>
      </figure>` : dsaNoteBox('No recorded output is available for this lesson.')),
    dsaSection('Dry run', dsaDryRunMarkup(lesson.dryRun), 'lesson-prose'),
    dsaSection('Time and space complexity', `
      <div class="table-scroll"><table class="dsa-table dsa-cost">
        <caption class="sr-only">Time and space complexity</caption>
        <thead><tr><th scope="col">Case</th><th scope="col">Cost</th><th scope="col">When</th></tr></thead>
        <tbody>
          <tr><th scope="row">Best</th>${dsaCostCells(time.best)}</tr>
          <tr><th scope="row">Average</th>${dsaCostCells(time.average)}</tr>
          <tr><th scope="row">Worst</th>${dsaCostCells(time.worst)}</tr>
          <tr><th scope="row">Extra space</th>${dsaCostCells(space.value)}</tr>
        </tbody>
      </table></div>
      <div class="lesson-prose dsa-why">
        ${time.why ? `<p><strong class="inline-strong">Why this time:</strong> ${lessonInlineCode(time.why)}</p>` : ''}
        ${space.why ? `<p><strong class="inline-strong">Why this space:</strong> ${lessonInlineCode(space.why)}</p>` : ''}
      </div>`),
    dsaSection('Edge cases', `<dl class="dsa-defs lesson-prose">${(lesson.edgeCases || []).map((item) => `<div><dt>${lessonInlineCode(item.case)}</dt><dd>${lessonInlineCode(item.behaviour)}</dd></div>`).join('')}</dl>`),
    dsaSection('Common mistakes', `<dl class="dsa-defs lesson-prose">${(lesson.mistakes || []).map((item) => `<div><dt>${lessonInlineCode(item.mistake)}</dt><dd><strong class="inline-strong">Fix:</strong> ${lessonInlineCode(item.fix)}</dd></div>`).join('')}</dl>`),
    memory.length ? dsaSection('Memory notes', memory.map((p) => `<p>${lessonInlineCode(p)}</p>`).join(''), 'lesson-prose') : '',
    dsaSection('Practice exercises', `<ol class="dsa-exercises lesson-prose">${(lesson.exercises || []).map((item) => `
      <li>
        <p><span class="badge">${escapeHtml(item.level)}</span> ${lessonInlineCode(item.prompt)}</p>
        <details><summary>Show a hint</summary><p>${lessonInlineCode(item.hint)}</p></details>
      </li>`).join('')}</ol>`)
  ].join('');
}

// "4-7" or "4-7, 9" -> [4, 5, 6, 7, 9]
function dsaParseLines(spec) {
  const lines = [];
  String(spec).split(',').forEach((part) => {
    const [from, to] = part.trim().split('-').map(Number);
    if (!Number.isInteger(from)) return;
    for (let n = from; n <= (Number.isInteger(to) ? to : from); n += 1) lines.push(n);
  });
  return lines;
}

// Notes are buttons: selecting one marks its lines, selecting it again clears them.
function bindDsaLesson(root) {
  const code = root.querySelector('.dsa-code');
  const notes = Array.from(root.querySelectorAll('.dsa-note'));
  if (!code || !notes.length) return;
  notes.forEach((button) => {
    button.addEventListener('click', () => {
      const wasOn = button.getAttribute('aria-pressed') === 'true';
      notes.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      code.querySelectorAll('.cl.is-hl').forEach((line) => line.classList.remove('is-hl'));
      if (wasOn) return;
      button.setAttribute('aria-pressed', 'true');
      const marked = dsaParseLines(button.getAttribute('data-lines')).map((n) => code.querySelector(`.cl[data-line="${n}"]`)).filter(Boolean);
      marked.forEach((line) => line.classList.add('is-hl'));
      if (marked.length) {
        const rect = marked[0].getBoundingClientRect();
        const top = (document.querySelector('.app-topbar') || { offsetHeight: 56 }).offsetHeight + 16;
        if (rect.top < top || rect.bottom > window.innerHeight - 16) marked[0].scrollIntoView({ block: 'center' });
      }
    });
  });
}
