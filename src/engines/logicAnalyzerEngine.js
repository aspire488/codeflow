// logicAnalyzerEngine.js - Multi-Language Logic Analyzer

// Several scanners below are quadratic in input length; keep the cap low enough to stay under ~1s.
const ANALYZER_MAX_CHARS = 10000;

function analyzeCodeLogic(code, language) {
  if (!code || typeof code !== 'string') {
    return { error: 'No code provided', nodes: [] };
  }
  
  if (code.length > ANALYZER_MAX_CHARS) {
    return { error: `Code is too long to analyze (${code.length.toLocaleString()} characters). The limit is ${ANALYZER_MAX_CHARS.toLocaleString()}; paste a smaller excerpt.`, nodes: [] };
  }
  
  language = (language || 'c').toLowerCase();
  
  try {
    switch (language) {
      case 'c':
      case 'cpp':
        return analyzeCLike(code);
      case 'javascript':
      case 'js':
        return analyzeJavaScript(code);
      case 'html':
        return analyzeHTML(code);
      case 'css':
        return analyzeCSS(code);
      default:
        return analyzeCLike(code);
    }
  } catch (e) {
    return { error: 'Analysis failed: ' + e.message, nodes: [] };
  }
}

// Blank out comments and string/char contents (same length, newlines kept) so
// keyword matching cannot fire on text that is not code.
function maskCSource(code) {
  let out = '';
  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    const next = code[i + 1];
    if (ch === '/' && next === '/') {
      while (i < code.length && code[i] !== '\n') { out += ' '; i++; }
      i--;
    } else if (ch === '/' && next === '*') {
      out += '  '; i += 2;
      while (i < code.length && !(code[i] === '*' && code[i + 1] === '/')) { out += code[i] === '\n' ? '\n' : ' '; i++; }
      if (i < code.length) { out += '  '; i++; }
    } else if (ch === '"' || ch === "'") {
      out += ch; i++;
      while (i < code.length && code[i] !== ch && code[i] !== '\n') {
        if (code[i] === '\\' && i + 1 < code.length && code[i + 1] !== '\n') { out += '  '; i += 2; } else { out += ' '; i++; }
      }
      if (i < code.length && code[i] === ch) out += ch; else if (i < code.length) out += '\n';
    } else {
      out += ch;
    }
  }
  return out;
}

// Cut long detail text with an ellipsis so a clipped value never looks complete.
function clip(text, max) {
  return text.length > max ? text.substring(0, max - 1).trimEnd() + '\u2026' : text;
}

// Nesting depth of every line from the braces of the masked source. A line that opens with }
// (such as "} else {") sits at the depth of the block it closes.
function braceDepths(masked) {
  let depth = 0;
  return masked.map((line) => {
    const lead = (line.trim().match(/^\}+/) || [''])[0].length;
    const at = Math.max(0, depth - lead);
    depth = Math.max(0, depth + (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length);
    return at;
  });
}

// Statements of masked C source, split on { } ; outside parentheses. Preprocessor lines are dropped
// and "= { ... }" initialisers stay inside their statement. Each statement keeps the original text
// (same length as the masked text, so suffixes line up), its brace depth and the character that ended it.
function splitCStatements(code, masked) {
  const out = [];
  let start = 0, depth = 0, parens = 0;
  const flush = (end, term) => {
    const m = masked.slice(start, end), o = code.slice(start, end);
    const lead = m.length - m.trimStart().length, text = m.trim();
    if (text) out.push({ text: text.replace(/\s/g, ' '), orig: o.slice(lead, lead + text.length).replace(/\s/g, ' '), depth, term });
    start = end + 1;
  };
  for (let i = 0; i < masked.length; i++) {
    const ch = masked[i];
    if (ch === '#' && /^[ \t]*$/.test(masked.slice(masked.lastIndexOf('\n', i - 1) + 1, i))) {
      while (i < masked.length && !(masked[i] === '\n' && masked[i - 1] !== '\\')) i++;
      start = i + 1;
    } else if (ch === '(') parens++;
    else if (ch === ')') parens = Math.max(0, parens - 1);
    else if (ch === ';' && parens === 0) flush(i, ';');
    else if (ch === '{' && /=\s*$/.test(masked.slice(start, i))) {
      for (let level = 0; i < masked.length; i++) {
        if (masked[i] === '{') level++;
        else if (masked[i] === '}' && --level === 0) break;
      }
    } else if (ch === '{') { flush(i, '{'); depth++; parens = 0; }
    else if (ch === '}') { flush(i, '}'); depth = Math.max(0, depth - 1); parens = 0; }
  }
  flush(masked.length, '');
  return out;
}

