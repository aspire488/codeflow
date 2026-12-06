#include <stdio.h>
#include <stdlib.h>

#define CAPACITY 5

/* A linear queue: front and rear only move right. A slot behind front is never used again. */
struct Queue {
    int data[CAPACITY];
    int front;
    int rear;
};

static int is_empty(const struct Queue *q) { return q->front > q->rear; }
static int is_full(const struct Queue *q) { return q->rear == CAPACITY - 1; }

static int enqueue(struct Queue *q, int value) {
    if (is_full(q)) return 0;
    q->data[++q->rear] = value;
    return 1;
}

static int dequeue(struct Queue *q) { return q->data[q->front++]; }

static void show(const char *what, const struct Queue *q) {
    printf("%-22s [", what);
    for (int i = 0; i < CAPACITY; i++) {
        if (i >= q->front && i <= q->rear) printf("%s%d", i ? " " : "", q->data[i]);
        else printf("%s_", i ? " " : "");
    }
    printf("]  front=%d rear=%d\n", q->front, q->rear);
}

/* One cure: shift everything back to index 0. It works but costs O(n) every time. */
static void compact(struct Queue *q) {
    int n = q->rear - q->front + 1;
    for (int i = 0; i < n; i++) q->data[i] = q->data[q->front + i];
    q->front = 0;
    q->rear = n - 1;
}

int main(void) {
    struct Queue q = { {0}, 0, -1 };
    for (int v = 1; v <= CAPACITY; v++) enqueue(&q, v);
    show("full after 5 enqueues", &q);

    int removed = 3;
    for (int i = 0; i < removed; i++) dequeue(&q);
    show("after 3 dequeues", &q);

    int free_slots = CAPACITY - (q.rear - q.front + 1);
    printf("slots actually free: %d\n", free_slots);
    printf("enqueue 99 accepted: %s\n", enqueue(&q, 99) ? "yes" : "no");
    printf("Result: wasted %d of %d\n", q.front, CAPACITY);

    compact(&q);
    show("after compacting", &q);
    printf("enqueue 99 accepted: %s\n", enqueue(&q, 99) ? "yes" : "no");
    show("after enqueue 99", &q);
    return EXIT_SUCCESS;
}
