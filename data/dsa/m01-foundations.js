// Module 1: foundations. See docs/DSA-SPEC.md for the lesson contract.
dsaRegisterLessons('dsa-foundations', [
  {
    id: 'dsa-found-intro',
    title: 'What a data structure is, and how they are classified',
    covers: ['Introduction to data structures', 'Classification of data structures', 'Linear and non-linear data structures', 'Static and dynamic data structures'],
    concept: [
      'A data structure is a way of organising values in memory so that the operations you need (find one, add one, remove one, visit all) are cheap. The same ten numbers can sit in a row, in a chain of linked boxes, or in a tree. Each choice makes some operations fast and others slow, and choosing well is most of what this course is about.',
      'Data structures are classified in two ways. By shape: a linear structure (array, linked list, stack, queue) arranges elements in a single sequence where every element has at most one element before it and one after it. A non-linear structure (tree, graph) lets one element connect to several others, so no single line can describe it. By size: a static structure has a size fixed before the program runs (a C array declared as int a[5]), while a dynamic structure can grow or shrink while the program runs, usually by asking for memory with malloc or realloc.',
      'Above both sit the primitive types the language gives you (int, char, double) and below them the non-primitive structures you build from those types. Notice that "static" and "dynamic" describe when the size is decided, not whether the values change: you can overwrite every element of a static array.'
    ],
    diagram: {
      authored: true,
      kind: 'tree',
      view: {
        nodes: [
          { id: 'root', value: 'Data structures', left: null, right: null, children: ['prim', 'non'] },
          { id: 'prim', value: 'Primitive', left: null, right: null, children: [], note: 'int, char, double' },
          { id: 'non', value: 'Non-primitive', left: null, right: null, children: ['lin', 'nonlin'] },
          { id: 'lin', value: 'Linear', left: null, right: null, children: [], note: 'array, linked list, stack, queue' },
          { id: 'nonlin', value: 'Non-linear', left: null, right: null, children: [], note: 'tree, graph' }
        ],
        root: 'root',
        marks: {}
      },
      caption: 'Authored diagram: the usual classification. Arrays are static; linked lists and growable lists are dynamic. Both are linear.'
    },
    pseudocode: 'classify(structure):\n  if elements form one sequence (each has at most one next): linear\n  else (an element may have several successors): non-linear\n  if its size is fixed before the program runs: static\n  else (its size changes while the program runs): dynamic',
    lineNotes: [
      { lines: '5', text: 'A static structure: the compiler reserves exactly five ints. Its size can never change while the program runs.' },
      { lines: '8-12', text: 'A dynamic list needs three things: a pointer to the memory, how many elements are used (count) and how many fit (capacity).' },
      { lines: '15-25', text: 'list_append doubles the capacity with realloc when the block is full. If realloc fails the old block is still valid, so nothing is lost; the function reports failure by returning 0.' },
      { lines: '32-41', text: 'The loop prints count and capacity after each append. Capacity jumps 2, 4, 8 while count goes up by one: that is a dynamic structure resizing.' },
      { lines: '44-53', text: 'A tree stored as parent indexes. Node 0 has two successors, which is exactly what makes a tree non-linear.' }
    ],
    sampleInput: 'No keyboard input. main() reads from a static array, grows a dynamic list to five elements and prints a small tree.',
    dryRun: {
      authored: true,
      rows: [
        { step: 'append 11', state: 'count 1, capacity 2: first call allocates room for 2 (capacity was 0).' },
        { step: 'append 22', state: 'count 2, capacity 2: block is exactly full, no allocation needed.' },
        { step: 'append 33', state: 'count 2 equals capacity 2, so realloc to 4 first. count 3, capacity 4.' },
        { step: 'append 44', state: 'count 4, capacity 4: full again.' },
        { step: 'append 55', state: 'realloc to 8. count 5, capacity 8. The static array never changed size.' }
      ]
    },
    time: {
      best: 'O(1): reading one element of an array by position',
      average: 'O(n) for a list search; O(1) for array access',
      worst: 'O(n): growing a dynamic array copies every element',
      why: 'No algorithm runs here, so there is no single cost. The lesson is that the structure decides the cost of each operation.'
    },
    space: { value: 'O(n)', why: 'Storing n elements takes n slots. A doubling dynamic array may reserve up to twice as many slots as it uses.' },
    edgeCases: [
      { case: 'Empty dynamic list', behaviour: 'items is NULL and count and capacity are 0. The first append allocates; realloc(NULL, size) behaves like malloc.' },
      { case: 'Append when realloc fails', behaviour: 'The old block is untouched and still owned by the list, so the caller can free it and report the error.' },
      { case: 'Static array accessed past its end', behaviour: 'C does not check. Reading or writing fixed_scores[5] is undefined behaviour, which is the price of a structure that never moves or resizes.' }
    ],
    mistakes: [
      { mistake: 'Assigning the realloc result straight back to the same pointer: p = realloc(p, n);', fix: 'Store it in a temporary, test it for NULL, then assign. Otherwise a failure overwrites p and leaks the old block.' },
      { mistake: 'Thinking static means the values cannot change.', fix: 'Static means the size is fixed before the program runs. A static array\'s values are freely changeable.' },
      { mistake: 'Calling every sequence of boxes linear because it is drawn in a line.', fix: 'Linear is about the relationships: each element has one next. A tree drawn on one row is still non-linear.' }
    ],
    exercises: [
      { level: 'beginner', prompt: 'Classify each as linear or non-linear, static or dynamic: int a[10]; a stack that grows with malloc; a family tree; a linked list.', hint: 'Ask two separate questions: does any element have two successors, and is the size fixed before the program runs?' },
      { level: 'intermediate', prompt: 'Change list_append to grow by 3 each time instead of doubling. Count how many reallocs happen for 100 appends under each rule.', hint: 'Doubling needs about log2(100) reallocs. Adding a constant needs about 100/3.' }
    ],
    quiz: [
      { question: 'Which of these is a non-linear data structure?', options: ['Array', 'Linked list', 'Tree', 'Queue'], correct: 2, explanation: 'In a tree one node can have several children, so the elements do not form a single sequence.' },
      { question: 'What does "static" mean for a data structure?', options: ['Its values never change', 'Its size is fixed before the program runs', 'It is stored on disk', 'It cannot be searched'], correct: 1, explanation: 'Static describes when the size is decided. The values in a static array can still be overwritten.' },
      { question: 'A dynamic array has count 4 and capacity 4. What must happen before the next append?', options: ['Nothing, it just writes at index 4', 'The block must be enlarged, for example with realloc', 'count is set to 0', 'The array is sorted'], correct: 1, explanation: 'Writing at index 4 would go past the allocated block. The structure first needs a bigger block.' }
    ],
    examTip: 'When asked to classify, state the two axes separately: linear or non-linear, then static or dynamic.',
    memory: 'The dynamic list owns items. Whoever owns the IntList must call free(list.items) exactly once, which main() does on every path.',
    crossChecks: []
  },
  {
    id: 'dsa-found-adt',
    title: 'Abstract data types',
    covers: ['Abstract Data Types (ADT)'],
    concept: [
      'An abstract data type (ADT) describes what a data structure does, not how it does it. It is a set of values plus the operations allowed on them and what each operation promises. A stack ADT promises push, pop and "pop on empty is reported, not undefined". It says nothing about arrays or pointers.',
      'In C you build an ADT by splitting a program in two. The interface (the function declarations, normally in a header file) is all a user may rely on. The implementation (the struct and the function bodies) is hidden behind it. The user holds a pointer to a struct they cannot look inside, so they cannot depend on the details.',
      'That separation is the point. You can swap the array inside the stack for a linked list and no client code changes, because clients only used push, pop, create and destroy. Every later module in this course is first described as an ADT and then implemented in more than one way.'
    ],
    diagram: {
      authored: true,
      kind: 'stack',
      view: { items: [10, 20, 30], capacity: 3, marks: { 2: 'active' }, label: 'IntStack after three pushes: the client sees push and pop only' },
      caption: 'Authored diagram: the stack ADT after pushing 10, 20, 30. The client cannot see the array behind it; only the top is reachable.'
    },
    pseudocode: 'ADT IntStack:\n  create(capacity) -> stack or failure\n  push(stack, value) -> success, or failure if full\n  pop(stack) -> value, or failure if empty\n  destroy(stack)\nclient code calls only these four operations',
    lineNotes: [
      { lines: '4-11', text: 'The interface: an incomplete type (struct IntStack;) and four function declarations. Anything in this block is a promise to the client.' },
      { lines: '14-18', text: 'The hidden representation: an array pointer, a count and a capacity. Changing this struct must not require changing main().' },
      { lines: '20-31', text: 'stack_create allocates the struct and then its array, and frees the struct if the second allocation fails, so a failed create leaks nothing.' },
      { lines: '33-43', text: 'push and pop report full and empty through their return value instead of crashing, as the ADT promised.' },
      { lines: '45-49', text: 'stack_destroy frees the inner array before the struct. Freeing the struct first would lose the only pointer to the array.' },
      { lines: '52-69', text: 'The client: only the four operations appear. Nothing here mentions items, top or arrays.' }
    ],
    sampleInput: 'No keyboard input. main() creates a stack of capacity 3, pushes 10, 20, 30, tries a fourth push, pops everything, and pops once more on empty.',
    dryRun: {
      authored: true,
      rows: [
        { step: 'create(3)', state: 'items allocated for 3 ints, top 0 (empty).' },
        { step: 'push 10, 20, 30', state: 'items = 10 20 30, top 3 = capacity: full.' },
        { step: 'push 99', state: 'top equals capacity, so push returns 0. Stack unchanged.' },
        { step: 'pop, pop, pop', state: 'returns 30, 20, 10. top 0: empty.' },
        { step: 'pop', state: 'top is 0, so pop returns 0 and writes nothing. Last in, first out.' }
      ]
    },
    time: { best: 'O(1)', average: 'O(1)', worst: 'O(1)', why: 'push and pop touch one array slot and one counter, no matter how many items are stored.' },
    space: { value: 'O(n) for capacity n', why: 'The array reserves capacity slots up front; the struct itself is a constant three fields.' },
    edgeCases: [
      { case: 'Push on a full stack', behaviour: 'Returns 0 and changes nothing. The caller decides what to do.' },
      { case: 'Pop on an empty stack', behaviour: 'Returns 0 and does not write to the output variable.' },
      { case: 'Capacity 0', behaviour: 'create still allocates at least one slot so malloc(0) is never relied on; every push is rejected because top equals capacity.' },
      { case: 'stack_destroy(NULL)', behaviour: 'Does nothing, mirroring free(NULL), so cleanup code can be written without special cases.' }
    ],
    mistakes: [
      { mistake: 'Letting client code reach into the struct, for example s->items[0].', fix: 'Expose only functions. If clients touch fields, replacing the representation breaks them and the ADT has no value.' },
      { mistake: 'Freeing the struct before the array it points to.', fix: 'Free the inner allocation first, then the struct that holds the pointer.' },
      { mistake: 'Ignoring the return value of push and pop.', fix: 'Both can fail by design. The return value is part of the contract.' }
    ],
    exercises: [
      { level: 'beginner', prompt: 'Write the ADT (operations and promises, no code) for a counter with increment, reset and value.', hint: 'List each operation, its input, its result and what it does in the edge case.' },
      { level: 'intermediate', prompt: 'Add stack_peek to the interface and implement it. What should it do on an empty stack?', hint: 'It must follow the same rule as pop: report emptiness through the return value.' },
      { level: 'advanced', prompt: 'Replace the array inside IntStack with a linked list without changing main(). Which lines of the file change?', hint: 'Only the struct and the five function bodies below the interface.' }
    ],
    quiz: [
      { question: 'What does an ADT specify?', options: ['How data is laid out in memory', 'The values and operations, and what each promises', 'Only the programming language to use', 'The order of function definitions'], correct: 1, explanation: 'An ADT defines behaviour. The memory layout is an implementation choice behind the interface.' },
      { question: 'In this C program, what makes the representation hidden from the client?', options: ['The functions are static', 'The client only uses the declared functions and never touches struct fields', 'The struct is allocated with malloc', 'The program has no globals'], correct: 1, explanation: 'Clients restrict themselves to the interface. (In a multi-file project the struct definition would also live in the .c file, so the compiler enforces it.)' },
      { question: 'Why does stack_create free the struct when the second malloc fails?', options: ['To make the stack larger', 'To avoid leaking the first allocation', 'Because free is required before NULL', 'It does not; that is a bug'], correct: 1, explanation: 'If the array cannot be allocated, the struct is already allocated and nothing else points to it, so it must be freed.' }
    ],
    examTip: 'Define an ADT as "operations plus their meaning, independent of implementation", then give a stack or queue as the example.',
    memory: 'create returns an owned pointer; the caller must call destroy exactly once. Inside, destroy frees items then the struct, in that order.',
    crossChecks: []
  },
  {
    id: 'dsa-found-complexity',
    title: 'Algorithms, time and space complexity, best, average and worst case',
    covers: ['Algorithms and their characteristics', 'Time complexity', 'Space complexity', 'Best, average and worst cases'],
    concept: [
      'An algorithm is a finite list of exact steps that turns an input into an output. A good definition has five properties: it takes zero or more inputs, produces at least one output, every step is definite (unambiguous), every step is effective (simple enough to actually do), and it is finite (it must stop for every valid input). Euclid\'s gcd in this lesson shows all five: the second number strictly shrinks each round, so it must reach 0.',
      'Time complexity is how the amount of work grows as the input grows. It is measured by counting a chosen basic operation (here, comparisons) instead of seconds, because seconds depend on the machine. Space complexity counts the extra memory the algorithm needs beyond the input. sum_in_place needs a few variables whatever the array length, so O(1). sum_with_prefix stores one number per element, so O(n).',
      'The same algorithm can cost different amounts on different inputs of the same size. Best case is the cheapest input (target is the first element: 1 comparison). Worst case is the most expensive (target is last or absent: n comparisons). Average case needs an assumption about which inputs are likely. If the target is equally likely to be at any of n positions, the average is (1 + 2 + ... + n) / n = (n + 1) / 2 comparisons. Worst case is the one exams and guarantees are usually about, because it is a promise that holds for every input.'
    ],
    diagram: {
      authored: true,
      kind: 'table',
      view: {
        rows: ['best (target first)', 'average (equally likely)', 'worst (last or absent)'],
        cols: ['comparisons for n = 5', 'in terms of n'],
        cells: [[1, 1], [3, '(n + 1) / 2'], [5, 'n']],
        marks: { '0,0': 'found', '1,0': 'compare', '2,0': 'error' }
      },
      caption: 'Authored diagram: comparisons made by linear search on 5 elements. The numbers match the compiled program\'s output.'
    },
    pseudocode: 'cost(algorithm, input):\n  pick a basic operation (for example one comparison)\n  count how many times it runs for this input\nbest = smallest count over inputs of size n\nworst = largest count over inputs of size n\naverage = mean count, given an assumption about the inputs',
    lineNotes: [
      { lines: '7-16', text: 'Euclid\'s gcd. rounds counts the loop iterations. It terminates because b becomes a % b, which is always smaller than b.' },
      { lines: '20-27', text: 'search_cost counts one comparison per element looked at and stops early on a match. That counter is the time measurement.' },
      { lines: '31-35', text: 'sum_in_place uses two variables plus the loop counter: constant extra space.' },
      { lines: '38-45', text: 'sum_with_prefix writes into prefix[], an array as long as the input: extra space grows with n.' },
      { lines: '48-53', text: 'Two nested loops: the counter reaches n x n, the quadratic growth you will meet in later sorting lessons.' },
      { lines: '62-70', text: 'Best case 1, worst case 5 (both last and absent), and the average of hitting each position once is 15 / 5 = 3 = (5 + 1) / 2.' },
      { lines: '76-77', text: 'Doubling n quadruples the nested-loop count: 1, 4, 16, 64, 256.' }
    ],
    sampleInput: 'No keyboard input. The program runs gcd(48, 18), searches a 5-element array for 7, 5 and 4, and counts nested-loop operations for n up to 16.',
    dryRun: {
      authored: true,
      rows: [
        { step: 'gcd(48, 18)', state: 'a=48 b=18 -> 48 % 18 = 12, so a=18 b=12 (round 1).' },
        { step: 'next round', state: 'a=18 b=12 -> 18 % 12 = 6, so a=12 b=6 (round 2).' },
        { step: 'last round', state: 'a=12 b=6 -> 12 % 6 = 0, so a=6 b=0 (round 3). b is 0: stop. gcd = 6 after 3 rounds.' },
        { step: 'search for 7 in 7 3 9 3 5', state: '1 comparison (best case).' },
        { step: 'search for 4', state: 'compares 7, 3, 9, 3, 5: 5 comparisons, array ends (worst case).' }
      ]
    },
    time: {
      best: 'O(1) for linear search (target is first)',
      average: 'O(n) for linear search: about (n + 1) / 2 comparisons',
      worst: 'O(n) for linear search: n comparisons',
      why: 'Cost is measured by counting comparisons, not seconds. The best case ignores almost all the input; the worst case reads all of it.'
    },
    space: { value: 'O(1) extra for the search and in-place sum; O(n) for the prefix sum', why: 'Space complexity counts extra memory beyond the input. The prefix array is as long as the input.' },
    edgeCases: [
      { case: 'Empty input', behaviour: 'search_cost returns 0 comparisons: the loop body never runs. Best and worst cases coincide.' },
      { case: 'gcd(7, 0)', behaviour: 'b is already 0, so the loop runs 0 times and the answer is 7. An algorithm must terminate for every valid input, including this one.' },
      { case: 'Duplicate target', behaviour: 'Search stops at the first match, so a duplicate later in the array costs nothing.' }
    ],
    mistakes: [
      { mistake: 'Measuring time with a stopwatch and calling it the time complexity.', fix: 'Count a basic operation as a function of n. Seconds depend on the hardware and the compiler.' },
      { mistake: 'Calling the average case "the middle of best and worst".', fix: 'Average needs an input distribution. Equal likelihood over n positions gives (n + 1) / 2, not (1 + n) / 2 by coincidence.' },
      { mistake: 'Counting only the input array as space, or forgetting that the recursion stack and extra arrays count.', fix: 'Space complexity is the extra memory the algorithm allocates or uses.' }
    ],
    exercises: [
      { level: 'beginner', prompt: 'How many comparisons does search_cost make to find 3 in 7 3 9 3 5, and which case is that?', hint: 'It stops at the first match, index 1.' },
      { level: 'intermediate', prompt: 'Count the operations of a loop that halves n each pass (n = 1000). Write the count as a function of n.', hint: 'How many times can you halve 1000 before reaching 1?' },
      { level: 'intermediate', prompt: 'Why is sum_in_place O(1) space even though it reads an array of n elements?', hint: 'Space counts what the algorithm adds, not the input it is given.' }
    ],
    quiz: [
      { question: 'Which is NOT one of the standard characteristics of an algorithm?', options: ['Finiteness', 'Definiteness', 'It must use recursion', 'It produces an output'], correct: 2, explanation: 'Recursion is one technique. An algorithm must be finite, definite, effective, take input and produce output.' },
      { question: 'Linear search on n distinct elements, target equally likely at any position. Average comparisons?', options: ['1', 'n', '(n + 1) / 2', 'n x n'], correct: 2, explanation: 'The costs 1, 2, ..., n have mean (n + 1) / 2.' },
      { question: 'Which has O(n) extra space?', options: ['sum_in_place', 'gcd', 'sum_with_prefix', 'search_cost'], correct: 2, explanation: 'sum_with_prefix stores one extra number per element. The others use only a few variables.' },
      { question: 'What is the worst case for linear search?', options: ['The target is the first element', 'The array is empty', 'The target is last or absent', 'The array has duplicates'], correct: 2, explanation: 'Then every element is compared, n comparisons.' }
    ],
    examTip: 'Always state which operation you are counting and which input produces the best and worst case.',
    crossChecks: []
  },
  {
    id: 'dsa-found-asymptotic',
    title: 'Asymptotic analysis: Big O, Omega and Theta',
    covers: ['Big O notation', 'Omega notation', 'Theta notation', 'Asymptotic analysis'],
    concept: [
      'Asymptotic analysis asks how a cost grows when n becomes very large, and deliberately ignores constant factors and small terms. If an algorithm does 3n + 2 steps, the "+ 2" and the factor 3 matter little once n is a million; the shape of the growth, linear, is what decides how it scales.',
      'Three notations describe bounds. Big O is an upper bound: f(n) is O(g(n)) if there are constants c > 0 and n0 such that f(n) <= c x g(n) for every n >= n0. Omega is a lower bound: f(n) >= c x g(n) from some n0 onward. Theta is both at once: f is squeezed between two constant multiples of g, so it grows exactly like g. The program checks each claim for 3n + 2: it is O(n) with c = 4 and n0 = 2, Omega(n) with c = 3 from n = 1, therefore Theta(n).',
      'Two common confusions. First, O is not "the worst case": it is an upper bound on whatever function you are describing, which could be the best case, average case or worst case. Second, the bound only has to hold from n0 onwards, which is why f(1) = 5 exceeding 4 x 1 does not break the claim. A function like n x n is not O(n): the program finds that it overtakes 100 x n at n = 101, and any bigger c only delays that.'
    ],
    diagram: {
      authored: true,
      kind: 'table',
      view: {
        rows: ['n = 1', 'n = 4', 'n = 16', 'n = 64', 'n = 256'],
        cols: ['log2 n', 'n', 'n log2 n', 'n x n'],
        cells: [[0, 1, 0, 1], [2, 4, 8, 16], [4, 16, 64, 256], [6, 64, 384, 4096], [8, 256, 2048, 65536]],
        marks: { '4,3': 'error', '4,0': 'found' }
      },
      caption: 'Authored diagram: growth of common functions, copied from the compiled program\'s table. By n = 256 the quadratic column dwarfs the logarithm.'
    },
    pseudocode: 'f is O(g):     exists c > 0, n0: f(n) <= c * g(n) for all n >= n0\nf is Omega(g): exists c > 0, n0: f(n) >= c * g(n) for all n >= n0\nf is Theta(g): f is O(g) and f is Omega(g)\nto compare algorithms: drop constants and lower-order terms, keep the fastest-growing term',
    lineNotes: [
      { lines: '4', text: 'The cost function being analysed: f(n) = 3n + 2.' },
      { lines: '7-14', text: 'halvings counts how many times n can be halved before reaching 1, which is floor(log2 n). This is where logarithms in algorithm costs come from.' },
      { lines: '17-22', text: 'Big O check: f(n) <= 4n for every tested n from n0 = 2. f(1) = 5 breaks it, which is allowed because the definition only requires n >= n0.' },
      { lines: '24-28', text: 'Omega check: f(n) >= 3n for every tested n from 1.' },
      { lines: '30-31', text: 'Both bounds hold, so f(n) is Theta(n). A loop can only test finitely many n; the proof is the algebra 3n + 2 <= 4n when n >= 2.' },
      { lines: '33-37', text: 'A counter-example: n x n exceeds c x n as soon as n > c, so no constant c makes n x n an O(n) function.' },
      { lines: '39-44', text: 'The growth table: n log n and n x n are computed from n and the halving count.' }
    ],
    sampleInput: 'No keyboard input. The program tests f(n) = 3n + 2 against bounds 3n and 4n, finds where n x n beats 100n, then prints a growth table for n = 1 to 1024.',
    dryRun: {
      authored: true,
      rows: [
        { step: 'n = 1', state: 'f = 5, 4n = 4: bound fails, but n0 = 2 so n = 1 is out of scope.' },
        { step: 'n = 2', state: 'f = 8, 4n = 8: f <= 4n holds from here on, since 3n + 2 <= 4n exactly when n >= 2.' },
        { step: 'n = 10', state: 'f = 32, between 3n = 30 and 4n = 40: squeezed, so Theta(n).' },
        { step: 'n x n against 100n', state: 'at n = 100 they are equal (10000); at n = 101, n x n = 10201 > 10100. Not O(n).' }
      ]
    },
    time: { best: 'O(1) to compute f at one n', average: 'O(1)', worst: 'O(1)', why: 'The program does fixed loops; the lesson is about what the notations mean, not about this program\'s speed.' },
    space: { value: 'O(1)', why: 'A handful of counters.' },
    edgeCases: [
      { case: 'Small n', behaviour: 'Bounds only have to hold for n >= n0, so a violation at n = 1 does not disprove a Big O claim.' },
      { case: 'Different c for the same claim', behaviour: 'Many pairs (c, n0) work. Showing one is enough to prove it, and showing that none exists disproves it.' },
      { case: 'Loose upper bound', behaviour: '3n + 2 is also O(n x n), which is true but uninformative. Theta is the tight statement.' }
    ],
    mistakes: [
      { mistake: 'Saying "O means worst case".', fix: 'O is an upper bound on a function. You can state a Big O bound for the best, average or worst case separately.' },
      { mistake: 'Keeping constants, such as writing O(3n + 2).', fix: 'Drop constant factors and lower-order terms: O(n). The notation hides them on purpose.' },
      { mistake: 'Comparing algorithms with different growth by their cost at tiny n.', fix: 'Asymptotic claims are about large n. A quadratic algorithm can beat an n log n one for n = 10, then lose badly.' }
    ],
    exercises: [
      { level: 'beginner', prompt: 'Simplify to Big O: 5n^2 + 3n + 7; n + log2 n; 100.', hint: 'Keep only the fastest-growing term and drop its constant.' },
      { level: 'intermediate', prompt: 'Prove 3n + 2 is O(n) by finding c and n0 on paper. Then show it is not O(1).', hint: 'For O(n): 3n + 2 <= 4n when n >= 2. For not O(1): 3n + 2 grows without bound.' },
      { level: 'intermediate', prompt: 'A program does n x n steps when n is even and 5n when n is odd. Give a Big O and an Omega bound.', hint: 'The upper bound must cover the worse branch; the lower bound must hold for the cheaper one.' }
    ],
    quiz: [
      { question: 'f(n) = 3n + 2 is which of the following?', options: ['O(1)', 'Theta(n)', 'Theta(n^2)', 'Omega(n^2)'], correct: 1, explanation: 'It is bounded above by 4n and below by 3n for n >= 2, so it grows exactly like n.' },
      { question: 'What does Omega notation express?', options: ['An upper bound', 'A lower bound', 'The average case', 'That a function is constant'], correct: 1, explanation: 'f is Omega(g) if f stays above a constant multiple of g from some n0 onward.' },
      { question: 'Is n x n in O(n)?', options: ['Yes, with c = 100', 'Yes, for large enough c', 'No, because it overtakes c x n for any constant c', 'Only for even n'], correct: 2, explanation: 'n x n > c x n whenever n > c, so no constant works.' },
      { question: 'True or false: "Big O always means the worst case."', options: ['True', 'False: it is an upper bound on any chosen cost function', 'True for sorting only', 'False: it means the best case'], correct: 1, explanation: 'Big O is a mathematical bound. Which case it describes is a separate choice.' }
    ],
    examTip: 'Write the definition with c and n0, then show one working pair. Marks go to the pair, not to the intuition.',
    crossChecks: []
  },
  {
    id: 'dsa-found-recursion',
    title: 'Recursion and recursive problem solving',
    covers: ['Recursion and recursive problem solving'],
    concept: [
      'A recursive function solves a problem by calling itself on a smaller version of the same problem. It always has two parts: a base case that is answered directly and stops the recursion, and a recursive case that makes the problem strictly smaller. factorial(n) is n x factorial(n - 1) until n reaches 1, where the answer is simply 1. Without a base case, or with a recursive case that does not shrink the problem, the calls never stop and the program crashes with a stack overflow.',
      'Each call gets its own copy of its parameters and local variables in a block of memory called a stack frame. Frames pile up as calls go deeper (show_descent prints "enter" on the way down and "leave" on the way back) and are removed as calls return. That is why recursion costs space proportional to its depth: sum_to(100) stacks 101 frames at once.',
      'Recursion is a natural fit when a problem contains smaller copies of itself, as with trees. But it can repeat work. fib_slow calls itself twice per call and recomputes the same values over and over: fib(20) makes 21891 calls where a simple loop does 20 steps. Seeing the call count grow is the first hint that the technique needs memoization or iteration, which the algorithm-design module covers.'
    ],
    diagram: {
      authored: true,
      kind: 'tree',
      view: {
        nodes: [
          { id: 'a', value: 'fib(4)', left: 'b', right: 'c' },
          { id: 'b', value: 'fib(3)', left: 'd', right: 'e' },
          { id: 'c', value: 'fib(2)', left: 'f', right: 'g' },
          { id: 'd', value: 'fib(2)', left: 'h', right: 'i' },
          { id: 'e', value: 'fib(1)', left: null, right: null },
          { id: 'f', value: 'fib(1)', left: null, right: null },
          { id: 'g', value: 'fib(0)', left: null, right: null },
          { id: 'h', value: 'fib(1)', left: null, right: null },
          { id: 'i', value: 'fib(0)', left: null, right: null }
        ],
        root: 'a',
        marks: { d: 'compare', c: 'compare' }
      },
      caption: 'Authored diagram: the calls made by fib(4). fib(2) appears twice, and the repeats multiply as n grows (9 calls here, 21891 for n = 20).'
    },
    pseudocode: 'solve(problem):\n  if problem is small enough: return the direct answer   (base case)\n  smaller = reduce(problem)\n  return combine(solve(smaller))                          (recursive case)\nrule: every recursive call must move strictly toward the base case',
    lineNotes: [
      { lines: '7-10', text: 'factorial: n <= 1 is the base case. The recursive call uses n - 1, which moves toward it. The multiplication happens after the call returns.' },
      { lines: '13-17', text: 'show_descent prints before and after its recursive call, which makes the descent and the unwinding of the call stack visible.' },
      { lines: '19-24', text: 'fib_slow calls itself twice per call, so the number of calls grows exponentially. calls and max_depth are global counters that record the cost.' },
      { lines: '27-35', text: 'fib_loop gets the same answer with O(n) time and O(1) space and no call stack.' },
      { lines: '37-40', text: 'sum_to has a base case of n == 0. It would never stop for a negative n, an example of a missing guard.' },
      { lines: '46-55', text: 'main prints calls and depth for n = 5, 10, 15, 20, and checks each answer against the loop version.' }
    ],
    sampleInput: 'No keyboard input. The program computes factorial(5), traces show_descent(3), sums 1..100 recursively, then compares recursive and iterative Fibonacci for n = 5, 10, 15, 20.',
    dryRun: {
      authored: true,
      rows: [
        { step: 'factorial(3) called', state: 'n=3 is not a base case, so it waits for factorial(2). Stack: [3].' },
        { step: 'factorial(2), factorial(1)', state: 'Stack: [3, 2, 1]. n=1 is the base case: returns 1 immediately.' },
        { step: 'unwinding', state: 'factorial(2) returns 2 x 1 = 2, then factorial(3) returns 3 x 2 = 6. Stack is empty again.' }
      ]
    },
    time: { best: 'O(1) at the base case', average: 'O(n) for factorial and sum_to', worst: 'O(2^n) for fib_slow', why: 'factorial makes n calls. fib_slow makes two calls per call, so the call count roughly doubles with each step of n.' },
    space: { value: 'O(n) stack for factorial and sum_to; O(1) for fib_loop', why: 'Each pending call keeps a stack frame, so the space equals the maximum depth. fib_slow depth is n - 1 even though its call count is exponential.' },
    edgeCases: [
      { case: 'factorial(0) and factorial(1)', behaviour: 'Both hit the base case directly and return 1. 0! = 1 by definition, and the n <= 1 test handles it.' },
      { case: 'Negative input to sum_to', behaviour: 'Never reaches n == 0, so it would recurse until the stack overflows. A real version rejects n < 0 first.' },
      { case: 'Large n', behaviour: 'Deep recursion can exhaust the stack long before it exhausts time. Large factorials also overflow long, so inputs here stay small.' }
    ],
    mistakes: [
      { mistake: 'Forgetting the base case, or writing one that is never reached.', fix: 'Write the base case first. Check that every recursive call is strictly closer to it.' },
      { mistake: 'Writing factorial(n) = n * factorial(n) or factorial(n + 1).', fix: 'The argument must shrink: factorial(n - 1).' },
      { mistake: 'Using plain recursion for fib(40) and expecting it to be fast.', fix: 'Count the calls first. Use a loop or memoization when the same subproblems repeat.' }
    ],
    exercises: [
      { level: 'beginner', prompt: 'Trace factorial(4) by hand: list each call and each return value.', hint: 'Go down to factorial(1), then multiply on the way back up.' },
      { level: 'intermediate', prompt: 'Write power(base, exp) recursively using power(base, exp - 1). How many calls for exp = 10?', hint: 'The base case is exp == 0, returning 1. Count one call per value from 10 down to 0.' },
      { level: 'advanced', prompt: 'Make fib_slow fast by storing each computed value in an array before returning. How many calls for n = 20 now?', hint: 'Check the array before recursing. Each n is then computed once.' }
    ],
    quiz: [
      { question: 'What are the two essential parts of a recursive function?', options: ['A loop and a counter', 'A base case and a recursive case that shrinks the problem', 'A global variable and a pointer', 'An array and an index'], correct: 1, explanation: 'The base case stops the recursion and the recursive case must move toward it.' },
      { question: 'What happens if a recursive function has no reachable base case?', options: ['It returns 0', 'The compiler rejects it', 'It recurses until the stack overflows', 'It runs once'], correct: 2, explanation: 'Each call adds a stack frame and none returns, so the stack eventually runs out.' },
      { question: 'Why does fib_slow(20) make 21891 calls?', options: ['It has a bug', 'It recomputes the same subproblems repeatedly', 'It calls fib_loop', 'Integers are large'], correct: 1, explanation: 'Two recursive calls per call, with overlapping subproblems, give exponential growth.' }
    ],
    examTip: 'State the base case and the recurrence first. Then say what the recursion depth, and therefore the stack space, is.',
    memory: 'Every active call holds a stack frame. No heap memory is allocated here, so nothing needs freeing, but very deep recursion can still fail by exhausting the stack.',
    crossChecks: []
  },
  {
    id: 'dsa-found-structs',
    title: 'C structures',
    covers: ['C structures'],
    concept: [
      'A struct groups several values, possibly of different types, into one named type. struct Student holds an id, a seat (itself a struct Point) and an array of three marks. You read members with a dot (s.id) or, through a pointer, with an arrow (p->x, which is shorthand for (*p).x). Structs are how almost every data structure in this course is built: a linked list node is a struct with a pointer to another struct of the same type.',
      'Structs are passed and assigned by value. move_by_value receives a full copy, so changing it changes nothing in the caller; move_by_pointer receives the address and changes the original. Assigning one struct to another copies every member, so the two are independent afterwards. For large structs, pass a const pointer to avoid copying and to promise not to modify.',
      'Members are laid out in the order you declare them, but the compiler may insert padding so each member sits at an aligned offset. offsetof shows the real offsets. struct Wasteful { char; int; char } takes 12 bytes on this compiler while the same three members ordered int, char, char take 8. The exact sizes are platform dependent, so never hard-code them: use sizeof.'
    ],
    diagram: {
      authored: true,
      kind: 'array',
      view: {
        cells: ['id', 'seat.x', 'seat.y', 'marks[0]', 'marks[1]', 'marks[2]'],
        marks: { 0: 'active', 1: 'compare', 2: 'compare', 3: 'found', 4: 'found', 5: 'found' },
        pointers: { s: 0 },
        aux: [{ label: 'byte offset of each member', cells: [0, 4, 8, 12, 16, 20] }]
      },
      caption: 'Authored diagram: struct Student in memory on this compiler. Six ints, 24 bytes, no padding because every member is an int.'
    },
    pseudocode: 'define struct T { member1; member2; ... }\nT x = {values...}               initialise by position\nx.member                        access through a variable\np->member                       access through a pointer, same as (*p).member\ny = x                           copies every member (two independent values)\nf(x) receives a copy; f(&x) can modify the original',
    lineNotes: [
      { lines: '5-8', text: 'A struct with two ints. Declaring it creates a new type; no memory is used until you declare a variable.' },
      { lines: '11-15', text: 'A struct inside a struct, plus an array member. s.seat.x reaches through both levels.' },
      { lines: '18-25', text: 'move_by_value changes its own copy. move_by_pointer uses -> to change the caller\'s struct.' },
      { lines: '27-31', text: 'total_marks takes a const pointer: no copy is made and the function promises not to change the student.' },
      { lines: '34-35', text: 'The same three members in two orders. The first needs padding bytes after each char.' },
      { lines: '47-49', text: 'Struct assignment copies all members, so editing copy.y leaves p.y alone.' },
      { lines: '52-56', text: 'An array of structs: records one after another, searched with an ordinary loop for the best total.' },
      { lines: '58-63', text: 'offsetof prints where each member really sits. The result is the difference between declared order and memory layout.' }
    ],
    sampleInput: 'No keyboard input. The program builds one Student, passes a Point by value and by pointer, copies a struct, finds the best of three students, and prints member offsets.',
    dryRun: {
      authored: true,
      rows: [
        { step: 'struct Point p = {1, 2}', state: 'p.x = 1, p.y = 2.' },
        { step: 'move_by_value(p)', state: 'A copy is created: copy.x becomes 101. The caller\'s p.x is still 1.' },
        { step: 'move_by_pointer(&p)', state: 'The function gets the address of p; p->x += 100 changes the original: p.x = 101.' },
        { step: 'struct Point copy = p; copy.y = 99', state: 'copy is a separate struct. copy.y = 99, p.y = 2.' }
      ]
    },
    time: { best: 'O(1) member access', average: 'O(1) member access; O(size) to copy a struct', worst: 'O(n) to scan an array of n structs', why: 'Reading a member is a fixed offset from the struct\'s start. Copying costs time proportional to the struct\'s size.' },
    space: { value: 'O(1) per struct (sizeof)', why: 'A struct\'s size is fixed at compile time and includes any padding. An array of n structs is n times that.' },
    edgeCases: [
      { case: 'Partially initialised struct', behaviour: 'Members you do not mention in the initialiser are set to zero. A struct declared without any initialiser holds indeterminate values until you assign them.' },
      { case: 'Reordering members', behaviour: 'Changes the padding, so sizeof can change. Putting larger members first usually wastes less space.' },
      { case: 'Struct containing an array', behaviour: 'Assigning or passing the struct copies the whole array, unlike passing a bare array, which decays to a pointer.' }
    ],
    mistakes: [
      { mistake: 'Using . on a pointer (p.x) or -> on a value (s->x).', fix: 'Use -> through a pointer and . on a variable. The compiler rejects the wrong one.' },
      { mistake: 'Expecting a function that receives a struct by value to modify the caller\'s copy.', fix: 'Pass the address and use ->.' },
      { mistake: 'Assuming sizeof(struct) is the sum of the member sizes.', fix: 'Padding may add bytes. Always use sizeof and offsetof.' },
      { mistake: 'Comparing two structs with ==.', fix: 'C has no struct equality. Compare member by member (memcmp is unreliable because of padding).' }
    ],
    exercises: [
      { level: 'beginner', prompt: 'Define struct Book with a title (char array of 30), a page count and a price. Create one and print its members.', hint: 'Initialise with {"Algorithms", 320, 29.5} and print with %s %d %.2f.' },
      { level: 'intermediate', prompt: 'Predict sizeof(struct { char a; double b; char c; }) and then reorder the members to shrink it. Verify with offsetof.', hint: 'double usually needs an 8-byte aligned offset.' },
      { level: 'intermediate', prompt: 'Write void scale(struct Point *p, int k) that multiplies both coordinates by k. Why must it take a pointer?', hint: 'A by-value parameter is a copy.' }
    ],
    quiz: [
      { question: 'If p is struct Point *, which expression reads its x member?', options: ['p.x', 'p->x', '*p.x', '&p.x'], correct: 1, explanation: 'p->x is (*p).x. p.x would be for a struct variable.' },
      { question: 'move_by_value(p) runs p.x += 100 inside the function. What is p.x in the caller afterwards?', options: ['Unchanged', 'Increased by 100', 'Zero', 'Undefined'], correct: 0, explanation: 'The function modified its own copy of the struct.' },
      { question: 'Why can sizeof(struct Wasteful) be 12 with members char, int, char?', options: ['chars take 4 bytes each', 'The compiler inserts padding to align the int', 'Structs always round up to 12', 'The members are stored twice'], correct: 1, explanation: 'The int is placed at an offset divisible by 4, and the struct size is rounded up for array alignment.' }
    ],
    examTip: 'If asked why a linked list node must contain a pointer, not a node: a struct cannot contain itself, because its size would be infinite.',
    crossChecks: []
  },
  {
    id: 'dsa-found-pointers',
    title: 'C pointers and pointer arithmetic',
    covers: ['C pointers'],
    concept: [
      'A pointer is a variable that holds the address of another object. &x is the address of x, a pointer p declared as int *p can hold it, and *p means "the object p points at", which you can read or write. C passes arguments by value, so a function that must change its caller\'s variable receives the variable\'s address: swap(int *a, int *b) writes through both pointers.',
      'Pointer arithmetic moves in whole elements, not bytes. If q points at arr[0] then q + 3 points at arr[3], and the compiler adds 3 x sizeof(int) bytes to the address. Subtracting two pointers into the same array gives the distance in elements. That is the real meaning of arr[i]: it is *(arr + i). The program prints byte offsets (12 for index 3 of an int array) instead of raw addresses, because the addresses change on every run.',
      'A pointer may point one past the last element, which is useful for loop bounds, but you may not dereference it. NULL is the pointer that points at nothing. Test it freely, never dereference it. A pointer to a pointer (int **) lets a function change which object a caller\'s pointer refers to, the same trick as swap but one level up, and the reason list functions take struct Node **head.'
    ],
    diagram: {
      authored: true,
      kind: 'array',
      view: {
        cells: [10, 20, 30, 40, 50],
        marks: { 3: 'active', 0: 'dim' },
        pointers: { arr: 0, q: 3 },
        aux: [{ label: 'byte offset from arr[0]', cells: [0, 4, 8, 12, 16] }]
      },
      caption: 'Authored diagram: after q += 3, q points at arr[3]. Distance q - arr is 3 elements, which is 12 bytes for 4-byte ints.'
    },
    pseudocode: 'p = &x             p holds the address of x\n*p = v             write v into the object p points at\nq = arr; q = q + k  q now points k elements further on\nq - arr            distance in elements\narr[i] is *(arr + i)\nnever dereference NULL or one-past-the-end',
    lineNotes: [
      { lines: '21-24', text: 'p = &x stores the address of x. *p = 25 writes through it, so x changes too.' },
      { lines: '5-9', text: 'swap receives addresses. Writing *a and *b changes the caller\'s variables; swapping the pointers themselves would change nothing outside.' },
      { lines: '31-35', text: 'q starts at arr and moves forward by 3 elements. The byte offset is computed by casting to const char *, so the difference is in bytes.' },
      { lines: '36-37', text: '*(arr + 1) and arr[1] are the same element; pointer subtraction counts elements.' },
      { lines: '12-18', text: 'max_element returns a pointer into the array, or NULL for an empty one, so the caller must check before dereferencing.' },
      { lines: '44-46', text: 'Walking with a pointer until arr + 5, one past the end. The end pointer is compared but never dereferenced.' },
      { lines: '49-52', text: 'A pointer to a pointer: writing through where changes where cursor points.' }
    ],
    sampleInput: 'No keyboard input. The program swaps two ints through pointers, walks an int array with a moving pointer, finds the largest element by returning a pointer, and updates a pointer through a pointer to it.',
    dryRun: {
      authored: true,
      rows: [
        { step: 'p = &x, *p = 25', state: 'p holds the location of x. Writing through p sets x to 25.' },
        { step: 'swap(&a, &b)', state: 'a=1, b=2 -> tmp=1, *a=2, *b=1. The caller sees a=2, b=1.' },
        { step: 'q = arr; q += 3', state: 'q points at arr[3] (value 40); q - arr = 3 elements = 12 bytes.' },
        { step: 'max_element(arr, 5)', state: 'best starts at arr[0]=10, moves to arr[4]=50. Returns a pointer to it: index 4.' }
      ]
    },
    time: { best: 'O(1) for a dereference or pointer move', average: 'O(1)', worst: 'O(n) to walk an array of n elements', why: 'Following a pointer is one memory access. Visiting every element needs n of them.' },
    space: { value: 'O(1)', why: 'A pointer is a fixed-size variable regardless of what it points at.' },
    edgeCases: [
      { case: 'NULL pointer', behaviour: 'Safe to compare, undefined to dereference. max_element returns NULL for an empty array to signal "no element".' },
      { case: 'Pointer one past the end', behaviour: 'Valid to form and compare (loop bound), invalid to dereference.' },
      { case: 'Pointer arithmetic outside the array', behaviour: 'Undefined behaviour even if you never dereference, so keep pointers within the array or one past it.' },
      { case: 'Subtracting pointers from different arrays', behaviour: 'Undefined. The result of q - arr only means something inside one array.' }
    ],
    mistakes: [
      { mistake: 'Writing to an uninitialised pointer: int *p; *p = 5;', fix: 'Point it at a real object first (p = &x) or at allocated memory.' },
      { mistake: 'Thinking q + 3 adds three bytes.', fix: 'It adds three elements: 3 x sizeof(*q) bytes.' },
      { mistake: 'Dereferencing the result of a function that can return NULL without checking.', fix: 'Test for NULL before using *ptr.' },
      { mistake: 'Returning a pointer to a local variable.', fix: 'The variable is gone when the function returns. Return a pointer to heap memory or into caller-owned storage.' }
    ],
    exercises: [
      { level: 'beginner', prompt: 'If int arr[5] starts at byte 1000 and ints are 4 bytes, what address does arr + 3 hold, and what is &arr[4] - &arr[1]?', hint: 'Address = 1000 + 3 x 4. The subtraction counts elements.' },
      { level: 'intermediate', prompt: 'Write void reverse_in_place(int *a, int *end) using two pointers that move toward each other.', hint: 'Swap *a and *(end - 1), then a++ and end--, while a < end.' },
      { level: 'intermediate', prompt: 'Why can a function not change the caller\'s pointer without an int ** parameter?', hint: 'The pointer itself is passed by value, like any other argument.' }
    ],
    quiz: [
      { question: 'int arr[5]; int *q = arr; q += 3; What does q now point at?', options: ['arr[1]', 'arr[3]', 'arr[5]', 'byte 3 of arr'], correct: 1, explanation: 'Pointer arithmetic moves in elements, so q + 3 is the address of arr[3].' },
      { question: 'Why does swap take int * parameters?', options: ['To make it faster', 'So it can modify the caller\'s variables', 'Because ints are too large', 'To avoid using the stack'], correct: 1, explanation: 'Arguments are passed by value, so swapping copies would change nothing outside the function.' },
      { question: 'Which is undefined behaviour?', options: ['Comparing a pointer with NULL', 'Forming arr + 5 for int arr[5]', 'Reading *(arr + 5) for int arr[5]', 'Subtracting two pointers into the same array'], correct: 2, explanation: 'arr + 5 is one past the end: legal to form, illegal to dereference.' }
    ],
    examTip: 'When asked for the value of an expression with pointers, draw the array and mark where each pointer points before computing.',
    predict: [{
      source: 'p-found-pointer-walk',
      difficulty: 'beginner',
      explanation: 'p starts at a[1] (20). p += 2 moves to a[3] (40). *(p - 1) is a[2] = 30 and p[1] is a[4] = 50, so 80. p++ moves to a[4]; *p becomes 50 + 10 = 60; p - a is 4.',
      hint: 'Write the five array values and mark where p points after each statement.'
    }],
    crossChecks: []
  },
  {
    id: 'dsa-found-memory',
    title: 'Dynamic memory: malloc, calloc, realloc, free and ownership',
    covers: ['Dynamic memory allocation'],
    concept: [
      'Local variables live on the stack and vanish when the function returns. When you need memory that outlives the call, or whose size is known only at run time, you ask the heap. malloc(n) returns a block of n bytes, uninitialised, or NULL if there is no memory. calloc(count, size) returns a block of count x size bytes set to zero. realloc(p, n) resizes a block, keeping its contents, and may move it. free(p) returns the block. Always compute sizes as n * sizeof *p so the code stays correct if the type changes, and always check for NULL before use.',
      'Memory bugs have names. A leak is a block you no longer have any pointer to and never freed. A dangling pointer points at a block that was freed (or a variable that is gone): reading or writing through it is undefined behaviour, and it often appears to work, which is what makes it dangerous. A double free frees the same block twice. realloc has its own trap: if it fails it returns NULL but leaves the old block valid, so p = realloc(p, n) loses the only pointer to that block. Use a temporary.',
      'The discipline that prevents all of this is ownership: at every moment exactly one piece of code is responsible for freeing each block. make_squares returns a new block, so its caller owns it and must free it once. sum only borrows an array and never frees it. After free, set the pointer to NULL: a NULL pointer can be tested, a dangling one cannot, and free(NULL) is defined to do nothing.'
    ],
    diagram: {
      authored: true,
      kind: 'array',
      view: {
        cells: [0, 1, 4, 9, 16, null, null, null],
        marks: { 0: 'done', 1: 'done', 2: 'done', 3: 'done', 4: 'done' },
        pointers: { squares: 0 },
        aux: [{ label: 'after realloc to 8 ints: first five kept, room for three more', cells: [0, 1, 4, 9, 16, 25, 36, 49] }]
      },
      caption: 'Authored diagram: the block from make_squares(5) and the block after realloc(…, 8 ints). The contents are preserved; the new slots are uninitialised until written.'
    },
    pseudocode: 'p = malloc(n * sizeof *p); if p is NULL: report failure, stop\nuse p[0..n-1]\ntmp = realloc(p, m * sizeof *tmp)\n  if tmp is NULL: p is still valid, free it or keep using it\n  else p = tmp                     (the old pointer value is dead)\nfree(p); p = NULL                  exactly once, by the owner',
    lineNotes: [
      { lines: '6-11', text: 'make_squares allocates with sizeof *block, checks for NULL, and fills every slot. Its comment states the ownership rule: the caller frees.' },
      { lines: '13-17', text: 'sum takes a const pointer: it only borrows the array, so it must not free it.' },
      { lines: '21-25', text: 'grow keeps realloc\'s result in a separate variable. On failure the old block is untouched and the caller still owns it.' },
      { lines: '35-42', text: 'calloc returns zeroed memory. The failure branch frees what main already owns before returning, so the error path leaks nothing.' },
      { lines: '45-54', text: 'After a successful grow, squares = bigger replaces the pointer. The old value may be invalid now, because realloc may have moved the data.' },
      { lines: '56-61', text: 'free, then set the pointer to NULL. A second free(NULL) is harmless; a second free of a dangling pointer would crash.' },
      { lines: '63-65', text: 'Every block is freed exactly once on the normal path; the sanitizer run confirms nothing leaked.' }
    ],
    sampleInput: 'No keyboard input. The program allocates 5 squares with malloc, 4 zeroed ints with calloc, grows the first block to 8 with realloc, then frees everything.',
    dryRun: {
      authored: true,
      rows: [
        { step: 'squares = make_squares(5)', state: 'malloc gives 20 bytes. Slots hold 0 1 4 9 16. squares owns the block.' },
        { step: 'zeroed = calloc(4, ...)', state: 'Four ints, all 0. Two owned blocks now.' },
        { step: 'bigger = grow(squares, 8)', state: 'realloc returns a block of 32 bytes with 0 1 4 9 16 preserved. It may be at a new address; squares = bigger.' },
        { step: 'free(zeroed); zeroed = NULL', state: 'Block returned. The pointer is cleared, so a second free(zeroed) does nothing.' },
        { step: 'free(squares)', state: 'No blocks remain: no leaks.' }
      ]
    },
    time: { best: 'O(1) for an allocation or free in the usual case', average: 'O(1) typically; allocators vary', worst: 'O(n) for realloc, which may copy n bytes', why: 'The allocator\'s cost is implementation dependent. realloc is the one that can copy, which is why growth by doubling beats growing by one.' },
    space: { value: 'O(n) for n requested elements', why: 'The block is n x sizeof(element) bytes. Allocators add a small header per block that C does not show you.' },
    edgeCases: [
      { case: 'malloc returns NULL', behaviour: 'make_squares returns NULL and the caller reports the error. The test run forces each of the first allocations to fail to prove the error paths free everything.' },
      { case: 'realloc fails', behaviour: 'It returns NULL and the old block is still valid and owned by the caller, so the error path frees it.' },
      { case: 'free(NULL)', behaviour: 'Defined to do nothing. This is why clearing a pointer after free makes later cleanup safe.' },
      { case: 'Allocating 0 bytes', behaviour: 'malloc(0) may return NULL or a unique pointer, depending on the implementation. Avoid depending on either.' }
    ],
    mistakes: [
      { mistake: 'p = realloc(p, n); with no temporary.', fix: 'If realloc returns NULL, p is overwritten and the old block leaks. Assign to a temporary, test it, then assign.' },
      { mistake: 'Using a pointer after free (dangling pointer) or freeing twice.', fix: 'Set the pointer to NULL immediately after free and keep one owner per block.' },
      { mistake: 'Using malloc\'d memory as if zeroed.', fix: 'malloc leaves it uninitialised. Initialise it yourself or use calloc.' },
      { mistake: 'Not checking malloc\'s result.', fix: 'Test for NULL before touching the memory, and free anything already owned on the failure path.' },
      { mistake: 'Writing n bytes where n elements were meant: malloc(n) for ints.', fix: 'Write malloc(n * sizeof *p).' }
    ],
    exercises: [
      { level: 'beginner', prompt: 'Allocate an array of 10 doubles with calloc, set element 9 to 3.5, print it, and free the block.', hint: 'Check for NULL, use sizeof *p, and free before returning.' },
      { level: 'intermediate', prompt: 'Find the bug: int *p = malloc(4 * sizeof *p); p = malloc(8 * sizeof *p); free(p);', hint: 'What happened to the first block?' },
      { level: 'advanced', prompt: 'Write a function that reads values into a growing array, doubling with realloc. On realloc failure it must return the values read so far and free nothing it does not own.', hint: 'Use a temporary pointer and decide who owns the old block on failure.' }
    ],
    quiz: [
      { question: 'What does realloc return when it cannot satisfy the request?', options: ['The old pointer, freed', 'NULL, and the old block is still valid', 'NULL, and the old block is freed', 'A pointer to 0 bytes'], correct: 1, explanation: 'On failure the original block is untouched. That is why you must not overwrite your only pointer with the result.' },
      { question: 'Which is a dangling pointer?', options: ['A pointer to an allocated block', 'A pointer that was freed and still holds the old address', 'NULL', 'A pointer to a local array inside its own function'], correct: 1, explanation: 'After free the address is invalid but the pointer variable still holds it. Using it is undefined behaviour.' },
      { question: 'What is the difference between malloc and calloc?', options: ['calloc zeroes the memory', 'malloc is faster in every case', 'calloc never fails', 'malloc takes two arguments'], correct: 0, explanation: 'calloc sets every byte to zero. malloc leaves the contents indeterminate.' },
      { question: 'A function returns a pointer from malloc. Who must free it?', options: ['The function itself', 'The caller, which now owns it', 'The operating system, always, immediately', 'Nobody'], correct: 1, explanation: 'Ownership transfers with the returned pointer. The rule must be documented and followed.' }
    ],
    examTip: 'When you write an allocation in an exam answer, add the NULL check and the free. Examiners look for both.',
    memory: 'Two blocks are allocated (squares and zeroed). squares is replaced by realloc\'s result; zeroed is freed and cleared. Each block is freed exactly once, and the error paths free whatever is owned at that point.',
    crossChecks: []
  }
]);
