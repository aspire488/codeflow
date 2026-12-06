#include <stdio.h>
#include <stdlib.h>

#define SIZE 6

/* Two stacks share one array. Stack 1 grows right from index 0, stack 2 grows left from the last index.
   Neither has a fixed share: overflow happens only when the whole array is used. */
struct TwoStacks {
    int data[SIZE];
    int top1;
    int top2;
};

static void init(struct TwoStacks *t) {
    t->top1 = -1;
    t->top2 = SIZE;
}

static int is_full(const struct TwoStacks *t) { return t->top1 + 1 == t->top2; }

static int push1(struct TwoStacks *t, int value) {
    if (is_full(t)) return 0;
    t->data[++t->top1] = value;
    return 1;
}

static int push2(struct TwoStacks *t, int value) {
    if (is_full(t)) return 0;
    t->data[--t->top2] = value;
    return 1;
}

static int pop1(struct TwoStacks *t, int *value) {
    if (t->top1 == -1) return 0;
    *value = t->data[t->top1--];
    return 1;
}

static int pop2(struct TwoStacks *t, int *value) {
    if (t->top2 == SIZE) return 0;
    *value = t->data[t->top2++];
    return 1;
}

static void show(const char *what, const struct TwoStacks *t) {
    printf("%-10s [", what);
    for (int i = 0; i < SIZE; i++) {
        int used = i <= t->top1 || i >= t->top2;
        if (used) printf("%s%d", i ? " " : "", t->data[i]);
        else printf("%s_", i ? " " : "");
    }
    printf("]  top1=%d top2=%d\n", t->top1, t->top2);
}

int main(void) {
    struct TwoStacks t;
    int value = 0;
    init(&t);
    show("start", &t);

    push1(&t, 10);
    push1(&t, 20);
    push1(&t, 30);
    show("push1 x3", &t);
    push2(&t, 90);
    push2(&t, 80);
    show("push2 x2", &t);
    push1(&t, 40);
    show("push1 40", &t);

    /* The array is full now, even though stack 2 holds only two items. */
    printf("push2 70 accepted: %s\n", push2(&t, 70) ? "yes" : "no");

    if (pop1(&t, &value)) printf("pop1 returned %d\n", value);
    printf("push2 70 accepted: %s\n", push2(&t, 70) ? "yes" : "no");
    show("push2 70", &t);

    while (pop2(&t, &value)) printf("pop2 returned %d\n", value);
    printf("pop2 on empty stack 2 accepted: %s\n", pop2(&t, &value) ? "yes" : "no");
    show("end", &t);
    return EXIT_SUCCESS;
}
