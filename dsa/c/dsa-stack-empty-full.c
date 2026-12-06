#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define CAPACITY 2

enum Status { OK, OVERFLOW_ERR, UNDERFLOW_ERR };

struct Stack {
    int data[CAPACITY];
    int top;
};

struct Op {
    const char *name; /* "push", "pop" or "peek" */
    int arg;
};

static int is_empty(const struct Stack *s) { return s->top == -1; }
static int is_full(const struct Stack *s) { return s->top == CAPACITY - 1; }

/* Every operation checks the boundary first and reports it, instead of touching memory outside the array. */
static enum Status push(struct Stack *s, int value) {
    if (is_full(s)) return OVERFLOW_ERR;
    s->data[++s->top] = value;
    return OK;
}

static enum Status pop(struct Stack *s, int *value) {
    if (is_empty(s)) return UNDERFLOW_ERR;
    *value = s->data[s->top--];
    return OK;
}

static enum Status peek(const struct Stack *s, int *value) {
    if (is_empty(s)) return UNDERFLOW_ERR;
    *value = s->data[s->top];
    return OK;
}

static void print_stack(const struct Stack *s) {
    printf("[");
    for (int i = 0; i <= s->top; i++) printf("%s%d", i ? " " : "", s->data[i]);
    printf("]");
}

static void run(const struct Op *ops, int count) {
    struct Stack s = { {0}, -1 };
    int overflow = 0;
    int underflow = 0;
    for (int i = 0; i < count; i++) {
        int value = 0;
        enum Status status = OK;
        if (strcmp(ops[i].name, "push") == 0) status = push(&s, ops[i].arg);
        else if (strcmp(ops[i].name, "pop") == 0) status = pop(&s, &value);
        else status = peek(&s, &value);

        if (status == OVERFLOW_ERR) overflow++;
        if (status == UNDERFLOW_ERR) underflow++;
        printf("%-7s ", ops[i].name);
        if (status == OVERFLOW_ERR) printf("OVERFLOW  ");
        else if (status == UNDERFLOW_ERR) printf("UNDERFLOW ");
        else printf("ok        ");
        print_stack(&s);
        printf("  isEmpty=%d isFull=%d\n", is_empty(&s), is_full(&s));
    }
    printf("Result: stack:");
    if (is_empty(&s)) printf(" (empty)");
    for (int i = 0; i <= s.top; i++) printf(" %d", s.data[i]);
    printf(" | overflow: %d | underflow: %d\n", overflow, underflow);
}

int main(void) {
    /* Capacity is 2: the third push overflows, and popping an empty stack underflows. */
    const struct Op script[] = {
        { "push", 1 }, { "push", 2 }, { "push", 3 },
        { "pop", 0 }, { "pop", 0 }, { "pop", 0 }, { "pop", 0 }, { "peek", 0 }
    };
    run(script, (int)(sizeof script / sizeof script[0]));

    printf("--- a stack that is never overfilled ---\n");
    const struct Op calm[] = { { "push", 7 }, { "peek", 0 }, { "pop", 0 } };
    run(calm, (int)(sizeof calm / sizeof calm[0]));
    return EXIT_SUCCESS;
}
