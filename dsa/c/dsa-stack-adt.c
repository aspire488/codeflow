#include <stdio.h>
#include <stdlib.h>

#define CAPACITY 4

/* A stack stored in an array. top is the index of the newest element, -1 when empty. */
struct Stack {
    int data[CAPACITY];
    int top;
    int overflow;
    int underflow;
};

static void init(struct Stack *s) {
    s->top = -1;
    s->overflow = 0;
    s->underflow = 0;
}

static int is_empty(const struct Stack *s) { return s->top == -1; }
static int is_full(const struct Stack *s) { return s->top == CAPACITY - 1; }

/* Returns 1 on success, 0 on overflow. The stack is unchanged on overflow. */
static int push(struct Stack *s, int value) {
    if (is_full(s)) {
        s->overflow++;
        return 0;
    }
    s->top++;
    s->data[s->top] = value;
    return 1;
}

/* Returns 1 and stores the value, or returns 0 on underflow. */
static int pop(struct Stack *s, int *value) {
    if (is_empty(s)) {
        s->underflow++;
        return 0;
    }
    *value = s->data[s->top];
    s->top--;
    return 1;
}

static int peek(struct Stack *s, int *value) {
    if (is_empty(s)) {
        s->underflow++;
        return 0;
    }
    *value = s->data[s->top];
    return 1;
}

/* Prints the stack from bottom to top, then the index of top. */
static void show(const char *what, const struct Stack *s) {
    printf("%-8s -> [", what);
    for (int i = 0; i <= s->top; i++) printf("%s%d", i ? " " : "", s->data[i]);
    printf("]  top=%d\n", s->top);
}

static void print_result(const struct Stack *s) {
    printf("Result: stack:");
    if (is_empty(s)) printf(" (empty)");
    for (int i = 0; i <= s->top; i++) printf(" %d", s->data[i]);
    printf(" | overflow: %d | underflow: %d\n", s->overflow, s->underflow);
}

int main(void) {
    struct Stack s;
    int value = 0;
    init(&s);
    show("start", &s);

    push(&s, 3);
    show("push 3", &s);
    push(&s, 4);
    show("push 4", &s);
    push(&s, 5);
    show("push 5", &s);
    if (pop(&s, &value)) printf("pop returned %d\n", value);
    show("pop", &s);
    if (peek(&s, &value)) printf("peek returned %d\n", value);
    show("peek", &s);
    print_result(&s);

    /* Last in, first out: pushing 1 2 3 4 gives 4 3 2 1 when popped. */
    struct Stack t;
    init(&t);
    for (int i = 1; i <= 4; i++) push(&t, i);
    printf("Popped in order:");
    while (pop(&t, &value)) printf(" %d", value);
    printf("\n");

    return EXIT_SUCCESS;
}
