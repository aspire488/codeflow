#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define CAPACITY 4

/* A circular queue. front and rear wrap to 0 with % CAPACITY, so freed slots are reused.
   count separates a full queue from an empty one, because front == rear + 1 (mod CAPACITY) in both. */
struct Queue {
    int data[CAPACITY];
    int front;
    int rear;
    int count;
};

struct Op {
    const char *name;
    int arg;
};

static void init(struct Queue *q) {
    q->front = 0;
    q->rear = CAPACITY - 1;
    q->count = 0;
}

static int enqueue(struct Queue *q, int value) {
    if (q->count == CAPACITY) return 0;
    q->rear = (q->rear + 1) % CAPACITY;
    q->data[q->rear] = value;
    q->count++;
    return 1;
}

static int dequeue(struct Queue *q, int *value) {
    if (q->count == 0) return 0;
    *value = q->data[q->front];
    q->front = (q->front + 1) % CAPACITY;
    q->count--;
    return 1;
}

static void run(const struct Op *ops, int n) {
    struct Queue q;
    int overflow = 0;
    int underflow = 0;
    init(&q);
    for (int i = 0; i < n; i++) {
        int value = 0;
        if (strcmp(ops[i].name, "enqueue") == 0) {
            if (!enqueue(&q, ops[i].arg)) overflow++;
            printf("enqueue %d  front=%d rear=%d count=%d\n", ops[i].arg, q.front, q.rear, q.count);
        } else {
            if (!dequeue(&q, &value)) underflow++;
            printf("dequeue    front=%d rear=%d count=%d\n", q.front, q.rear, q.count);
        }
    }
    printf("Result: queue:");
    if (q.count == 0) printf(" (empty)");
    for (int i = 0; i < q.count; i++) printf(" %d", q.data[(q.front + i) % CAPACITY]);
    printf(" | front %d rear %d | count %d | overflow %d | underflow %d\n", q.front, q.rear, q.count, overflow, underflow);
}

int main(void) {
    /* Capacity 4. The fifth enqueue lands in slot 0, which the first dequeue freed. */
    const struct Op wrap[] = {
        { "enqueue", 1 }, { "enqueue", 2 }, { "enqueue", 3 }, { "dequeue", 0 },
        { "dequeue", 0 }, { "enqueue", 4 }, { "enqueue", 5 }
    };
    run(wrap, (int)(sizeof wrap / sizeof wrap[0]));

    printf("--- full, then empty ---\n");
    const struct Op edge[] = {
        { "enqueue", 1 }, { "enqueue", 2 }, { "enqueue", 3 }, { "enqueue", 4 }, { "enqueue", 5 },
        { "dequeue", 0 }, { "dequeue", 0 }, { "dequeue", 0 }, { "dequeue", 0 }, { "dequeue", 0 }
    };
    run(edge, (int)(sizeof edge / sizeof edge[0]));
    return EXIT_SUCCESS;
}