const C_KEYWORDS = /^(if|for|while|switch|else|do|return|sizeof|case|default|break|continue|goto)$/;

// Text after the parenthesis that closes the first one in `text`.
function afterParens(text) {
  let level = 0;
  for (let i = text.indexOf('('); i >= 0 && i < text.length; i++) {
    if (text[i] === '(') level++;
    else if (text[i] === ')' && --level === 0) return text.slice(i + 1).trim();
  }
  return '';
}

// Does the text contain anything that reads as C? Prose and random words do not.
function looksLikeC(masked) {
  return [
    /^[ \t]*#\s*(include|define|ifn?def|if|endif|pragma)\b/m,
    /\b(if|for|while|switch)\s*\(/,
    /\b(printf|scanf|puts|gets|getchar|putchar|malloc|free|sizeof|strlen|strcpy|strcmp|fgets)\s*\(/,
    /\b(do|else)\s*\{/,
    /\b(int|char|float|double|long|short|unsigned|signed|void|struct|enum|static|const|size_t|bool)\b[\s*]+\w+\s*(=|;|\(|\[|,)/,
    /\breturn\b[^.;]*;/,
    /[\w\])]\s*(?:<<|>>|[-+*\/%&|^])?=(?!=)\s*[\w(\-"'&*]/,
    /\b\w+(\+\+|--)\s*;/,
    /\b\w+\s*\([^()]*\)\s*;/
  ].some((re) => re.test(masked));
}

const NOT_C_MESSAGE = 'This does not look like C code, so there is no structure to show. Paste C source (functions, loops, conditions, printf calls), or pick another language.';

function analyzeCLike(code) {
  const masked = maskCSource(code);
  if (!looksLikeC(masked)) {
    return { language: 'c', notCode: true, message: NOT_C_MESSAGE, nodes: [], connections: [] };
  }
  const nodes = [];
  const doBlocks = []; // depths of open "do {" blocks, so "} while (x);" is told apart from a while loop
  const addNode = (type, label, detail, depth) => nodes.push({ id: nodes.length, type, label, detail: detail || '', depth });
  addNode('start', 'Program Start', 'Entry point', 0);

  // `text` is the masked statement, `orig` the same span of the source (string contents intact).
  const handle = (text, orig, depth, term) => {
    const again = (rest) => { if (rest) handle(rest, orig.slice(orig.length - rest.length), depth + 1, term); };
    let m;
    if ((m = text.match(/^(case\b[^:]*|default)\s*:(?!:)\s*(.*)$/))) {
      addNode('condition', m[1].startsWith('case') ? `Case ${m[1].slice(4).trim()}` : 'Default case', 'Switch branch', depth);
      if (m[2]) handle(m[2], orig.slice(orig.length - m[2].length), depth, term);
      return;
    }
    if (/^for\s*\(/.test(text)) { addNode('loop-start', 'For Loop', 'Iteration start', depth); return again(afterParens(text)); }
    if (/^while\s*\(/.test(text)) {
      const rest = afterParens(text);
      if (term === ';' && !rest && doBlocks.length && doBlocks[doBlocks.length - 1] === depth) {
        doBlocks.pop();
        return addNode('condition', 'Do-While Condition', 'Repeat while true', depth);
      }
      addNode('loop-start', 'While Loop', 'Condition check', depth);
      return again(rest);
    }
    if (/^do\b/.test(text)) {
      if (term === '{') doBlocks.push(depth);
      addNode('loop-start', 'Do-While Loop', 'Body runs at least once', depth);
      return again(text.slice(2).trim());
    }
    if (/^switch\s*\(/.test(text)) { addNode('condition', 'Switch', 'Multi-way branch', depth); return again(afterParens(text)); }
    if (/^else\s+if\b/.test(text)) { addNode('condition', 'Else If', 'Alternative branch', depth); return again(afterParens(text)); }
    if (/^if\s*\(/.test(text)) { addNode('condition', 'If Statement', 'Branch check', depth); return again(afterParens(text)); }
    if (/^else\b/.test(text)) { addNode('condition', 'Else', 'Default branch', depth); return again(text.slice(4).trim()); }

    // "unsigned int f(...)", "static int f(...)", "int *f(...)": any type words, then name(params), then "{".
    if (term === '{' && depth === 0 && (m = text.match(/^(?:[A-Za-z_]\w*[\s*]+)*([A-Za-z_]\w*)\s*\(.*\)$/)) && !C_KEYWORDS.test(m[1])) {
      return addNode('function', `Function: ${m[1]}`, 'Declaration', depth);
    }
    if (/\bprintf\s*\(/.test(text)) {
      const q = orig.match(/printf\s*\(\s*"([^"]*)"/);
      return addNode('output', 'printf', clip(q ? q[1] : 'output', 30), depth);
    }
    if (/\bscanf\s*\(/.test(text)) return addNode('input', 'scanf', 'User input', depth);
    if (/^return\b/.test(text)) return addNode('return', 'Return', text.slice(6).trim() || 'value', depth);
    if (text === 'break') return addNode('operation', 'Break', 'Leave the loop or switch', depth);
    if (text === 'continue') return addNode('operation', 'Continue', 'Skip to the next iteration', depth);
    // The first "=" that is not part of ==, != <= or >=; compound forms (+=, <<= ...) keep their operator.
    if ((m = text.match(/^(?:[A-Za-z_]\w*[\s*]+)*\*?\s*([A-Za-z_]\w*(?:\s*\[[^\]]*\]|\.\w+|->\w+)*)\s*(<<|>>|[-+*\/%&|^])?=(?!=)\s*(.+)$/))) {
      return addNode('assignment', `${m[1]} ${m[2] || ''}=`, clip(m[3].trim(), 20), depth);
    }
    if (/^(\+\+|--)\s*\w+$|^\w+\s*(\+\+|--)$/.test(text)) return addNode('assignment', text, 'Increment or decrement', depth);
    if ((m = text.match(/^([A-Za-z_]\w*)\s*\(/)) && !C_KEYWORDS.test(m[1]) && term === ';') {
      return addNode('operation', `Call: ${m[1]}`, 'Function call', depth);
    }
  };

  splitCStatements(code, masked).forEach((s) => handle(s.text, s.orig, s.depth, s.term));

  if (nodes.length === 1) addNode('operation', 'Operations', 'Code operations', 0);
  addNode('end', 'Program End', 'Termination', 0);
  return { language: 'c', nodes, connections: generateConnections(nodes) };
}

function analyzeJavaScript(code) {
  const lines = code.split('\n');
  const depths = braceDepths(maskCSource(code).split('\n'));
  const nodes = [];
  let nodeId = 0;
  let depth = 0;
  
  const addNode = (type, label, detail = '') => {
    nodes.push({ id: nodeId++, type, label, detail, depth });
  };
  
  addNode('start', 'Script Start', 'Entry point');
  
  let inFunction = false;
  let functionName = '';
  let inLoop = false;
  let inCondition = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith('//') || line.startsWith('/*')) continue;
    depth = depths[i];
    
    if (line.match(/^function\s+\w+/) || line.match(/^\w+\s*=\s*function/) || line.match(/^const\s+\w+\s*=\s*\(/)) {
      const match = line.match(/function\s+(\w+)/) || line.match(/^(\w+)\s*=/);
      functionName = match ? match[1] : 'anonymous';
      inFunction = true;
      addNode('function', `Function: ${functionName}`, 'Function definition');
      continue;
    }
    
    if (line.match(/^const\s+\w+\s*=\s*\(?\s*async/)) {
      const match = line.match(/const\s+(\w+)/);
      functionName = match ? match[1] : 'async';
      addNode('function', `Async: ${functionName}`, 'Async function');
      continue;
    }
    
    if (line.includes('for(') || line.startsWith('for') || line.includes('.forEach') || line.includes('.map')) {
      inLoop = true;
      addNode('loop-start', 'Loop', 'Iteration');
      continue;
    }
    
    if (line.includes('while(') || line.startsWith('while')) {
      inLoop = true;
      addNode('loop-start', 'While Loop', 'Condition loop');
      continue;
    }
    
    if (line.includes('if(') || line.startsWith('if')) {
      inCondition = true;
      addNode('condition', 'If Statement', 'Branch');
      continue;
    }
    
    if (line.includes('console.log')) {
      const match = line.match(/console\.log\s*\(\s*(.+?)\s*\)/);
      const content = match ? match[1].trim() : 'output';
      addNode('output', 'console.log', clip(content, 25));
      continue;
    }
    
    if (line.includes('alert')) {
      addNode('output', 'alert', 'User notification');
      continue;
    }
    
    if (line.includes('return') && !line.includes('//')) {
      const match = line.match(/return\s*([^;]+)/);
      const value = match ? match[1].trim() : '';
      addNode('return', 'Return', value || 'value');
      continue;
    }
    
    if (line.includes('const ') || line.includes('let ') || line.includes('var ')) {
      const match = line.match(/(const|let|var)\s+(\w+)/);
      if (match) {
        addNode('assignment', `${match[2]}`, 'Variable declaration');
      }
      continue;
    }
    
    if (line.includes('=>')) {
      addNode('function', 'Arrow Function', 'ES6 arrow');
      continue;
    }
    
    if (line.includes('document.getElementById') || line.includes('document.querySelector')) {
      addNode('dom', 'DOM Access', 'Element selection');
      continue;
    }
    
    if (line.includes('addEventListener')) {
      addNode('event', 'Event Listener', 'Event binding');
      continue;
    }
  }
  
  if (nodes.length === 1) {
    addNode('operation', 'Operations', 'JavaScript operations');
  }
  
  depth = 0;
  addNode('end', 'Script End', 'Completion');
  
  return {
    language: 'javascript',
    nodes,
    connections: generateConnections(nodes)
  };
}

function analyzeHTML(code) {
  const nodes = [];
  let nodeId = 0;
  
  const addNode = (type, label, detail = '', depth = 0) => {
    nodes.push({ id: nodeId++, type, label, detail, depth });
  };
  
  addNode('root', 'HTML Document', 'Root element', 0);
  
  const tagRegex = /<(\/?)(\w+)[^>]*>/g;
  let match;
  const stack = [];
  
  while ((match = tagRegex.exec(code)) !== null) {
    const [, closing, tagName] = match;
    const cleanTag = tagName.toLowerCase();
    
    if (['!DOCTYPE', 'html', 'head', 'body', 'script', 'style'].includes(cleanTag)) {
      continue;
    }
    
    if (cleanTag === 'meta' || cleanTag === 'link' || cleanTag === 'br' || cleanTag === 'img' || cleanTag === 'input' || cleanTag === 'hr') {
      addNode('element', `<${cleanTag}>`, 'Self-closing', stack.length);
      continue;
    }
    
    if (closing) {
      if (stack.length > 0 && stack[stack.length - 1] === cleanTag) {
        stack.pop();
      }
    } else {
      stack.push(cleanTag);
      addNode('element', `<${cleanTag}>`, `Line ${code.substring(0, match.index).split('\n').length}`, stack.length);
    }
  }
  
  if (nodes.length <= 1) {
    const lines = code.split('\n').filter(l => l.trim().startsWith('<'));
    lines.forEach((line, i) => {
      const match = line.match(/<(\w+)/);
      if (match) {
        addNode('element', `<${match[1]}>`, `Line ${i + 1}`, 1);
      }
    });
  }
  
  return {
    language: 'html',
    nodes,
    tree: true,
    connections: generateTreeConnections(nodes)
  };
}

function analyzeCSS(code) {
  const nodes = [];
  let nodeId = 0;
  
  const addNode = (type, label, detail = '') => {
    nodes.push({ id: nodeId++, type, label, detail });
  };
  
  addNode('start', 'CSS Rules', 'Stylesheet');
  
  const ruleRegex = /([^{}]+)\{([^}]*)\}/g;
  let match;
  
  while ((match = ruleRegex.exec(code)) !== null) {
    const selector = match[1].trim();
    const properties = match[2].trim();
    
    if (selector.startsWith('@') || !selector) continue;
    
    addNode('rule', selector, 'CSS Selector');
    
    const propLines = properties.split(';').filter(p => p.trim());
    propLines.forEach(prop => {
      const [key, ...valueParts] = prop.split(':');
      if (key && valueParts.length > 0) {
        addNode('property', key.trim(), clip(valueParts.join(':').trim(), 30), 1);
      }
    });
  }
  
  if (nodes.length === 1) {
    const lines = code.split('\n').filter(l => l.includes(':'));
    lines.forEach(line => {
      const colonIndex = line.indexOf(':');
      if (colonIndex > 0) {
        const key = line.substring(0, colonIndex).trim();
        const value = line.substring(colonIndex + 1).trim();
        if (key) {
          addNode('property', key, clip(value, 40));
        }
      }
    });
  }
  
  addNode('end', 'End of Styles', 'Complete');
  
  return {
    language: 'css',
    nodes,
    connections: generateConnections(nodes)
  };
}

function generateConnections(nodes) {
  const connections = [];
  for (let i = 0; i < nodes.length - 1; i++) {
    connections.push({ from: nodes[i].id, to: nodes[i + 1].id });
  }
  return connections;
}

function generateTreeConnections(nodes) {
  const connections = [];
  const depthStack = [];
  
  nodes.forEach(node => {
    if (node.type === 'root') {
      depthStack[0] = node.id;
      return;
    }
    
    const parentDepth = node.depth - 1;
    while (depthStack.length > parentDepth + 1) {
      depthStack.pop();
    }
    
    if (depthStack[parentDepth] !== undefined) {
      connections.push({ from: depthStack[parentDepth], to: node.id });
    }
    
    depthStack[node.depth] = node.id;
  });
  
  return connections;
}

// Node kinds map to a Material Symbol and a short plain-language kind label.
const ANALYZER_KINDS = {
  start: ['play_arrow', 'start'], end: ['stop', 'end'], function: ['functions', 'function'],
  'loop-start': ['loop', 'repeats'], condition: ['call_split', 'decision'], output: ['output', 'output'],
  input: ['input', 'input'], return: ['reply', 'return'], assignment: ['arrow_forward', 'assignment'],
  operation: ['settings', 'operation'], element: ['code', 'element'], rule: ['style', 'rule'],
  property: ['tune', 'property'], dom: ['web', 'DOM'], event: ['touch_app', 'event'], root: ['account_tree', 'root']
};

// Indented structure tree. Indentation uses the depth the engine reports (block nesting for C and
// JavaScript, element nesting for HTML, properties under CSS rules).
function renderLogicAnalysis(result, containerId = 'logicAnalysisContainer') {
  const container = document.getElementById(containerId);
  if (!container) return '<div class="feedback bad">Container not found</div>';

  if (result.notCode) {
    const html = `<div class="feedback bad"><strong>Not C code</strong>${escapeHtml(result.message)}</div>`;
    container.innerHTML = html;
    return html;
  }

  if (result.error) {
    const html = `<div class="feedback bad"><strong>Could not show structure</strong>${escapeHtml(result.error)}</div>`;
    container.innerHTML = html;
    return html;
  }

  const items = result.nodes.map((node) => {
    const [icon, kind] = ANALYZER_KINDS[node.type] || ANALYZER_KINDS.operation;
    const depth = Number.isFinite(node.depth) ? Math.max(0, Math.min(node.depth, 8)) : 0;
    return `<li class="atree-node" data-type="${escapeHtml(node.type)}" style="--d:${depth}">
      <span aria-hidden="true" class="material-symbols-outlined atree-icon" title="${escapeHtml(kind)}">${icon}</span>
      <span class="atree-label">${escapeHtml(node.label)}</span>
      ${node.detail ? `<span class="atree-detail">${escapeHtml(node.detail)}</span>` : ''}
    </li>`;
  }).join('');

  const html = `<ul class="atree" aria-label="Code structure">${items}</ul>`;
  container.innerHTML = html;
  return html;
}

function analyzeAndRender(code, language, containerId) {
  if (!code) {
    const container = document.getElementById(containerId);
    if (container) {
      container.innerHTML = '<div class="feedback bad"><strong>Nothing to show</strong>Paste some code first.</div>';
    }
    return;
  }
  
  const result = analyzeCodeLogic(code, language);
  return renderLogicAnalysis(result, containerId);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    analyzeCodeLogic,
    renderLogicAnalysis,
    analyzeAndRender
  };
}