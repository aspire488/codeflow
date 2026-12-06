#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define CAPACITY 3

struct Queue {
    int data[CAPACITY];
    int front;
    int rear;
};

struct Op {
    const char *name; /* "enqueue", "dequeue" or "front" */
    int arg;
};

static int is_empty(const struct Queue *q) { return q->front > q->rear; }
static int is_full(const struct Queue *q) { return q->rear == CAPACITY - 1; }

/* Returns 1 if the operation worked, 0 if it hit overflow or underflow. */
static int apply(struct Queue *q, const struct Op *op, int *value) {
    if (strcmp(op->name, "enqueue") == 0) {
        if (is_full(q)) return 0;
        q->data[++q->rear] = op->arg;
    } else if (strcmp(op->name, "dequeue") == 0) {
        if (is_empty(q)) return 0;
        *value = q->data[q->front++];
    } else {
        if (is_empty(q)) return 0;
        *value = q->data[q->front];
    }
    return 1;
}

static void run(const struct Op *ops, int count) {
    struct Queue q = { {0}, 0, -1 };
    int overflow = 0;
    int underflow = 0;
    for (int i = 0; i < count; i++) {
        int value = 0;
        int ok = apply(&q, &ops[i], &value);
        int adds = strcmp(ops[i].name, "enqueue") == 0;
        if (!ok) {
            if (adds) overflow++;
            else underflow++;
        }
        printf("%-8s %-10s front=%d rear=%d isEmpty=%d isFull=%d\n", ops[i].name,
               ok ? "ok" : (adds ? "OVERFLOW" : "UNDERFLOW"), q.front, q.rear, is_empty(&q), is_full(&q));
    }
    printf("Result: queue:");
    if (is_empty(&q)) printf(" (empty)");
    for (int i = q.front; i <= q.rear; i++) printf(" %d", q.data[i]);
    printf(" | front %d rear %d | overflow %d | underflow %d\n", q.front, q.rear, overflow, underflow);
}

int main(void) {
    /* Capacity is 3. After two dequeues the queue holds one item, yet enqueue still overflows. */
    const struct Op script[] = {
        { "enqueue", 1 }, { "enqueue", 2 }, { "enqueue", 3 },
        { "dequeue", 0 }, { "dequeue", 0 }, { "enqueue", 4 }
    };
    run(script, (int)(sizeof script / sizeof script[0]));

    printf("--- underflow ---\n");
    const struct Op empty[] = { { "dequeue", 0 }, { "front", 0 }, { "enqueue", 9 }, { "dequeue", 0 }, { "dequeue", 0 } };
    run(empty, (int)(sizeof empty / sizeof empty[0]));
    return EXIT_SUCCESS;
}
