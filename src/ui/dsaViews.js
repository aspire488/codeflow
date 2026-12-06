// DSA view renderers. Pure: dsaRenderView(kind, view) -> HTML/SVG string. No dependency on the lab,
// so lessons can reuse it. All values are escaped. Styles live in css/dsa.css.
var dsaRenderView = (function () {
  const MARK_TEXT = { active: 'next', compare: 'compare', swap: 'swap', found: 'found', done: 'done', error: 'error' };

  const esc = (v) => escapeHtml(v);
  const show = (v) => (v === null || v === undefined ? '' : String(v));
  const markOf = (marks, key) => {
    const m = marks && marks[key];
    return Object.prototype.hasOwnProperty.call(MARK_TEXT, m) || m === 'dim' ? m : '';
  };
  const mc = (marks, key) => { const m = markOf(marks, key); return m ? ` m-${m}` : ''; };
  const tag = (marks, key) => { const m = markOf(marks, key); return MARK_TEXT[m] ? `<span class="dv-tag">${MARK_TEXT[m]}</span>` : ''; };
  const svgTag = (marks, key, x, y) => { const m = markOf(marks, key); return MARK_TEXT[m] ? `<text class="dv-tag" x="${x}" y="${y}" text-anchor="middle">${MARK_TEXT[m]}</text>` : ''; };
  const wrap = (kind, label, inner, extra = '') => `<div class="dv dv-${kind}${extra}" role="img" aria-label="${esc(label)}">${inner}</div>`;
  const markNote = (marks, fmtKey) => {
    const groups = {};
    Object.entries(marks || {}).forEach(([k, m]) => { if (MARK_TEXT[m]) (groups[MARK_TEXT[m]] = groups[MARK_TEXT[m]] || []).push(fmtKey(k)); });
    const parts = Object.entries(groups).map(([m, ks]) => `${m}: ${ks.join(', ')}`);
    return parts.length ? `. Marked ${parts.join('; ')}` : '';
  };
  const list3 = (arr, n = 12) => arr.slice(0, n).map(show).join(', ') + (arr.length > n ? `, and ${arr.length - n} more` : '');

  function array(v) {
    const cells = v.cells || [];
    const marks = v.marks || {};
    const max = Math.max(1, ...cells.map((c) => Math.abs(Number(c)) || 0));
    const ptrAt = {};
    Object.entries(v.pointers || {}).forEach(([name, idx]) => { if (idx !== null && idx !== undefined) (ptrAt[idx] = ptrAt[idx] || []).push(name); });
    const col = (c, i) => `<div class="dv-col">${v.bars ? `<div class="dv-bar-slot"><span class="dv-bar${mc(marks, i)}" style="height:${Math.max(6, Math.round((Math.abs(Number(c)) || 0) / max * 100))}%"></span></div>` : ''}
      <div class="dv-cell${mc(marks, i)}">${esc(show(c))}</div>${tag(marks, i)}<span class="dv-idx">${i}</span>
      <span class="dv-ptrs">${(ptrAt[i] || []).map((n) => `<span class="dv-ptr"><span aria-hidden="true">&uarr;</span> ${esc(n)}</span>`).join('')}</span></div>`;
    const aux = (v.aux || []).map((row) => `<div class="dv-auxrow"><span class="dv-auxlabel">${esc(row.label)}</span><div class="dv-row">${(row.cells || []).map((c) => `<div class="dv-cell dv-cell-aux">${esc(show(c))}</div>`).join('')}</div></div>`).join('');
    const ptrText = Object.entries(v.pointers || {}).filter(([, i]) => i !== null && i !== undefined).map(([n, i]) => `${n} at index ${i}`);
    const label = `Array of ${cells.length} values: ${list3(cells)}${ptrText.length ? `. Pointers: ${ptrText.join(', ')}` : ''}${markNote(marks, (k) => `index ${k}`)}`;
    return wrap('array', label, `<div class="dv-row dv-cols">${cells.length ? cells.map(col).join('') : '<span class="dv-empty">Empty array</span>'}</div>${aux}`);
  }

  function list(v) {
    const nodes = v.nodes || [];
    const marks = v.marks || {};
    const by = new Map(nodes.map((n) => [n.id, n]));
    const chain = [];
    const seen = new Set();
    for (let id = v.head; id !== null && id !== undefined && by.has(id) && !seen.has(id); id = by.get(id).next) { seen.add(id); chain.push(by.get(id)); }
    const loose = nodes.filter((n) => !seen.has(n.id));
    const named = (id) => {
      const out = [];
      if (v.head === id) out.push('head');
      if (v.tail === id && v.tail !== undefined) out.push('tail');
      Object.entries(v.pointers || {}).forEach(([n, t]) => { if (t === id && !(n === 'head' && v.head === id) && !(n === 'tail' && v.tail === id)) out.push(n); });
      return out;
    };
    const nullPtrs = Object.entries(Object.assign({ head: v.head }, v.tail !== undefined ? { tail: v.tail } : {}, v.pointers || {})).filter(([, t]) => t === null || t === undefined || (t !== undefined && !by.has(t)));
    const arrow = (twoWay) => `<svg class="dv-arrow" viewBox="0 0 36 24" width="36" height="24" aria-hidden="true" focusable="false"><path d="M2 ${twoWay ? 8 : 12}h28m-6-4l6 4-6 4" fill="none" stroke="currentColor" stroke-width="2"/>${twoWay ? '<path d="M34 17H6m6-4l-6 4 6 4" fill="none" stroke="currentColor" stroke-width="2"/>' : ''}</svg>`;
    const nodeHtml = (n) => `<div class="dv-lcell">
      <span class="dv-ptrs">${named(n.id).map((p) => `<span class="dv-ptr"><span aria-hidden="true">&darr;</span> ${esc(p)}</span>`).join('')}</span>
      <div class="dv-lnode${mc(marks, n.id)}">${v.doubly ? `<span class="dv-field">${n.prev === null || n.prev === undefined ? 'NULL' : '&bull;'}</span>` : ''}<b class="dv-val">${esc(show(n.value))}</b><span class="dv-field">${n.next === null || n.next === undefined ? 'NULL' : '&bull;'}</span></div>
      ${tag(marks, n.id)}<span class="dv-idx">${esc(n.id)}</span></div>`;
    const link = (a, b) => {
      if (b && a.next === b.id) return `<span class="dv-link">${arrow(v.doubly && b.prev === a.id)}</span>`;
      if (a.next === null || a.next === undefined) return '<span class="dv-link"><span class="dv-null">NULL</span></span>';
      const t = by.get(a.next);
      if (v.circular && chain.length && a === chain[chain.length - 1] && a.next === v.head) return '<span class="dv-link"></span>';
      return `<span class="dv-link"><span class="dv-ref">${arrow(false)}<span>${esc(t ? `${t.id} (${show(t.value)})` : a.next)}</span></span></span>`;
    };
    const row = (items) => `<div class="dv-lrow">${v.doubly && items.length && items[0] === chain[0] && (items[0].prev === null || items[0].prev === undefined) ? '<span class="dv-link"><span class="dv-null">NULL</span></span>' : ''}${items.map((n, i) => nodeHtml(n) + link(n, items[i + 1])).join('')}</div>`;
    const circ = v.circular && chain.length && chain[chain.length - 1].next === v.head ? '<div class="dv-wrap" aria-hidden="true"><span>last node points back to head</span></div>' : '';
    const nullRow = nullPtrs.length ? `<div class="dv-nullptrs">${nullPtrs.map(([n]) => `<span class="dv-ptr">${esc(n)} = NULL</span>`).join('')}</div>` : '';
    const label = `${v.circular ? 'Circular ' : v.doubly ? 'Doubly ' : 'Singly '}linked list: ${chain.length ? chain.map((n) => show(n.value)).join(', then ') + (v.circular ? ', then back to head' : ', then NULL') : 'empty, head is NULL'}${loose.length ? `. Not linked yet: ${loose.map((n) => show(n.value)).join(', ')}` : ''}${markNote(marks, (k) => show((by.get(k) || {}).value))}`;
    return wrap('list', label, `${nullRow}<div class="dv-lcol">${chain.length ? row(chain) : ''}${circ}</div>${loose.length ? `<div class="dv-loose"><span class="dv-auxlabel">Not linked yet</span>${row(loose)}</div>` : ''}`);
  }

  function stack(v) {
    const items = v.items || [];
    const marks = v.marks || {};
    const cap = Math.max(v.capacity || 0, items.length);
    const empties = Array.from({ length: cap - items.length }, () => '<div class="dv-cell dv-slot" aria-hidden="true"></div>').join('');
    const filled = items.map((it, i) => `<div class="dv-srow"><div class="dv-cell${mc(marks, i)}">${esc(show(it))}</div>${tag(marks, i)}<span class="dv-ptrs">${i === items.length - 1 ? '<span class="dv-ptr"><span aria-hidden="true">&larr;</span> top</span>' : ''}</span></div>`).reverse().join('');
    const label = `Stack${v.label ? ` ${v.label}` : ''}, ${items.length} item${items.length === 1 ? '' : 's'}${v.capacity ? ` of ${v.capacity}` : ''}${items.length ? `, top is ${show(items[items.length - 1])}. From bottom: ${list3(items)}` : ', empty'}${markNote(marks, (k) => `position ${k}`)}`;
    return wrap('stack', label, `${v.label ? `<span class="dv-auxlabel">${esc(v.label)}</span>` : ''}<div class="dv-scol">${empties}${filled}${items.length ? '' : '<span class="dv-empty">Empty stack</span>'}<div class="dv-base"></div></div>`);
  }

  function queue(v) {
    const slots = v.slots || [];
    const marks = v.marks || {};
    const cap = v.capacity || slots.length;
    const lab = (i) => [v.front === i ? 'front' : '', v.rear === i ? 'rear' : ''].filter(Boolean);
    const filledText = slots.map((s, i) => (s === null || s === undefined ? '' : show(s))).filter(Boolean);
    const label = `${v.circular ? 'Circular queue' : 'Queue'} with ${cap} slots, holding ${filledText.length ? filledText.join(', ') : 'nothing'}. Front ${v.front >= 0 ? `at slot ${v.front}` : 'unset'}, rear ${v.rear >= 0 ? `at slot ${v.rear}` : 'unset'}${markNote(marks, (k) => `slot ${k}`)}`;
    if (!v.circular) {
      const cells = slots.map((s, i) => `<div class="dv-col"><div class="dv-cell${s === null || s === undefined ? ' dv-slot' : ''}${mc(marks, i)}">${esc(show(s))}</div>${tag(marks, i)}<span class="dv-idx">${i}</span><span class="dv-ptrs">${lab(i).map((n) => `<span class="dv-ptr"><span aria-hidden="true">&uarr;</span> ${n}</span>`).join('')}</span></div>`).join('');
      return wrap('queue', label, `<div class="dv-row dv-cols">${cells}</div>`);
    }
    const n = Math.max(cap, 1);
    const R = Math.max(48, n * 13);
    const C = R + 62;
    const pts = Array.from({ length: n }, (_, i) => { const a = (-90 + 360 * i / n) * Math.PI / 180; return { a, x: C + R * Math.cos(a), y: C + R * Math.sin(a) }; });
    const dots = pts.map((p, i) => {
      const s = slots[i];
      const names = lab(i);
      const lx = C + (R + 34) * Math.cos(p.a);
      const ly = C + (R + 34) * Math.sin(p.a);
      return `<g class="dv-node${s === null || s === undefined ? ' dv-slot' : ''}${mc(marks, i)}"><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="17"/><text class="dv-t" x="${p.x.toFixed(1)}" y="${(p.y + 4.5).toFixed(1)}" text-anchor="middle">${esc(show(s))}</text>
        <text class="dv-i" x="${(C + (R - 28) * Math.cos(p.a)).toFixed(1)}" y="${(C + (R - 28) * Math.sin(p.a) + 4).toFixed(1)}" text-anchor="middle">${i}</text>
        ${names.length ? `<text class="dv-p" x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="${Math.cos(p.a) > 0.3 ? 'start' : Math.cos(p.a) < -0.3 ? 'end' : 'middle'}">${names.join(', ')}</text>` : ''}</g>`;
    }).join('');
    return wrap('queue dv-ring', label, `<svg viewBox="0 0 ${2 * C} ${2 * C}" width="${2 * C}" height="${2 * C}" aria-hidden="true" focusable="false"><circle class="dv-guide" cx="${C}" cy="${C}" r="${R}" fill="none"/>${dots}</svg>`);
  }

  function treeLayout(v) {
    const by = new Map((v.nodes || []).map((n) => [n.id, n]));
    const has = (id) => id !== null && id !== undefined && by.has(id);
    const kids = (n) => (n.children ? n.children : [n.left, n.right]).filter(has);
    const nary = (v.nodes || []).some((n) => n.children);
    const pos = new Map();
    const seen = new Set();
    let leaf = 0;
    const place = (id, d) => {
      if (seen.has(id)) return;
      seen.add(id);
      const n = by.get(id);
      let x;
      if (nary) {
        const k = kids(n).filter((c) => !seen.has(c));
        k.forEach((c) => place(c, d + 1));
        x = k.length ? (pos.get(k[0]).x + pos.get(k[k.length - 1]).x) / 2 : leaf++;
      } else {
        if (has(n.left)) place(n.left, d + 1);
        x = leaf++;
        if (has(n.right)) place(n.right, d + 1);
      }
      pos.set(id, { x, d });
    };
    [v.root, ...(v.nodes || []).map((n) => n.id)].forEach((id) => { if (has(id) && !seen.has(id)) place(id, 0); });
    return { by, pos, kids };
  }

  function tree(v) {
    const marks = v.marks || {};
    const { by, pos, kids } = treeLayout(v);
    if (!pos.size) return wrap('tree', 'Empty tree', '<span class="dv-empty">Empty tree</span>');
    // Long notes (the authored Foundations diagrams) sit under their node, wrapped; short ones (balance factors) stay beside it.
    const wrapNote = (text) => String(text).split(', ').reduce((lines, part) => {
      if (lines.length && (lines[lines.length - 1] + ', ' + part).length <= 16) lines[lines.length - 1] += ', ' + part; else lines.push(part);
      return lines;
    }, []);
    const isLong = (n) => n.note && String(n.note).length > 10;
    const nodesAll = [...pos.keys()].map((id) => by.get(id));
    const widest = Math.max(0, ...nodesAll.map((n) => String(show(n.value)).length));
    const noteLines = Math.max(0, ...nodesAll.filter(isLong).map((n) => wrapNote(n.note).length));
    const noteWidth = Math.max(0, ...nodesAll.filter(isLong).map((n) => Math.max(...wrapNote(n.note).map((l) => l.length))));
    const XG = Math.max(50, widest * 7.2 + 8, noteWidth * 6.2 + 10), YG = 66 + noteLines * 11, R = 19;
    const PAD = Math.max(28, widest * 4 + 4, noteWidth * 3.2 + 4);
    const maxX = Math.max(...[...pos.values()].map((p) => p.x));
    const maxD = Math.max(...[...pos.values()].map((p) => p.d));
    const W = maxX * XG + 2 * PAD, H = maxD * YG + 2 * 28 + 20 + noteLines * 13;
    const P = (id) => ({ x: PAD + pos.get(id).x * XG, y: 28 + pos.get(id).d * YG });
    let edges = '';
    let nodesSvg = '';
    pos.forEach((_, id) => {
      const n = by.get(id);
      const a = P(id);
      kids(n).forEach((c) => { if (pos.has(c)) { const b = P(c); edges += `<line class="dv-edge${mc(marks, c)}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`; } });
      nodesSvg += `<g class="dv-node${mc(marks, id)}"><circle cx="${a.x}" cy="${a.y}" r="${R}"/><text class="dv-t" x="${a.x}" y="${a.y + 4.5}" text-anchor="middle">${esc(show(n.value))}</text>${svgTag(marks, id, a.x, a.y + R + 11)}${n.note ? (isLong(n) ? wrapNote(n.note).map((line, i) => `<text class="dv-note" x="${a.x}" y="${a.y + R + 14 + i * 12 + (markOf(marks, id) ? 12 : 0)}" text-anchor="middle">${esc(line)}</text>`).join('') : `<text class="dv-note" x="${a.x + R + 3}" y="${a.y - R + 6}">${esc(n.note)}</text>`) : ''}</g>`;
    });
    const vals = [...pos.keys()].map((id) => show(by.get(id).value));
    const label = `Tree with ${pos.size} node${pos.size === 1 ? '' : 's'}, root ${show(v.root !== null && by.has(v.root) ? by.get(v.root).value : '')}. Nodes top to bottom, left to right: ${list3(vals)}${markNote(marks, (k) => show((by.get(k) || {}).value))}`;
    return wrap('tree', label, `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:100%;height:auto" aria-hidden="true" focusable="false">${edges}${nodesSvg}</svg>`);
  }

  function graph(v) {
    const marks = v.marks || {};
    const em = v.edgeMarks || {};
    const nodes = v.nodes || [];
    const by = new Map(nodes.map((n) => [n.id, n]));
    const edges = (v.edges || []).filter((e) => by.has(e.u) && by.has(e.v));
    const R = 5.6;
    const S = 1; // viewBox is x,y in 0..100 plus a margin
    const has = new Set(edges.map((e) => `${e.u}>${e.v}`));
    let out = '';
    edges.forEach((e) => {
      const a = by.get(e.u), b = by.get(e.v);
      let dx = b.x - a.x, dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      dx /= len; dy /= len;
      const off = e.directed && has.has(`${e.v}>${e.u}`) ? 1.8 : 0;
      const ox = -dy * off, oy = dx * off;
      const x1 = a.x + ox + dx * R * S, y1 = a.y + oy + dy * R, x2 = b.x + ox - dx * (R + (e.directed ? 0.6 : 0)), y2 = b.y + oy - dy * (R + (e.directed ? 0.6 : 0));
      const m = mc(em, `${e.u}-${e.v}`) || (!e.directed ? mc(em, `${e.v}-${e.u}`) : '');
      out += `<line class="dv-edge${m}" x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}"/>`;
      if (e.directed) {
        const ax = x2 - dx * 3.4, ay = y2 - dy * 3.4;
        out += `<polygon class="dv-head${m}" points="${x2.toFixed(2)},${y2.toFixed(2)} ${(ax - dy * 1.8).toFixed(2)},${(ay + dx * 1.8).toFixed(2)} ${(ax + dy * 1.8).toFixed(2)},${(ay - dx * 1.8).toFixed(2)}"/>`;
      }
      if (e.w !== undefined && e.w !== null) out += `<text class="dv-w" x="${((x1 + x2) / 2 - dy * 2.6).toFixed(2)}" y="${((y1 + y2) / 2 + dx * 2.6 + 1.2).toFixed(2)}" text-anchor="middle">${esc(e.w)}</text>`;
    });
    nodes.forEach((n) => {
      out += `<g class="dv-node${mc(marks, n.id)}"><circle cx="${n.x}" cy="${n.y}" r="${R}"/><text class="dv-t" x="${n.x}" y="${n.y + 1.6}" text-anchor="middle">${esc(show(n.label))}</text>${svgTag(marks, n.id, n.x, n.y + R + 3.6)}${n.note ? `<text class="dv-note" x="${n.x}" y="${n.y - R - 1.6}" text-anchor="middle">${esc(n.note)}</text>` : ''}</g>`;
    });
    const label = `${edges.some((e) => e.directed) ? 'Directed' : 'Undirected'} graph with ${nodes.length} nodes and ${edges.length} edges: ${list3(edges.map((e) => `${show((by.get(e.u) || {}).label)} to ${show((by.get(e.v) || {}).label)}${e.w !== undefined && e.w !== null ? ` weight ${e.w}` : ''}`), 14)}${markNote(marks, (k) => show((by.get(k) || {}).label))}`;
    return wrap('graph', label, `<svg viewBox="-6 -12 112 120" aria-hidden="true" focusable="false">${out}</svg>`);
  }

  function buckets(v) {
    const marks = v.marks || {};
    const rows = (v.buckets || []).map((chain, b) => `<div class="dv-brow"><span class="dv-bidx">${esc(v.labels && v.labels[b] !== undefined ? v.labels[b] : b)}</span><div class="dv-row">${chain.length ? chain.map((x, i) => `<div class="dv-col"><div class="dv-cell${mc(marks, `${b},${i}`)}">${esc(show(x))}</div>${tag(marks, `${b},${i}`)}</div>${i < chain.length - 1 ? '<span class="dv-link" aria-hidden="true">&rarr;</span>' : ''}`).join('') : '<span class="dv-null">empty</span>'}</div></div>`).join('');
    const label = `${(v.buckets || []).length} buckets: ${(v.buckets || []).map((c, b) => `${v.labels && v.labels[b] !== undefined ? v.labels[b] : b} holds ${c.length ? c.map(show).join(', ') : 'nothing'}`).join('; ')}${markNote(marks, (k) => `bucket ${k.split(',')[0]} position ${k.split(',')[1]}`)}`;
    return wrap('buckets', label, rows);
  }

  function table(v) {
    const marks = v.marks || {};
    const head = `<tr><td class="dv-corner"></td>${(v.cols || []).map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr>`;
    const body = (v.rows || []).map((r, ri) => `<tr><th scope="row">${esc(r)}</th>${(v.cells[ri] || []).map((c, ci) => `<td class="dv-cell${mc(marks, `${ri},${ci}`)}">${esc(show(c))}${tag(marks, `${ri},${ci}`)}</td>`).join('')}</tr>`).join('');
    const label = `Table with ${(v.rows || []).length} rows and ${(v.cols || []).length} columns${markNote(marks, (k) => `row ${k.split(',')[0]} column ${k.split(',')[1]}`)}`;
    return wrap('table', label, `<table><tbody>${head}${body}</tbody></table>`);
  }

  function board(v) {
    const marks = v.marks || {};
    const cols = v.cols || v.rows || 0;
    const cells = (v.cells || []).map((row, r) => row.map((c, k) => `<div class="dv-cell dv-sq${(r + k) % 2 ? ' dv-alt' : ''}${mc(marks, `${r},${k}`)}">${esc(show(c))}${tag(marks, `${r},${k}`)}</div>`).join('')).join('');
    const label = `${v.rows} by ${cols} board${markNote(marks, (k) => `row ${k.split(',')[0]} column ${k.split(',')[1]}`)}. ${(v.cells || []).map((row, r) => `Row ${r}: ${row.map((c) => show(c) || 'empty').join(' ')}`).join('. ')}`;
    return wrap('board', label, `<div class="dv-grid" style="grid-template-columns:repeat(${cols},2.75rem)">${cells}</div>`);
  }

  const KINDS = { array, list, stack, queue, tree, graph, buckets, table, board };
  return function dsaRenderView(kind, view) {
    const fn = KINDS[kind];
    if (!fn || !view) return `<p class="dv-empty">Nothing to show for "${esc(kind)}".</p>`;
    return fn(view);
  };
})();
