// DSA Visualizer: #lab (catalog) and #lab/<id> (workspace). Every picture is computed by dsaRun().

// A lab entry links to its lesson only when that lesson is registered (other modules ship later).
function dsaLabLessonLink(algo) {
  const id = algo && algo.lesson;
  return id && Object.prototype.hasOwnProperty.call(TOPICS_DB, id) ? `#lesson/${encodeURIComponent(id)}` : '';
}

// Which input a failed run belongs to: the engine's own field, else a "<label>:" prefix, else the form as a whole.
function dsaLabErrorTarget(algo, result) {
  const inputs = (algo && algo.inputs) || [];
  const byKey = inputs.find((f) => f.key === result.field);
  return byKey || inputs.find((f) => String(result.error || '').startsWith(`${f.label}:`)) || null;
}
var renderDsaLab = (function () {
  const SPEEDS = { slow: 1700, normal: 900, fast: 350 };
  const S = { id: null, raw: {}, run: null, idx: 0, timer: null, speed: 'normal', bound: false };
  const $ = (id) => document.getElementById(id);
  const root = () => $('lab-content');

  function stop() {
    if (S.timer) clearInterval(S.timer);
    S.timer = null;
    syncPlay();
  }

  function syncPlay() {
    const btn = $('lab-play');
    if (!btn) return;
    const playing = !!S.timer;
    btn.querySelector('.lab-play-text').textContent = playing ? 'Pause' : (atEnd() && S.run ? 'Replay' : 'Play');
    btn.querySelector('.material-symbols-outlined').textContent = playing ? 'pause' : (atEnd() && S.run ? 'replay' : 'play_arrow');
    btn.setAttribute('aria-label', playing ? 'Pause' : (atEnd() ? 'Replay from the start' : 'Play'));
  }

  const steps = () => (S.run && S.run.steps) || [];
  const atEnd = () => S.idx >= steps().length - 1;

  function fmt(v) {
    if (v === null || v === undefined) return 'NULL';
    return typeof v === 'object' ? JSON.stringify(v) : String(v);
  }

  function update(announce) {
    const all = steps();
    if (!all.length) return;
    const step = all[S.idx];
    const algo = dsaGetAlgo(S.id);
    $('lab-stage').innerHTML = dsaRenderView(algo.kind, step.view);
    $('lab-msg').textContent = step.msg;
    $('lab-count').textContent = `Step ${S.idx + 1} of ${all.length}`;
    const range = $('lab-range');
    range.max = String(all.length - 1);
    range.value = String(S.idx);
    range.setAttribute('aria-valuetext', `Step ${S.idx + 1} of ${all.length}`);
    $('lab-prev').disabled = S.idx === 0;
    $('lab-next').disabled = atEnd();
    $('lab-reset').disabled = S.idx === 0;
    document.querySelectorAll('#lab-code li').forEach((li) => {
      const on = Number(li.dataset.line) === step.line;
      li.classList.toggle('active', on);
      if (on) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    const entries = Object.entries(step.vars || {});
    $('lab-vars').innerHTML = entries.length
      ? `<table class="lab-vars"><tbody>${entries.map(([k, v]) => `<tr><th scope="row">${escapeHtml(k)}</th><td>${escapeHtml(fmt(v))}</td></tr>`).join('')}</tbody></table>`
      : '<p class="lab-quiet">No variables at this step.</p>';
    $('lab-panels').innerHTML = (step.panels || []).map((p) => `<section class="lab-block"><h3 class="lab-h">${escapeHtml(p.title)}</h3><div class="lab-chips">${(p.items || []).length ? p.items.map((i) => `<span class="lab-chip">${escapeHtml(fmt(i))}</span>`).join('') : '<span class="lab-quiet">empty</span>'}</div></section>`).join('');
    const done = atEnd();
    const res = $('lab-result');
    res.hidden = !done;
    res.querySelector('output').textContent = S.run.result;
    syncPlay();
    if (announce) $('lab-live').textContent = done ? `${step.msg} Result: ${S.run.result}` : `Step ${S.idx + 1} of ${all.length}. ${step.msg}`;
  }

  function go(i, announce = true) {
    if (!steps().length) return;
    S.idx = Math.max(0, Math.min(steps().length - 1, i));
    update(announce);
  }

  function play() {
    if (!steps().length) return;
    if (S.timer) return;
    if (atEnd()) go(0, false);
    S.timer = setInterval(() => {
      if (atEnd()) { stop(); update(true); return; }
      go(S.idx + 1, false);
      if (atEnd()) { stop(); update(true); }
    }, SPEEDS[S.speed]);
    syncPlay();
  }

  const toggle = () => { if (S.timer) { stop(); update(true); } else play(); };

  function bindGlobals() {
    if (S.bound) return;
    S.bound = true;
    window.addEventListener('hashchange', () => { if (!/^#\/?lab(\/|$)/.test(window.location.hash)) stop(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
    document.addEventListener('keydown', (e) => {
      const screen = $('lab-screen');
      if (!S.id || !screen || !screen.classList.contains('active') || !$('lab-stage')) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
      if (e.key === 'ArrowRight') { stop(); go(S.idx + 1); } else if (e.key === 'ArrowLeft') { stop(); go(S.idx - 1); }
      else if (e.key === 'r' || e.key === 'R') { stop(); go(0); }
      else if (e.key === ' ' && !(t && /^(BUTTON|A)$/.test(t.tagName))) toggle();
      else return;
      e.preventDefault();
    });
  }

  function catalog(note) {
    const groups = [];
    Object.values(DSA_ALGOS).forEach((a) => {
      let g = groups.find((x) => x.name === a.group);
      if (!g) { g = { name: a.group || 'Other', items: [] }; groups.push(g); }
      g.items.push(a);
    });
    const rows = groups.map((g) => `<section class="lab-group" data-group><h3 class="lab-gh">${escapeHtml(g.name)} <span class="lab-gcount">${g.items.length}</span></h3><ul class="lab-list">${g.items.map((a) => `<li data-q="${escapeHtml(`${a.title} ${a.summary} ${g.name} ${a.kind}`.toLowerCase())}"><a class="lab-item" href="#lab/${encodeURIComponent(a.id)}"><span class="lab-item-title">${escapeHtml(a.title)}</span><span class="lab-item-kind">${escapeHtml(a.kind)}</span><span class="lab-item-sum">${escapeHtml(a.summary || '')}</span></a></li>`).join('')}</ul></section>`).join('');
    root().innerHTML = `<div class="lab-cat">
      <header class="lab-cat-head"><h2 class="screen-title">DSA Visualizer</h2><p class="screen-subtitle">${Object.keys(DSA_ALGOS).length} data structure and algorithm visualizations, each computed by running the real algorithm. Pick one, then step through it or enter your own values.</p></header>
      ${note ? `<p class="lab-note" role="status">${escapeHtml(note)}</p>` : ''}
      <div class="lab-search"><label for="lab-q">Search the ${Object.keys(DSA_ALGOS).length} visualizations</label><input id="lab-q" class="input" type="search" autocomplete="off" placeholder="stack, sort, tree..."/></div>
      <p class="lab-quiet" id="lab-none" hidden>Nothing matches that search. Clear it to see every visualization.</p>
      <div class="lab-groups">${rows || '<p class="lab-quiet">No visualizations are registered yet.</p>'}</div></div>`;
    $('lab-q').addEventListener('input', (e) => {
      const q = e.target.value.trim().toLowerCase();
      let any = false;
      root().querySelectorAll('[data-group]').forEach((g) => {
        let n = 0;
        g.querySelectorAll('li').forEach((li) => { const hit = !q || li.dataset.q.includes(q); li.hidden = !hit; if (hit) n += 1; });
        g.hidden = n === 0;
        if (n) any = true;
      });
      $('lab-none').hidden = any;
    });
  }

  function fieldHtml(f) {
    const val = S.raw[f.key] !== undefined ? S.raw[f.key] : f.default;
    const hint = f.type === 'ints' ? 'Whole numbers separated by spaces' + (f.max ? `, up to ${f.max}` : '') : f.type === 'int' ? 'A whole number' + (f.minValue !== undefined && f.maxValue !== undefined ? ` from ${f.minValue} to ${f.maxValue}` : '') : (f.patternHelp || '');
    return `<div class="lab-field"><label for="lab-in-${escapeHtml(f.key)}">${escapeHtml(f.label)}</label><input class="input" id="lab-in-${escapeHtml(f.key)}" name="${escapeHtml(f.key)}" type="text" autocomplete="off" spellcheck="false" ${f.type === 'int' ? 'inputmode="numeric"' : ''} value="${escapeHtml(val)}" data-default="${escapeHtml(f.default)}" aria-describedby="lab-hint-${escapeHtml(f.key)} lab-err-${escapeHtml(f.key)}"/><span class="lab-hint" id="lab-hint-${escapeHtml(f.key)}">${escapeHtml(hint)}</span><p class="lab-err" id="lab-err-${escapeHtml(f.key)}" role="alert"></p></div>`;
  }

  function showError(algo, message, field) {
    document.querySelectorAll('.lab-err').forEach((e) => { e.textContent = ''; });
    document.querySelectorAll('#lab-form input').forEach((i) => i.removeAttribute('aria-invalid'));
    if (!message) return;
    const target = $(field ? `lab-err-${field.key}` : 'lab-form-err');
    target.textContent = message;
    if (field) { const input = $(`lab-in-${field.key}`); input.setAttribute('aria-invalid', 'true'); input.focus(); }
  }

  function submit(algo) {
    const raw = {};
    (algo.inputs || []).forEach((f) => { raw[f.key] = $(`lab-in-${f.key}`).value; });
    const result = dsaRun(algo.id, raw);
    if (result.error || !result.steps || !result.steps.length) { showError(algo, result.error || 'That input produced no steps. Try different values.', dsaLabErrorTarget(algo, result)); return; }
    stop();
    S.raw = raw;
    S.run = result;
    showError(algo, '');
    go(0, true);
  }

  function workspace(algo) {
    const first = dsaRun(algo.id, S.raw);
    if (first.error) {
      S.run = null;
      root().innerHTML = `<div class="lab-ws"><p class="lab-back"><a href="#lab">All visualizations</a></p><h2 class="screen-title">${escapeHtml(algo.title)}</h2><p class="lab-note" role="alert">${escapeHtml(first.error)}</p></div>`;
      return;
    }
    S.run = first;
    S.idx = 0;
    const inputs = algo.inputs || [];
    root().innerHTML = `<div class="lab-ws">
      <header class="lab-head">
        <p class="lab-back"><a href="#lab">All visualizations</a></p>
        <div class="lab-title-row"><h2 class="screen-title">${escapeHtml(algo.title)}</h2><span class="lab-kindtag">${escapeHtml(algo.group || '')}</span></div>
        <p class="lab-sum">${escapeHtml(algo.summary || '')} <span class="lab-computed">Computed by running the algorithm, not drawn by hand.</span> ${dsaLabLessonLink(algo) ? `<a class="lab-lesson" href="${dsaLabLessonLink(algo)}">Open the lesson</a>` : ''}</p>
      </header>
      <div class="lab-main">
        <div class="lab-left">
          <div class="lab-stage" id="lab-stage"></div>
          <p class="lab-msg" id="lab-msg"></p>
          <div class="lab-result" id="lab-result" hidden><span class="lab-result-label">Result</span><output id="lab-out"></output></div>
        </div>
        <aside class="lab-side" aria-label="Algorithm details">
          <section class="lab-block"><h3 class="lab-h">Algorithm</h3><ol class="lab-code" id="lab-code">${(algo.code || []).map((c, i) => `<li data-line="${i + 1}"><code>${escapeHtml(c)}</code></li>`).join('')}</ol></section>
          <section class="lab-block"><h3 class="lab-h">Current state</h3><div id="lab-vars"></div></section>
          <div id="lab-panels"></div>
          <section class="lab-block"><h3 class="lab-h">Try your own input</h3>
            <form id="lab-form" novalidate>${inputs.map(fieldHtml).join('')}<p class="lab-err" id="lab-form-err" role="alert"></p>
              <div class="lab-form-actions"><button class="stitch-btn" type="submit">Run</button><button class="stitch-btn secondary" type="button" id="lab-defaults">Use defaults</button></div></form></section>
        </aside>
      </div>
      <div class="lab-controls" role="group" aria-label="Playback controls">
        <div class="lab-btns">
          <button class="stitch-btn" id="lab-play" type="button"><span aria-hidden="true" class="material-symbols-outlined">play_arrow</span><span class="lab-play-text">Play</span></button>
          <button class="stitch-btn secondary" id="lab-prev" type="button"><span aria-hidden="true" class="material-symbols-outlined">skip_previous</span><span>Previous</span></button>
          <button class="stitch-btn secondary" id="lab-next" type="button"><span>Next</span><span aria-hidden="true" class="material-symbols-outlined">skip_next</span></button>
          <button class="stitch-btn secondary" id="lab-reset" type="button"><span aria-hidden="true" class="material-symbols-outlined">restart_alt</span><span>Reset</span></button>
        </div>
        <div class="lab-scrub"><span id="lab-count" class="lab-count"></span><input id="lab-range" type="range" min="0" max="0" value="0" step="1" aria-label="Step"/>
          <label class="lab-speed">Speed <select id="lab-speed" class="input"><option value="slow">Slow</option><option value="normal">Normal</option><option value="fast">Fast</option></select></label></div>
      </div>
      <div class="sr-only" id="lab-live" aria-live="polite" aria-atomic="true"></div></div>`;
    $('lab-speed').value = S.speed;
    $('lab-play').addEventListener('click', toggle);
    $('lab-prev').addEventListener('click', () => { stop(); go(S.idx - 1); });
    $('lab-next').addEventListener('click', () => { stop(); go(S.idx + 1); });
    $('lab-reset').addEventListener('click', () => { stop(); go(0); });
    $('lab-range').addEventListener('input', (e) => { stop(); go(Number(e.target.value), false); });
    $('lab-range').addEventListener('change', () => update(true));
    $('lab-speed').addEventListener('change', (e) => { S.speed = e.target.value; if (S.timer) { stop(); play(); } });
    $('lab-form').addEventListener('submit', (e) => { e.preventDefault(); submit(algo); });
    $('lab-defaults').addEventListener('click', () => {
      document.querySelectorAll('#lab-form input').forEach((i) => { i.value = i.dataset.default; });
      submit(algo);
    });
    update(false);
  }

  return function renderDsaLab(param) {
    bindGlobals();
    stop();
    if (!param) { S.id = null; catalog(''); return; }
    const algo = dsaGetAlgo(param);
    if (!algo) {
      S.id = null;
      window.history.replaceState(null, '', '#lab');
      catalog(`There is no visualization called "${param}". Here is everything available.`);
      return;
    }
    if (S.id !== algo.id) S.raw = {};
    S.id = algo.id;
    workspace(algo);
  };
})();
