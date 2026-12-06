#include <stdio.h>
#include <stdlib.h>

/* A linked queue keeps two pointers: front (where items leave) and rear (where items arrive).
   Both ends are O(1), and there is no capacity, only the heap limit. */
struct Node {
    int value;
    struct Node *next;
};

struct Queue {
    struct Node *front;
    struct Node *rear;
};

/* Returns 1 on success, 0 if malloc failed. */
static int enqueue(struct Queue *q, int value) {
    struct Node *node = malloc(sizeof *node);
    if (node == NULL) return 0;
    node->value = value;
    node->next = NULL;
    if (q->rear == NULL) q->front = node; /* the queue was empty: the node is both ends */
    else q->rear->next = node;
    q->rear = node;
    return 1;
}

/* Returns 1 and stores the value, or 0 on underflow. */
static int dequeue(struct Queue *q, int *value) {
    if (q->front == NULL) return 0;
    struct Node *old = q->front;
    *value = old->value;
    q->front = old->next;
    if (q->front == NULL) q->rear = NULL; /* last item left: rear must not dangle */
    free(old);
    return 1;
}

static void show(const char *what, const struct Queue *q) {
    printf("%-11s -> [", what);
    for (const struct Node *walk = q->front; walk != NULL; walk = walk->next) printf("%s%d", walk == q->front ? "" : " ", walk->value);
    printf("]  front=%s rear=%s\n", q->front ? "set" : "NULL", q->rear ? "set" : "NULL");
}

static void free_all(struct Queue *q) {
    int value;
    while (dequeue(q, &value)) {
    }
}

int main(void) {
    struct Queue q = { NULL, NULL };
    int value = 0;
    int ok = 1;

    show("start", &q);
    for (int v = 10; ok && v <= 30; v += 10) {
        ok = enqueue(&q, v);
        if (ok) {
            char label[24];
            snprintf(label, sizeof label, "enqueue %d", v);
            show(label, &q);
        }
    }
    if (ok && dequeue(&q, &value)) printf("dequeue returned %d\n", value);
    if (ok) show("dequeue", &q);
    while (ok && dequeue(&q, &value)) printf("dequeue returned %d\n", value);
    if (ok) {
        show("emptied", &q);
        printf("dequeue on empty accepted: %s\n", dequeue(&q, &value) ? "yes" : "no");
    }

    free_all(&q);
    if (!ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
