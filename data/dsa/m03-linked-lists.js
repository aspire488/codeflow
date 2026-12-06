// Module 3: linked lists. See docs/DSA-SPEC.md for the lesson contract.
dsaRegisterLessons('dsa-linked-lists', [
  {
    id: 'dsa-sll-insert',
    title: 'Singly linked list: insertion',
    covers: ['SLL insertion at beginning', 'SLL insertion at end', 'SLL insertion at a specified position', 'SLL insertion after a given node'],
    concept: [
      'A singly linked list is a chain of nodes that live anywhere on the heap. Each node holds a value and the address of the next node, so inserting never shifts existing elements. You only rewire pointers.',
      'Every insertion follows the same order: allocate the node, point it at its successor, then point its predecessor at it. Do those last two the other way round and you lose the rest of the list.',
      'Insertion at the beginning changes head itself. That is why the C functions take struct Node **head, the address of the caller\'s head pointer. A plain struct Node * would only change a local copy.'
    ],
    diagram: {
      lab: 'sll-insert-head',
      input: { values: '10 20 30', value: 5 },
      show: [0, 'last'],
      caption: 'Before and after inserting 5 at the beginning, computed by running the algorithm.'
    },
    pseudocode: 'insert_at(head, pos, value):\n  if pos == 0: new node points at head, head = new node\n  walk to node pos - 1 (fail if the list ends first)\n  new->next = walk->next\n  walk->next = new',
    lineNotes: [
      { lines: '4-7', text: 'The node type. next is a pointer to the same struct, which is what lets nodes chain together.' },
      { lines: '10-17', text: 'make_node wraps malloc and returns NULL on failure, so every caller has one thing to check. sizeof *node stays correct if the type changes.' },
      { lines: '20-26', text: 'insert_head links the new node to the old head first, then moves head. The double pointer lets it change the caller\'s variable.' },
      { lines: '28-39', text: 'insert_tail handles the empty list separately, because then there is no last node to attach to. Otherwise it walks to the node whose next is NULL.' },
      { lines: '41-48', text: 'insert_after is the one line of rewiring every other insertion reuses. It rejects a NULL target, which is how an out-of-range position gets reported.' },
      { lines: '51-57', text: 'insert_at walks to the node before pos. If the walk falls off the end, walk is NULL and insert_after returns 0.' },
      { lines: '66-72', text: 'free_list saves next before freeing, because reading head->next after free(head) is a use-after-free.' },
      { lines: '98-105', text: 'Boundary cases run for real here: inserting into an empty list and asking for a position past the end.' }
    ],
    sampleInput: 'No keyboard input. main() builds the list 10 20 30, then inserts 5 at the head, 40 at the tail and 15 at position 2.',
    dryRun: { lab: 'sll-insert-head', input: { values: '10 20 30', value: 5 } },
    time: {
      best: 'O(1): at the head, or after a node you already hold',
      average: 'O(n): walking to a position',
      worst: 'O(n): the tail, without a tail pointer',
      why: 'Rewiring takes constant time. The cost is reaching the insertion point, since a list has no random access.'
    },
    space: { value: 'O(1) extra', why: 'Each insertion allocates one node, and the traversal uses a single walking pointer.' },
    edgeCases: [
      { case: 'Empty list', behaviour: 'head is NULL. insert_head and position 0 work directly; insert_tail takes its special branch.' },
      { case: 'Single node', behaviour: 'The head is also the tail, so inserting after it makes the new node the last one.' },
      { case: 'Position past the end', behaviour: 'The walk reaches NULL, insert_after returns 0 and the list is unchanged.' },
      { case: 'Negative position', behaviour: 'Rejected before any allocation, so nothing can leak.' },
      { case: 'malloc returns NULL', behaviour: 'The function returns 0 and the existing list stays intact and freeable.' }
    ],
    mistakes: [
      { mistake: 'Writing head = node before node->next = head.', fix: 'Link the new node first. Otherwise the only reference to the old list is gone and it leaks.' },
      { mistake: 'Passing struct Node *head when the head can change.', fix: 'Pass struct Node **head, or return the new head and assign it.' },
      { mistake: 'Not checking malloc, then writing to node->value.', fix: 'Check for NULL before touching the node.' },
      { mistake: 'Walking with while (walk != NULL) to find the tail.', fix: 'Stop at walk->next == NULL. Otherwise walk is NULL when you need the last node.' }
    ],
    exercises: [
      { level: 'beginner', prompt: 'Trace insert_at(&head, 1, 99) on the list 1 2 3. Draw the pointers after each assignment.', hint: 'The walk stops immediately, at the node holding 1.' },
      { level: 'intermediate', prompt: 'Add a tail pointer so insert_tail runs in O(1). Which other functions must now keep it correct?', hint: 'Think about the first insertion into an empty list.' },
      { level: 'intermediate', prompt: 'Write insert_sorted, which keeps the list in ascending order.', hint: 'Stop at the node before the first larger value, then reuse insert_after.' }
    ],
    quiz: [
      { question: 'Why does insert_head take struct Node **head?', options: ['It needs to change the caller\'s head pointer', 'It runs faster', 'C requires it for structs', 'To avoid calling malloc'], correct: 0, explanation: 'C passes arguments by value. To change the caller\'s pointer, the function needs its address.' },
      { question: 'What is the worst-case time to insert at the end of a list with no tail pointer?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], correct: 2, explanation: 'You must walk every node to find the last one.' },
      { question: 'Which order is safe when inserting after node p?', options: ['p->next = new; new->next = p->next;', 'new->next = p->next; p->next = new;', 'free(p); p->next = new;', 'new = p->next; p->next = new;'], correct: 1, explanation: 'Doing p->next = new first overwrites the only link to the rest of the list.' }
    ],
    examTip: 'Always say what happens on an empty list. Examiners check that case first.',
    lab: 'sll-insert-head',
    crossChecks: [{ lab: 'sll-insert-head', input: { values: '10 20 30', value: 5 } }]
  }
]);
