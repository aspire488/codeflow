#include <stdio.h>
#include <stddef.h>

#define CAP 4

/* ---- A stack stored in an array: the end of the used part is the top. ---- */
struct Stack {
    int items[CAP];
    int top;          /* index of the top element, -1 when empty */
};

static int push(struct Stack *s, int value) {
    if (s->top == CAP - 1) return 0;   /* overflow */
    s->items[++s->top] = value;
    return 1;
}

static int pop(struct Stack *s, int *out) {
    if (s->top < 0) return 0;          /* underflow */
    *out = s->items[s->top--];
    return 1;
}

/* ---- A circular queue stored in an array: indexes wrap with %. ---- */
struct Queue {
    int slots[CAP];
    int front;        /* index of the oldest element */
    int count;        /* how many elements are stored */
};

static int enqueue(struct Queue *q, int value) {
    if (q->count == CAP) return 0;     /* full */
    int rear = (q->front + q->count) % CAP;
    q->slots[rear] = value;
    q->count++;
    printf("  enqueue %d into slot %d\n", value, rear);
    return 1;
}

static int dequeue(struct Queue *q, int *out) {
    if (q->count == 0) return 0;       /* empty */
    *out = q->slots[q->front];
    printf("  dequeue %d from slot %d\n", *out, q->front);
    q->front = (q->front + 1) % CAP;
    q->count--;
    return 1;
}

int main(void) {
    struct Stack s = {{0}, -1};
    int value;

    printf("Stack: push 1 2 3 4, then a fifth push\n");
    for (int v = 1; v <= 4; v++) push(&s, v);
    printf("  fifth push accepted: %s\n", push(&s, 5) ? "yes" : "no");
    printf("Result: pop order");
    while (pop(&s, &value)) printf(" %d", value);
    printf("\n");
    printf("  pop on empty accepted: %s\n", pop(&s, &value) ? "yes" : "no");

    struct Queue q = {{0}, 0, 0};
    printf("Queue: enqueue 10 20 30 40\n");
    for (int v = 10; v <= 40; v += 10) enqueue(&q, v);
    printf("  enqueue on full accepted: %s\n", enqueue(&q, 50) ? "yes" : "no");
    printf("Free two slots at the front\n");
    dequeue(&q, &value);
    dequeue(&q, &value);
    printf("Wraparound: the next two go to the start of the array\n");
    enqueue(&q, 50);
    enqueue(&q, 60);
    printf("Drain the queue\n");
    int order[CAP];
    int got = 0;
    while (got < CAP && dequeue(&q, &order[got])) got++;
    printf("Result: dequeue order");
    for (int i = 0; i < got; i++) printf(" %d", order[i]);
    printf("\n");
    printf("  dequeue on empty accepted: %s\n", dequeue(&q, &value) ? "yes" : "no");
    return 0;
}
