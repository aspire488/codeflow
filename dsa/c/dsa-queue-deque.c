#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define CAPACITY 5

enum Kind { UNRESTRICTED, INPUT_RESTRICTED, OUTPUT_RESTRICTED };

/* A double-ended queue on a circular array. front moves backwards for addfront, so it wraps downward. */
struct Deque {
    int data[CAPACITY];
    int front;
    int count;
};

struct Op {
    const char *name; /* addfront, addrear, delfront or delrear */
    int arg;
};

/* Returns 1 if the operation was accepted. A restricted end, overflow and underflow all return 0. */
static int apply(struct Deque *d, enum Kind kind, const struct Op *op) {
    if (strcmp(op->name, "addfront") == 0) {
        if (kind == INPUT_RESTRICTED || d->count == CAPACITY) return 0;
        d->front = (d->front - 1 + CAPACITY) % CAPACITY;
        d->data[d->front] = op->arg;
        d->count++;
    } else if (strcmp(op->name, "addrear") == 0) {
        if (d->count == CAPACITY) return 0;
        d->data[(d->front + d->count) % CAPACITY] = op->arg;
        d->count++;
    } else if (strcmp(op->name, "delfront") == 0) {
        if (d->count == 0) return 0;
        d->front = (d->front + 1) % CAPACITY;
        d->count--;
    } else {
        if (kind == OUTPUT_RESTRICTED || d->count == 0) return 0;
        d->count--;
    }
    return 1;
}

static void run(const char *title, enum Kind kind, const struct Op *ops, int n) {
    struct Deque d = { {0}, 0, 0 };
    int rejected = 0;
    printf("%s\n", title);
    for (int i = 0; i < n; i++) {
        int ok = apply(&d, kind, &ops[i]);
        if (!ok) rejected++;
        printf("  %-9s %s front=%d count=%d\n", ops[i].name, ok ? "ok      " : "REJECTED", d.front, d.count);
    }
    printf("Result: deque:");
    if (d.count == 0) printf(" (empty)");
    for (int i = 0; i < d.count; i++) printf(" %d", d.data[(d.front + i) % CAPACITY]);
    printf(" | rejected %d\n", rejected);
}

int main(void) {
    const struct Op plain[] = { { "addrear", 1 }, { "addrear", 2 }, { "addfront", 9 }, { "delrear", 0 }, { "delfront", 0 } };
    run("Deque, no restriction:", UNRESTRICTED, plain, 5);

    /* Input-restricted: items may enter only at the rear, but may leave from either end. */
    const struct Op in_ops[] = { { "addrear", 1 }, { "addrear", 2 }, { "addfront", 9 }, { "delfront", 0 }, { "delrear", 0 } };
    run("Input-restricted deque:", INPUT_RESTRICTED, in_ops, 5);

    /* Output-restricted: items may enter at either end, but may leave only from the front. */
    const struct Op out_ops[] = { { "addfront", 1 }, { "addrear", 2 }, { "delrear", 0 }, { "delfront", 0 }, { "delfront", 0 } };
    run("Output-restricted deque:", OUTPUT_RESTRICTED, out_ops, 5);
    return EXIT_SUCCESS;
}
