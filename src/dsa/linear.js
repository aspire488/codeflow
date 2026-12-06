// Stacks and queues (modules 4 and 5). Every lab runs a real array, real indexes and
// real recursion; views are read back from that state. Invalid operations (overflow,
// underflow, a restricted deque end) are recorded as steps, not thrown.
(function () {
  const MAX_OPS = 30;
  const OPS_PATTERN = '^[a-z0-9, -]+$';
  const list = (items, none = '(empty)') => (items.length ? items.join(' ') : none);

  // "push 3, pop" -> [{ cmd: 'push', args: [3] }, { cmd: 'pop', args: [] }], checked against spec { cmd: argCount }.
  function parseOps(text, spec) {
    const ops = String(text).split(',').map((part) => part.trim()).filter(Boolean).map((part) => {
      const [cmd, ...args] = part.toLowerCase().split(/\s+/);
      if (!Object.prototype.hasOwnProperty.call(spec, cmd)) throw new Error(`Unknown operation "${cmd}". Use: ${Object.keys(spec).join(', ')}.`);
      if (args.length !== spec[cmd] || args.some((a) => !/^-?\d{1,4}$/.test(a))) throw new Error(`"${cmd}" needs ${spec[cmd]} whole number(s) of up to 4 digits.`);
      return { cmd, args: args.map(Number) };
    });
    if (!ops.length) throw new Error('Enter at least one operation.');
    if (ops.length > MAX_OPS) throw new Error(`Use at most ${MAX_OPS} operations.`);
    return ops;
  }

  const opsInput = (defaultText, help) => ({ key: 'ops', label: 'Operations', type: 'text', default: defaultText, maxLength: 140, pattern: OPS_PATTERN, patternHelp: help });

  // ---------------------------------------------------------------- stacks

  const STACK_SPEC = { push: 1, pop: 0, peek: 0, isempty: 0, isfull: 0 };

  dsaRegisterAlgo({
    id: 'stack-ops',
    title: 'Stack operations: push, pop, peek',
    group: 'Stacks',
    kind: 'stack',
    lesson: 'dsa-stack-adt',
    summary: 'Runs a script of stack operations on a real array and reports overflow and underflow.',
    inputs: [
      opsInput('push 3, push 4, push 5, pop, peek', 'use push N, pop, peek, isempty, isfull separated by commas'),
      { key: 'capacity', label: 'Capacity', type: 'int', default: 4, minValue: 1, maxValue: 10 },
      { key: 'mode', label: 'Storage: 0 fixed array, 1 array that doubles, 2 linked list', type: 'int', default: 0, minValue: 0, maxValue: 2 }
    ],
    code: [
      'push(v): if top == capacity - 1: overflow',
      '         else top = top + 1; data[top] = v',
      'pop():   if top == -1: underflow',
      '         else v = data[top]; top = top - 1; return v',
      'peek():  if top == -1: underflow, else return data[top]',
      'isEmpty: top == -1.   isFull: top == capacity - 1'
    ],
    run({ ops, capacity, mode }) {
      const script = parseOps(ops, STACK_SPEC);
      const trace = new DsaTrace('stack');
      const label = ['fixed array', 'array that doubles when full', 'linked list (top is the head)'][mode];
      const data = [];
      let cap = mode === 2 ? Infinity : capacity;
      let top = -1;
      let over = 0;
      let under = 0;
      const out = [];
      const snap = (msg, marks, line) => trace.step(msg, {
        items: data.slice(0, top + 1), capacity: cap === Infinity ? undefined : cap, marks, label
      }, { line, vars: { top, size: top + 1, capacity: cap === Infinity ? 'unbounded' : cap }, panels: out.length ? [{ title: 'Values returned by pop and peek', items: out }] : [] });
      snap(`Start: an empty stack (${label}). top is -1, which means "no element".`, {});
      script.forEach(({ cmd, args }) => {
        if (cmd === 'push') {
          const v = args[0];
          if (top === cap - 1 && mode === 1) {
            const old = cap;
            cap *= 2;
            snap(`push ${v}: the array is full (${old} of ${old}), so it grows to ${cap} first. This is the realloc step; the existing values are kept.`, { [top]: 'compare' }, 1);
          }
          if (top === cap - 1) {
            over += 1;
            snap(`push ${v}: OVERFLOW. top is ${top} and capacity is ${cap}, so there is no free slot. The stack is unchanged.`, { [top]: 'error' }, 1);
            return;
          }
          top += 1;
          data[top] = v;
          snap(mode === 2
            ? `push ${v}: a new node holding ${v} becomes the head, which is the top.`
            : `push ${v}: top moves from ${top - 1} to ${top}, then ${v} is stored in data[${top}].`, { [top]: 'active' }, 2);
        } else if (cmd === 'pop') {
          if (top === -1) {
            under += 1;
            snap('pop: UNDERFLOW. The stack is empty (top is -1), so there is nothing to remove.', {}, 3);
            return;
          }
          const v = data[top];
          top -= 1;
          out.push(v);
          snap(`pop: returns ${v} and top moves down to ${top}. The old value may still sit in memory, but it is no longer part of the stack.`, top >= 0 ? { [top]: 'active' } : {}, 4);
        } else if (cmd === 'peek') {
          if (top === -1) {
            under += 1;
            snap('peek: UNDERFLOW. An empty stack has no top element.', {}, 5);
            return;
          }
          out.push(data[top]);
          snap(`peek: the top element is ${data[top]}. Nothing is removed and top stays ${top}.`, { [top]: 'found' }, 5);
        } else if (cmd === 'isempty') {
          snap(`isEmpty: top == -1 is ${top === -1}.`, {}, 6);
        } else {
          snap(`isFull: top == capacity - 1 is ${top === cap - 1}${cap === Infinity ? ' (a linked stack has no fixed capacity, only the heap limit)' : ''}.`, {}, 6);
        }
      });
      return trace.finish(`stack: ${list(data.slice(0, top + 1))} | overflow: ${over} | underflow: ${under}${mode === 1 ? ` | capacity: ${cap}` : ''}`);
    }
  });

  const BRACKETS = { ')': '(', ']': '[', '}': '{' };

  dsaRegisterAlgo({
    id: 'stack-balanced',
    title: 'Balanced parentheses',
    group: 'Stack applications',
    kind: 'stack',
    lesson: 'dsa-stack-balanced',
    summary: 'Pushes every opening bracket and pops it when the matching closing bracket arrives.',
    inputs: [
      { key: 'text', label: 'Expression', type: 'text', default: '{a+(b*c)}[d]', maxLength: 40, pattern: '^[a-zA-Z0-9+*/=()\\[\\]{} -]+$', patternHelp: 'use letters, digits, + * / = - and the brackets ( ) [ ] { }' }
    ],
    code: [
      'for each character c, left to right:',
      '  if c is an opener ( [ {: push it',
      '  if c is a closer ) ] }:',
      '     if the stack is empty: unbalanced',
      '     if top does not match c: unbalanced',
      '     otherwise pop',
      'at the end: balanced only if the stack is empty'
    ],
    run({ text }) {
      const trace = new DsaTrace('stack');
      const stack = [];
      const snap = (msg, marks, line, vars) => trace.step(msg, { items: stack.map((s) => s.ch), marks, label: 'unmatched openers' }, { line, vars });
      snap(`Start: scan "${text}" from left to right. Only brackets matter; other characters are skipped.`, {});
      for (let i = 0; i < text.length; i += 1) {
        const ch = text[i];
        if ('([{'.includes(ch)) {
          stack.push({ ch, idx: i });
          snap(`Index ${i}: "${ch}" opens a group, so push it and wait for its partner.`, { [stack.length - 1]: 'active' }, 2, { i, char: ch });
        } else if (BRACKETS[ch]) {
          if (!stack.length) {
            snap(`Index ${i}: "${ch}" closes a group, but the stack is empty, so nothing is open. Unbalanced.`, {}, 4, { i, char: ch });
            return trace.finish(`unbalanced at ${i}`);
          }
          const top = stack[stack.length - 1];
          if (top.ch !== BRACKETS[ch]) {
            snap(`Index ${i}: "${ch}" needs "${BRACKETS[ch]}" on top, but the top is "${top.ch}" from index ${top.idx}. The groups cross. Unbalanced.`, { [stack.length - 1]: 'error' }, 5, { i, char: ch });
            return trace.finish(`unbalanced at ${i}`);
          }
          stack.pop();
          snap(`Index ${i}: "${ch}" matches the top "${top.ch}" from index ${top.idx}, so pop it.`, stack.length ? { [stack.length - 1]: 'found' } : {}, 6, { i, char: ch });
        }
      }
      if (stack.length) {
        const top = stack[stack.length - 1];
        snap(`The text ended but ${stack.length} opener(s) are still on the stack. The nearest unmatched one is "${top.ch}" at index ${top.idx}. Unbalanced.`, { [stack.length - 1]: 'error' }, 7);
        return trace.finish(`unbalanced at ${top.idx}`);
      }
      snap('The text ended and the stack is empty, so every opener found its closer. Balanced.', {}, 7);
      return trace.finish('balanced');
    }
  });

  const PREC = { '^': 3, '*': 2, '/': 2, '+': 1, '-': 1 };
  const EXPR_PATTERN = '^[a-zA-Z0-9+*/^() -]+$';
  const EXPR_HELP = 'use single letters or digits, + - * / ^ and parentheses';

  // Shunting-yard on a stack of operators. prefix = true runs the variant used on a reversed expression.
  function convert(chars, prefix, trace) {
    const stack = [];
    const out = [];
    const snap = (msg, marks, line, i, ch) => trace.step(msg, { items: stack.slice(), marks, label: 'operator stack' }, {
      line, vars: ch === undefined ? {} : { i, symbol: ch }, panels: [{ title: prefix ? 'Output (still reversed)' : 'Output', items: out.slice() }]
    });
    const pops = (top, cur) => PREC[top] > PREC[cur] || (PREC[top] === PREC[cur] && (prefix ? cur === '^' : cur !== '^'));
    for (let i = 0; i < chars.length; i += 1) {
      const ch = chars[i];
      if (/[a-z0-9]/i.test(ch)) {
        out.push(ch);
        snap(`"${ch}" is an operand, so it goes straight to the output. Operands never wait on the stack.`, {}, 2, i, ch);
      } else if (ch === '(') {
        stack.push(ch);
        snap('"(" is pushed. It marks where a group begins and blocks the operators below it.', { [stack.length - 1]: 'active' }, 3, i, ch);
      } else if (ch === ')') {
        while (stack.length && stack[stack.length - 1] !== '(') out.push(stack.pop());
        if (!stack.length) {
          snap('")" found no "(" on the stack, so the parentheses do not match.', {}, 4, i, ch);
          return 'invalid';
        }
        stack.pop();
        snap('")" pops operators to the output until it reaches "(", then discards the "(".', {}, 4, i, ch);
      } else {
        const popped = [];
        while (stack.length && stack[stack.length - 1] !== '(' && pops(stack[stack.length - 1], ch)) popped.push(out[out.push(stack.pop()) - 1]);
        stack.push(ch);
        snap(popped.length
          ? `"${ch}" arrives. ${popped.join(' ')} on the stack binds at least as tightly, so ${popped.length > 1 ? 'they move' : 'it moves'} to the output first. Then "${ch}" is pushed.`
          : `"${ch}" arrives. The top does not bind tighter, so nothing is popped and "${ch}" is pushed.`, { [stack.length - 1]: 'active' }, 5, i, ch);
      }
    }
    while (stack.length) {
      const op = stack.pop();
      if (op === '(') {
        snap('The expression ended with "(" still open, so the parentheses do not match.', {}, 6);
        return 'invalid';
      }
      out.push(op);
    }
    snap('The input is finished, so every operator left on the stack moves to the output.', {}, 6);
    return out.join('');
  }

  const swapParens = (c) => (c === '(' ? ')' : c === ')' ? '(' : c);

  dsaRegisterAlgo({
    id: 'stack-infix-postfix',
    title: 'Infix to postfix',
    group: 'Stack applications',
    kind: 'stack',
    lesson: 'dsa-stack-postfix',
    summary: 'Converts an infix expression with an operator stack, using precedence and associativity.',
    inputs: [{ key: 'text', label: 'Infix expression', type: 'text', default: 'a+b*c', maxLength: 30, pattern: EXPR_PATTERN, patternHelp: EXPR_HELP }],
    code: [
      'for each symbol, left to right:',
      '  operand: append to output',
      '  "(": push',
      '  ")": pop to output until "(", discard it',
      '  operator: pop while top binds tighter (or equal and left-associative), then push',
      'at the end: pop every remaining operator to the output'
    ],
    run({ text }) {
      const trace = new DsaTrace('stack');
      const chars = [...text.replace(/\s/g, '')];
      trace.step(`Start: convert ${chars.join('')} to postfix. Precedence from high to low: ^, then * and /, then + and -.`, { items: [], marks: {}, label: 'operator stack' }, { panels: [{ title: 'Output', items: [] }] });
      return trace.finish(convert(chars, false, trace));
    }
  });

  dsaRegisterAlgo({
    id: 'stack-infix-prefix',
    title: 'Infix to prefix',
    group: 'Stack applications',
    kind: 'stack',
    lesson: 'dsa-stack-prefix',
    summary: 'Reverses the expression, swaps the brackets, converts with the stack, then reverses the output.',
    inputs: [{ key: 'text', label: 'Infix expression', type: 'text', default: 'a+b*c', maxLength: 30, pattern: EXPR_PATTERN, patternHelp: EXPR_HELP }],
    code: [
      'reverse the expression and swap ( with )',
      'for each symbol: operand to output; "(" push; ")" pop to "("',
      '  operator: pop while top binds tighter,',
      '            or equal and the operator is ^ (right-associative); then push',
      'pop every remaining operator to the output',
      'reverse the output'
    ],
    run({ text }) {
      const trace = new DsaTrace('stack');
      const reversed = [...text.replace(/\s/g, '')].reverse().map(swapParens);
      trace.step(`Start: reverse ${text.replace(/\s/g, '')} and swap the brackets to get ${reversed.join('')}.`, { items: [], marks: {}, label: 'operator stack' }, { line: 1, panels: [{ title: 'Output (still reversed)', items: [] }] });
      const result = convert(reversed, true, trace);
      if (result === 'invalid') return trace.finish('invalid');
      const prefix = [...result].reverse().join('');
      trace.step(`Reverse the output ${result} to get the prefix expression ${prefix}.`, { items: [], marks: {}, label: 'operator stack' }, { line: 6, panels: [{ title: 'Prefix', items: [...prefix] }] });
      return trace.finish(prefix);
    }
  });

  const INT_LIMIT = 2147483647;

  function applyOp(op, left, right) {
    if (op === '+') return left + right;
    if (op === '-') return left - right;
    if (op === '*') return left * right;
    return Math.trunc(left / right);
  }

  // Shared by postfix (left to right) and prefix (right to left) evaluation.
  function evaluate(text, prefix, trace) {
    const tokens = text.split(/\s+/).filter(Boolean);
    tokens.forEach((t) => { if (!/^\d{1,4}$/.test(t) && !/^[+\-*/]$/.test(t)) throw new Error(`"${t}" is not a number (0-9999) or one of + - * /. Separate tokens with spaces.`); });
    const stack = [];
    const snap = (msg, marks, line, vars) => trace.step(msg, { items: stack.slice(), marks, label: 'operand stack' }, { line, vars });
    snap(`Start: evaluate ${tokens.join(' ')}, reading ${prefix ? 'right to left' : 'left to right'} with an empty operand stack.`, {});
    const order = prefix ? tokens.slice().reverse() : tokens;
    for (let i = 0; i < order.length; i += 1) {
      const t = order[i];
      if (/^\d+$/.test(t)) {
        stack.push(Number(t));
        snap(`${t} is an operand, so push it.`, { [stack.length - 1]: 'active' }, 2, { token: t });
        continue;
      }
      if (stack.length < 2) {
        snap(`"${t}" needs two operands but the stack holds ${stack.length}. The expression is malformed.`, {}, 3, { token: t });
        return 'error: not enough operands';
      }
      const first = stack.pop();
      const second = stack.pop();
      // Postfix: the value pushed first is the left operand. Prefix, scanned backwards: the first pop is the left operand.
      const left = prefix ? first : second;
      const right = prefix ? second : first;
      if (t === '/' && right === 0) {
        snap(`"${t}" would compute ${left} / 0. Division by zero is undefined, so evaluation stops.`, {}, 3, { token: t, left, right });
        return 'error: division by zero';
      }
      const value = applyOp(t, left, right);
      if (Math.abs(value) > INT_LIMIT) {
        snap(`${left} ${t} ${right} = ${value} does not fit in a 32-bit int, so evaluation stops.`, {}, 3, { token: t, left, right });
        return 'error: overflow';
      }
      stack.push(value);
      snap(`"${t}" pops ${first} then ${second}. Left operand ${left}, right operand ${right}: ${left} ${t} ${right} = ${value}. Push ${value}.`, { [stack.length - 1]: 'found' }, 3, { token: t, left, right });
    }
    if (stack.length !== 1) {
      snap(`The expression ended with ${stack.length} values on the stack instead of 1, so it is incomplete.`, {}, 4);
      return 'error: expression is incomplete';
    }
    snap(`The expression ended with exactly one value on the stack: ${stack[0]}. That is the answer.`, { 0: 'found' }, 4);
    return String(stack[0]);
  }

  dsaRegisterAlgo({
    id: 'stack-postfix-eval',
    title: 'Postfix evaluation',
    group: 'Stack applications',
    kind: 'stack',
    lesson: 'dsa-stack-eval',
    summary: 'Scans left to right: push operands, and let each operator pop two and push the result.',
    inputs: [{ key: 'text', label: 'Postfix expression (tokens separated by spaces)', type: 'text', default: '2 3 4 * +', maxLength: 40, pattern: '^[0-9+*/ -]+$', patternHelp: 'use numbers and + - * / separated by spaces' }],
    code: [
      'for each token, left to right:',
      '  number: push it',
      '  operator: right = pop; left = pop; push left op right',
      'at the end exactly one value must remain: the answer'
    ],
    run({ text }) {
      const trace = new DsaTrace('stack');
      return trace.finish(evaluate(text, false, trace));
    }
  });

  dsaRegisterAlgo({
    id: 'stack-prefix-eval',
    title: 'Prefix evaluation',
    group: 'Stack applications',
    kind: 'stack',
    lesson: 'dsa-stack-eval',
    summary: 'Scans right to left: push operands, and let each operator pop two and push the result.',
    inputs: [{ key: 'text', label: 'Prefix expression (tokens separated by spaces)', type: 'text', default: '+ 2 * 3 4', maxLength: 40, pattern: '^[0-9+*/ -]+$', patternHelp: 'use numbers and + - * / separated by spaces' }],
    code: [
      'for each token, right to left:',
      '  number: push it',
      '  operator: left = pop; right = pop; push left op right',
      'at the end exactly one value must remain: the answer'
    ],
    run({ text }) {
      const trace = new DsaTrace('stack');
      return trace.finish(evaluate(text, true, trace));
    }
  });

  dsaRegisterAlgo({
    id: 'stack-call',
    title: 'Recursion and the call stack',
    group: 'Stack applications',
    kind: 'stack',
    lesson: 'dsa-stack-calls',
    summary: 'Runs a real recursive factorial and shows one stack frame per active call.',
    inputs: [{ key: 'n', label: 'n', type: 'int', default: 4, minValue: 0, maxValue: 8 }],
    code: [
      'fact(k):                      <- a frame is pushed',
      '  if k <= 1: return 1         <- base case, no further call',
      '  return k * fact(k - 1)      <- waits for the deeper call',
      'when fact returns, its frame is popped'
    ],
    run({ n }) {
      const trace = new DsaTrace('stack');
      const frames = [];
      let deepest = 0;
      const snap = (msg, marks, line, k) => trace.step(msg, { items: frames.map((f) => f.label), marks, label: 'call stack (bottom is main)' }, { line, vars: { k, depth: frames.length } });
      const fact = (k) => {
        const frame = { label: `fact(${k})` };
        frames.push(frame);
        deepest = Math.max(deepest, frames.length);
        snap(`Call fact(${k}): a new frame holding k = ${k} is pushed on top of the call stack.`, { [frames.length - 1]: 'active' }, 1, k);
        let value;
        if (k <= 1) {
          value = 1;
          frame.label = `fact(${k}) returns 1`;
          snap(`k is ${k}, which is 1 or less. This is the base case: return 1 with no further call.`, { [frames.length - 1]: 'found' }, 2, k);
        } else {
          const inner = fact(k - 1);
          value = k * inner;
          frame.label = `fact(${k}) returns ${value}`;
          snap(`Back in fact(${k}): the deeper call returned ${inner}, so ${k} * ${inner} = ${value}.`, { [frames.length - 1]: 'found' }, 3, k);
        }
        frames.pop();
        return value;
      };
      const result = fact(n);
      snap(`Every frame has been popped. fact(${n}) = ${result}, and the deepest the stack got was ${deepest} frame(s).`, {}, 4, n);
      return trace.finish(`fact(${n}) = ${result} | max depth: ${deepest}`);
    }
  });

  // ---------------------------------------------------------------- queues

  const QUEUE_SPEC = { enqueue: 1, dequeue: 0, front: 0, isempty: 0, isfull: 0 };

  // Linear array queue: front and rear only ever move right, and a dequeued slot is never reused.
  class LinearQueue {
    constructor(cap) {
      this.cap = cap;
      this.slots = new Array(cap).fill(null);
      this.front = 0;
      this.rear = -1;
    }
    get empty() { return this.front > this.rear; }
    get full() { return this.rear === this.cap - 1; }
    items() { return this.slots.slice(this.front, this.rear + 1); }
    view(marks = {}) {
      const dim = {};
      for (let i = 0; i < Math.min(this.front, this.cap); i += 1) dim[i] = 'dim';
      return {
        slots: this.slots.map((v, i) => (i >= this.front && i <= this.rear ? v : null)),
        front: this.empty ? -1 : this.front, rear: this.empty ? -1 : this.rear, capacity: this.cap, circular: false, marks: { ...dim, ...marks }
      };
    }
  }

  dsaRegisterAlgo({
    id: 'queue-ops',
    title: 'Queue operations: enqueue, dequeue, front',
    group: 'Queues',
    kind: 'queue',
    lesson: 'dsa-queue-adt',
    summary: 'Runs operations on a plain array queue where front and rear only move right.',
    inputs: [
      opsInput('enqueue 3, enqueue 4, enqueue 5, dequeue, front', 'use enqueue N, dequeue, front, isempty, isfull separated by commas'),
      { key: 'capacity', label: 'Capacity', type: 'int', default: 4, minValue: 1, maxValue: 10 }
    ],
    code: [
      'enqueue(v): if rear == capacity - 1: overflow',
      '            else rear = rear + 1; data[rear] = v',
      'dequeue():  if front > rear: underflow',
      '            else v = data[front]; front = front + 1',
      'front():    if front > rear: underflow, else data[front]',
      'isEmpty: front > rear.   isFull: rear == capacity - 1'
    ],
    run({ ops, capacity }) {
      const script = parseOps(ops, QUEUE_SPEC);
      const trace = new DsaTrace('queue');
      const q = new LinearQueue(capacity);
      let over = 0;
      let under = 0;
      const out = [];
      const snap = (msg, marks, line) => trace.step(msg, q.view(marks), { line, vars: { front: q.front, rear: q.rear, size: q.items().length }, panels: out.length ? [{ title: 'Values returned by dequeue and front', items: out }] : [] });
      snap('Start: an empty queue. front is 0 and rear is -1, so front > rear means empty.', {});
      script.forEach(({ cmd, args }) => {
        if (cmd === 'enqueue') {
          if (q.full) {
            over += 1;
            snap(`enqueue ${args[0]}: OVERFLOW. rear is ${q.rear}, the last slot, so there is nowhere to add. Slots before front are used up and cannot be reused.`, { [q.rear]: 'error' }, 1);
            return;
          }
          q.rear += 1;
          q.slots[q.rear] = args[0];
          snap(`enqueue ${args[0]}: rear moves to ${q.rear} and the value is stored there.`, { [q.rear]: 'active' }, 2);
        } else if (cmd === 'dequeue') {
          if (q.empty) {
            under += 1;
            snap(`dequeue: UNDERFLOW. front (${q.front}) is past rear (${q.rear}), so the queue is empty.`, {}, 3);
            return;
          }
          const v = q.slots[q.front];
          q.front += 1;
          out.push(v);
          snap(`dequeue: returns ${v} from the front and front moves to ${q.front}. The slot behind front is now wasted.`, q.empty ? {} : { [q.front]: 'active' }, 4);
        } else if (cmd === 'front') {
          if (q.empty) {
            under += 1;
            snap('front: UNDERFLOW. An empty queue has no front element.', {}, 5);
            return;
          }
          out.push(q.slots[q.front]);
          snap(`front: the first element is ${q.slots[q.front]} at index ${q.front}. Nothing is removed.`, { [q.front]: 'found' }, 5);
        } else if (cmd === 'isempty') {
          snap(`isEmpty: front > rear is ${q.empty}.`, {}, 6);
        } else {
          snap(`isFull: rear == capacity - 1 is ${q.full}.`, {}, 6);
        }
      });
      return trace.finish(`queue: ${list(q.items())} | front ${q.front} rear ${q.rear} | overflow ${over} | underflow ${under}`);
    }
  });

  dsaRegisterAlgo({
    id: 'queue-linear-waste',
    title: 'Linear queue wastes space',
    group: 'Queues',
    kind: 'queue',
    lesson: 'dsa-queue-linear',
    summary: 'Fills a linear queue, removes some items, then shows that the freed slots cannot be reused.',
    inputs: [
      { key: 'capacity', label: 'Capacity', type: 'int', default: 5, minValue: 2, maxValue: 8 },
      { key: 'removed', label: 'Items to dequeue before enqueueing again', type: 'int', default: 3, minValue: 0, maxValue: 8 }
    ],
    code: [
      'fill the queue: enqueue 1 .. capacity',
      'dequeue several items; front moves right',
      'enqueue again: rear == capacity - 1, so it is rejected',
      'the slots left of front are wasted'
    ],
    run({ capacity, removed }) {
      const k = Math.min(removed, capacity);
      const trace = new DsaTrace('queue');
      const q = new LinearQueue(capacity);
      const snap = (msg, marks, line) => trace.step(msg, q.view(marks), { line, vars: { front: q.front, rear: q.rear, wasted: q.front } });
      snap(`Start: an empty linear queue with ${capacity} slots.`, {});
      for (let v = 1; v <= capacity; v += 1) { q.rear += 1; q.slots[q.rear] = v; }
      snap(`Enqueue 1 to ${capacity}. rear is now ${q.rear}, the last slot, so the queue is full.`, { [q.rear]: 'active' }, 1);
      for (let i = 0; i < k; i += 1) {
        const v = q.slots[q.front];
        q.front += 1;
        snap(`Dequeue ${v}. front moves to ${q.front}. That slot is now behind front.`, q.empty ? {} : { [q.front]: 'active' }, 2);
      }
      const free = q.front;
      snap(`${free} slot(s) are free in memory, but rear is still ${q.rear}.`, {}, 3);
      snap(free > 0
        ? `Enqueue 99 is REJECTED: rear == capacity - 1 says full, even though ${free} of ${capacity} slots are empty. Those slots are wasted.`
        : 'Enqueue 99 is rejected because the queue really is full. Dequeue some items first to see the waste.', { [q.rear]: 'error' }, 3);
      return trace.finish(`wasted ${free} of ${capacity}`);
    }
  });

  // Circular array queue. front and rear wrap with % capacity; count tells full from empty.
  class CircularQueue {
    constructor(cap) {
      this.cap = cap;
      this.slots = new Array(cap).fill(null);
      this.front = 0;
      this.rear = cap - 1;
      this.count = 0;
    }
    items() { return Array.from({ length: this.count }, (_, i) => this.slots[(this.front + i) % this.cap]); }
    view(marks = {}) {
      const live = this.slots.map(() => null);
      for (let i = 0; i < this.count; i += 1) live[(this.front + i) % this.cap] = this.slots[(this.front + i) % this.cap];
      return { slots: live, front: this.count ? this.front : -1, rear: this.count ? this.rear : -1, capacity: this.cap, circular: true, marks };
    }
  }

  dsaRegisterAlgo({
    id: 'queue-circular',
    title: 'Circular queue',
    group: 'Queues',
    kind: 'queue',
    lesson: 'dsa-queue-circular',
    summary: 'Front and rear wrap around with % capacity, so freed slots are reused.',
    inputs: [
      opsInput('enqueue 1, enqueue 2, enqueue 3, dequeue, dequeue, enqueue 4, enqueue 5', 'use enqueue N, dequeue, front, isempty, isfull separated by commas'),
      { key: 'capacity', label: 'Capacity', type: 'int', default: 4, minValue: 1, maxValue: 10 }
    ],
    code: [
      'enqueue(v): if count == capacity: overflow',
      '            else rear = (rear + 1) % capacity; data[rear] = v; count++',
      'dequeue():  if count == 0: underflow',
      '            else v = data[front]; front = (front + 1) % capacity; count--',
      'front():    if count == 0: underflow, else data[front]',
      'isEmpty: count == 0.   isFull: count == capacity'
    ],
    run({ ops, capacity }) {
      const script = parseOps(ops, QUEUE_SPEC);
      const trace = new DsaTrace('queue');
      const q = new CircularQueue(capacity);
      let over = 0;
      let under = 0;
      const out = [];
      const snap = (msg, marks, line) => trace.step(msg, q.view(marks), { line, vars: { front: q.front, rear: q.rear, count: q.count }, panels: out.length ? [{ title: 'Values returned by dequeue and front', items: out }] : [] });
      snap(`Start: an empty circular queue of ${capacity}. front is 0, rear is ${capacity - 1} (one step behind front), count is 0.`, {});
      script.forEach(({ cmd, args }) => {
        if (cmd === 'enqueue') {
          if (q.count === q.cap) {
            over += 1;
            snap(`enqueue ${args[0]}: OVERFLOW. count == capacity (${q.count}), so every slot is in use. front and rear are untouched.`, { [q.rear]: 'error' }, 1);
            return;
          }
          const before = q.rear;
          q.rear = (q.rear + 1) % q.cap;
          q.slots[q.rear] = args[0];
          q.count += 1;
          snap(`enqueue ${args[0]}: rear = (${before} + 1) % ${q.cap} = ${q.rear}${q.rear < before ? ', so it wrapped around to the start' : ''}. Store the value there. count is ${q.count}.`, { [q.rear]: 'active' }, 2);
        } else if (cmd === 'dequeue') {
          if (q.count === 0) {
            under += 1;
            snap('dequeue: UNDERFLOW. count is 0, so the queue is empty.', {}, 3);
            return;
          }
          const before = q.front;
          const v = q.slots[before];
          q.front = (q.front + 1) % q.cap;
          q.count -= 1;
          out.push(v);
          snap(`dequeue: returns ${v}. front = (${before} + 1) % ${q.cap} = ${q.front}${q.front < before ? ', so it wrapped around to the start' : ''}. count is ${q.count}.`, q.count ? { [q.front]: 'active' } : {}, 4);
        } else if (cmd === 'front') {
          if (q.count === 0) {
            under += 1;
            snap('front: UNDERFLOW. An empty queue has no front element.', {}, 5);
            return;
          }
          out.push(q.slots[q.front]);
          snap(`front: the first element is ${q.slots[q.front]} at index ${q.front}.`, { [q.front]: 'found' }, 5);
        } else if (cmd === 'isempty') {
          snap(`isEmpty: count == 0 is ${q.count === 0}.`, {}, 6);
        } else {
          snap(`isFull: count == capacity is ${q.count === q.cap}.`, {}, 6);
        }
      });
      return trace.finish(`queue: ${list(q.items())} | front ${q.front} rear ${q.rear} | count ${q.count} | overflow ${over} | underflow ${under}`);
    }
  });

  // Double-ended queue on a circular array. restriction: 'none', 'input' (insert at rear only), 'output' (delete at front only).
  const DEQUE_SPEC = { addfront: 1, addrear: 1, delfront: 0, delrear: 0 };

  function registerDeque(id, title, restriction, defaultOps, summary, lesson) {
    dsaRegisterAlgo({
      id,
      title,
      group: 'Queues',
      kind: 'queue',
      lesson,
      summary,
      inputs: [
        opsInput(defaultOps, 'use addfront N, addrear N, delfront, delrear separated by commas'),
        { key: 'capacity', label: 'Capacity', type: 'int', default: 5, minValue: 1, maxValue: 10 }
      ],
      code: [
        'addFront(v): front = (front - 1 + capacity) % capacity; data[front] = v',
        'addRear(v):  data[(front + count) % capacity] = v',
        'delFront():  v = data[front]; front = (front + 1) % capacity',
        'delRear():   v = data[(front + count - 1) % capacity]',
        'every operation: overflow when count == capacity, underflow when count == 0',
        restriction === 'input' ? 'input-restricted: addFront is not allowed' : restriction === 'output' ? 'output-restricted: delRear is not allowed' : 'unrestricted: all four operations are allowed'
      ],
      run({ ops, capacity }) {
        const script = parseOps(ops, DEQUE_SPEC);
        const trace = new DsaTrace('queue');
        const slots = new Array(capacity).fill(null);
        let front = 0;
        let count = 0;
        let rejected = 0;
        const rear = () => (front + count - 1 + capacity) % capacity;
        const snap = (msg, marks, line) => {
          const live = slots.map(() => null);
          for (let i = 0; i < count; i += 1) live[(front + i) % capacity] = slots[(front + i) % capacity];
          trace.step(msg, { slots: live, front: count ? front : -1, rear: count ? rear() : -1, capacity, circular: true, marks }, { line, vars: { front, rear: count ? rear() : -1, count } });
        };
        const items = () => Array.from({ length: count }, (_, i) => slots[(front + i) % capacity]);
        snap(`Start: an empty ${restriction === 'none' ? '' : `${restriction}-restricted `}deque of ${capacity} slots.`, {});
        script.forEach(({ cmd, args }) => {
          const reject = (why, line) => { rejected += 1; snap(`${cmd}${args.length ? ` ${args[0]}` : ''}: REJECTED. ${why}`, {}, line); };
          if (restriction === 'input' && cmd === 'addfront') return reject('An input-restricted deque only accepts new items at the rear.', 6);
          if (restriction === 'output' && cmd === 'delrear') return reject('An output-restricted deque only removes items from the front.', 6);
          if (cmd === 'addfront' || cmd === 'addrear') {
            if (count === capacity) return reject(`OVERFLOW: count == capacity (${capacity}).`, 5);
            if (cmd === 'addfront') {
              const before = front;
              front = (front - 1 + capacity) % capacity;
              slots[front] = args[0];
              count += 1;
              snap(`addfront ${args[0]}: front = (${before} - 1 + ${capacity}) % ${capacity} = ${front}${front > before ? ', which wrapped backwards to the end' : ''}. Store ${args[0]} there.`, { [front]: 'active' }, 1);
            } else {
              const at = (front + count) % capacity;
              slots[at] = args[0];
              count += 1;
              snap(`addrear ${args[0]}: the slot after the rear is (${front} + ${count - 1}) % ${capacity} = ${at}. Store ${args[0]} there.`, { [at]: 'active' }, 2);
            }
          } else {
            if (count === 0) return reject('UNDERFLOW: the deque is empty.', 5);
            if (cmd === 'delfront') {
              const before = front;
              const v = slots[front];
              front = (front + 1) % capacity;
              count -= 1;
              snap(`delfront: returns ${v}. front = (${before} + 1) % ${capacity} = ${front}.`, count ? { [front]: 'active' } : {}, 3);
            } else {
              const at = rear();
              const v = slots[at];
              count -= 1;
              snap(`delrear: returns ${v} from index ${at}. front stays ${front}; the rear is now one slot earlier.`, count ? { [rear()]: 'active' } : {}, 4);
            }
          }
        });
        return trace.finish(`deque: ${list(items())} | rejected ${rejected}`);
      }
    });
  }

  registerDeque('deque-ops', 'Deque (double-ended queue)', 'none', 'addrear 1, addrear 2, addfront 9, delrear, delfront',
    'Inserts and deletes at both ends of a circular array.', 'dsa-queue-deque');
  registerDeque('deque-input-restricted', 'Input-restricted deque', 'input', 'addrear 1, addrear 2, addfront 9, delfront, delrear',
    'Insertion only at the rear; deletion at both ends. addfront is rejected.', 'dsa-queue-deque');
  registerDeque('deque-output-restricted', 'Output-restricted deque', 'output', 'addfront 1, addrear 2, delrear, delfront, delfront',
    'Deletion only at the front; insertion at both ends. delrear is rejected.', 'dsa-queue-deque');

  // Priority queue as a sorted array. Smaller number = higher priority; ties are served first-come first-served.
  const PQ_SPEC = { insert: 2, extract: 0, peek: 0 };

  dsaRegisterAlgo({
    id: 'pq-ops',
    title: 'Priority queue',
    group: 'Queues',
    kind: 'queue',
    lesson: 'dsa-queue-priority',
    summary: 'Keeps items sorted by priority with insertion; extract always removes the front. Equal priorities stay in arrival order.',
    inputs: [
      opsInput('insert 10 3, insert 20 1, insert 30 2, insert 40 1, extract, extract', 'use insert VALUE PRIORITY, extract, peek separated by commas'),
      { key: 'capacity', label: 'Capacity', type: 'int', default: 6, minValue: 1, maxValue: 10 }
    ],
    code: [
      'insert(v, p): if full: overflow',
      '   i = size; while i > 0 and prio[i-1] > p: shift item i-1 right, i = i - 1',
      '   place (v, p) at index i',
      'extract(): if empty: underflow, else take index 0 and shift the rest left',
      'peek(): index 0 is always the highest priority'
    ],
    run({ ops, capacity }) {
      const script = parseOps(ops, PQ_SPEC);
      const trace = new DsaTrace('queue');
      const arr = [];
      const served = [];
      const snap = (msg, marks, line) => trace.step(msg, {
        slots: Array.from({ length: capacity }, (_, i) => (arr[i] ? `${arr[i].value} (p${arr[i].prio})` : null)),
        front: arr.length ? 0 : -1, rear: arr.length ? arr.length - 1 : -1, capacity, circular: false, marks
      }, { line, vars: { size: arr.length }, panels: served.length ? [{ title: 'Served in order', items: served.map((s) => s) }] : [] });
      snap('Start: empty. A smaller priority number means more urgent. The array is kept sorted, so the front is always the next to serve.', {});
      script.forEach(({ cmd, args }) => {
        if (cmd === 'insert') {
          const [value, prio] = args;
          if (arr.length === capacity) {
            snap(`insert ${value} (p${prio}): OVERFLOW. All ${capacity} slots are used.`, { [capacity - 1]: 'error' }, 1);
            return;
          }
          let i = arr.length;
          while (i > 0 && arr[i - 1].prio > prio) i -= 1;
          arr.splice(i, 0, { value, prio });
          const shifted = arr.length - 1 - i;
          snap(`insert ${value} (p${prio}): go past items with priority greater than ${prio}; stop at index ${i} because everything before it is at least as urgent. ${shifted} later item(s) shift right, and ties stay behind earlier arrivals.`, { [i]: 'active' }, 3);
        } else if (cmd === 'extract') {
          if (!arr.length) {
            snap('extract: UNDERFLOW. The priority queue is empty.', {}, 4);
            return;
          }
          const item = arr.shift();
          served.push(item.value);
          snap(`extract: removes ${item.value} (p${item.prio}), the front item, and shifts the rest left.`, arr.length ? { 0: 'active' } : {}, 4);
        } else if (!arr.length) {
          snap('peek: UNDERFLOW. The priority queue is empty.', {}, 5);
        } else {
          snap(`peek: the next to serve is ${arr[0].value} (p${arr[0].prio}). Nothing is removed.`, { 0: 'found' }, 5);
        }
      });
      return trace.finish(`served ${list(served, 'none')} | waiting ${list(arr.map((a) => a.value), 'none')}`);
    }
  });

  dsaRegisterAlgo({
    id: 'queue-round-robin',
    title: 'Round-robin CPU scheduling',
    group: 'Queue applications',
    kind: 'queue',
    lesson: 'dsa-queue-scheduling',
    summary: 'Each process runs for at most one time quantum, then goes to the back of the ready queue.',
    inputs: [
      { key: 'bursts', label: 'Burst times (all arrive at time 0)', type: 'ints', default: '5 3 2', min: 1, max: 6 },
      { key: 'quantum', label: 'Time quantum', type: 'int', default: 2, minValue: 1, maxValue: 10 }
    ],
    code: [
      'ready queue = all processes, in order',
      'while the queue is not empty:',
      '  p = dequeue()',
      '  run p for min(quantum, remaining[p]); time += that',
      '  if remaining[p] > 0: enqueue(p)',
      '  else p is finished: record finish time = time'
    ],
    run({ bursts, quantum }) {
      if (bursts.some((b) => b < 1)) throw new Error('Burst times: use whole numbers of at least 1.');
      if (bursts.reduce((s, b) => s + Math.ceil(b / quantum), 0) > 120) throw new Error('That needs too many time slices to draw. Use smaller bursts or a larger quantum.');
      const n = bursts.length;
      const trace = new DsaTrace('queue');
      const q = new CircularQueue(n);
      const remaining = bursts.slice();
      const finish = new Array(n).fill(0);
      const done = [];
      const gantt = [];
      let time = 0;
      const push = (p) => { q.rear = (q.rear + 1) % n; q.slots[q.rear] = p; q.count += 1; };
      const pull = () => { const p = q.slots[q.front]; q.front = (q.front + 1) % n; q.count -= 1; return p; };
      const label = (p) => `P${p + 1}`;
      const snap = (msg, marks, line, running) => {
        const view = q.view(marks);
        view.slots = view.slots.map((p) => (p === null ? null : label(p)));
        trace.step(msg, view, { line, vars: { time, running: running === undefined ? '-' : label(running) }, panels: [{ title: 'Remaining time', items: remaining.map((r, p) => `${label(p)}: ${r}`) }, { title: 'Timeline', items: gantt.slice() }] });
      };
      bursts.forEach((_, p) => push(p));
      snap(`Start: all ${n} processes are in the ready queue in order. The quantum is ${quantum}.`, {}, 1);
      while (q.count) {
        const p = pull();
        const ran = Math.min(quantum, remaining[p]);
        gantt.push(`${label(p)} ${time}-${time + ran}`);
        time += ran;
        remaining[p] -= ran;
        snap(`Dequeue ${label(p)} and run it for ${ran} time unit(s), from ${time - ran} to ${time}. It has ${remaining[p]} left.`, q.count ? { [q.front]: 'active' } : {}, 4, p);
        if (remaining[p] > 0) {
          push(p);
          snap(`${label(p)} used its quantum but is not finished, so it goes to the back of the queue.`, { [q.rear]: 'active' }, 5, p);
        } else {
          finish[p] = time;
          done.push(label(p));
          snap(`${label(p)} is finished at time ${time}.`, {}, 6, p);
        }
      }
      return trace.finish(`order ${done.join(' ')} | finish ${finish.join(' ')} | waiting ${finish.map((f, p) => f - bursts[p]).join(' ')}`);
    }
  });

  // Fixed demo graph for the BFS lab. Neighbours are visited in ascending order.
  const BFS_EDGES = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [2, 5], [4, 6]];
  const BFS_POS = [[50, 10], [25, 35], [75, 35], [10, 65], [40, 65], [85, 65], [40, 92]];

  dsaRegisterAlgo({
    id: 'queue-bfs',
    title: 'Breadth-first search with a queue',
    group: 'Queue applications',
    kind: 'graph',
    lesson: 'dsa-queue-bfs',
    summary: 'Visits a graph level by level: dequeue a node, enqueue its unseen neighbours.',
    inputs: [{ key: 'start', label: 'Start node', type: 'int', default: 0, minValue: 0, maxValue: 6 }],
    code: [
      'mark start as seen; dist[start] = 0; enqueue(start)',
      'while the queue is not empty:',
      '  u = dequeue()',
      '  for each neighbour v of u (ascending):',
      '     if v is not seen: seen, dist[v] = dist[u] + 1, enqueue(v)'
    ],
    run({ start }) {
      const trace = new DsaTrace('graph');
      const adj = BFS_POS.map(() => []);
      BFS_EDGES.forEach(([u, v]) => { adj[u].push(v); adj[v].push(u); });
      adj.forEach((a) => a.sort((x, y) => x - y));
      const dist = BFS_POS.map(() => -1);
      const queue = [];
      const order = [];
      const state = {};
      const treeEdges = {};
      const snap = (msg, line, current) => trace.step(msg, {
        nodes: BFS_POS.map(([x, y], id) => ({ id: String(id), label: String(id), x, y, note: dist[id] >= 0 ? `d=${dist[id]}` : '' })),
        edges: BFS_EDGES.map(([u, v]) => ({ u: String(u), v: String(v) })),
        marks: { ...state },
        edgeMarks: { ...treeEdges }
      }, { line, vars: { current: current === undefined ? '-' : current }, panels: [{ title: 'Queue (front first)', items: queue.slice() }, { title: 'Visit order', items: order.slice() }] });
      dist[start] = 0;
      queue.push(start);
      state[start] = 'compare';
      snap(`Start at ${start}: mark it seen, distance 0, and enqueue it.`, 1);
      while (queue.length) {
        const u = queue.shift();
        order.push(u);
        state[u] = 'active';
        snap(`Dequeue ${u}. It is visited number ${order.length}.`, 3, u);
        adj[u].forEach((v) => {
          if (dist[v] === -1) {
            dist[v] = dist[u] + 1;
            queue.push(v);
            state[v] = 'compare';
            treeEdges[`${Math.min(u, v)}-${Math.max(u, v)}`] = 'found';
            snap(`${v} is new: seen, distance ${dist[v]}, enqueued behind everything already waiting.`, 5, u);
          } else {
            snap(`${v} is already seen, so it is skipped. This is what stops the search looping on a cycle.`, 5, u);
          }
        });
        state[u] = 'done';
      }
      snap('The queue is empty, so every reachable node has been visited.', 2);
      return trace.finish(`order ${order.join(' ')} | dist ${dist.join(' ')}`);
    }
  });
}());
