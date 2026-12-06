#include <stdio.h>
#include <stdlib.h>

#define CAPACITY 4

/* An array queue. Items enter at rear and leave at front, so the oldest item always leaves first (FIFO).
   Empty is front > rear. This basic version never reuses a slot behind front. */
struct Queue {
    int data[CAPACITY];
    int front;
    int rear;
    int overflow;
    int underflow;
};

static void init(struct Queue *q) {
    q->front = 0;
    q->rear = -1;
    q->overflow = 0;
    q->underflow = 0;
}

static int is_empty(const struct Queue *q) { return q->front > q->rear; }
static int is_full(const struct Queue *q) { return q->rear == CAPACITY - 1; }

static int enqueue(struct Queue *q, int value) {
    if (is_full(q)) {
        q->overflow++;
        return 0;
    }
    q->rear++;
    q->data[q->rear] = value;
    return 1;
}

static int dequeue(struct Queue *q, int *value) {
    if (is_empty(q)) {
        q->underflow++;
        return 0;
    }
    *value = q->data[q->front];
    q->front++;
    return 1;
}

static int front_value(struct Queue *q, int *value) {
    if (is_empty(q)) {
        q->underflow++;
        return 0;
    }
    *value = q->data[q->front];
    return 1;
}

static void show(const char *what, const struct Queue *q) {
    printf("%-10s -> [", what);
    for (int i = q->front; i <= q->rear; i++) printf("%s%d", i > q->front ? " " : "", q->data[i]);
    printf("]  front=%d rear=%d\n", q->front, q->rear);
}

int main(void) {
    struct Queue q;
    int value = 0;
    init(&q);
    show("start", &q);

    enqueue(&q, 3);
    show("enqueue 3", &q);
    enqueue(&q, 4);
    show("enqueue 4", &q);
    enqueue(&q, 5);
    show("enqueue 5", &q);
    if (dequeue(&q, &value)) printf("dequeue returned %d\n", value);
    show("dequeue", &q);
    if (front_value(&q, &value)) printf("front is %d\n", value);

    printf("Result: queue:");
    if (is_empty(&q)) printf(" (empty)");
    for (int i = q.front; i <= q.rear; i++) printf(" %d", q.data[i]);
    printf(" | front %d rear %d | overflow %d | underflow %d\n", q.front, q.rear, q.overflow, q.underflow);

    /* First in, first out: 1 2 3 comes out as 1 2 3. A stack would give 3 2 1. */
    struct Queue t;
    init(&t);
    for (int i = 1; i <= 3; i++) enqueue(&t, i);
    printf("Dequeued in order:");
    while (dequeue(&t, &value)) printf(" %d", value);
    printf("\n");
    return EXIT_SUCCESS;
}
