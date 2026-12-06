#include <stdio.h>
#include <stdlib.h>

#define EMPTY (-1) /* never used */
#define TOMB (-2)  /* used once, then deleted */

struct Table {
    int *slot;
    int size;
    int count; /* live keys */
    int tombs; /* tombstones */
};

struct Op {
    char kind; /* 'i' insert, 's' search, 'd' delete */
    int key;
};

static int table_init(struct Table *t, int size) {
    t->slot = malloc((size_t)size * sizeof *t->slot);
    if (t->slot == NULL) return 0;
    for (int i = 0; i < size; i++) t->slot[i] = EMPTY;
    t->size = size;
    t->count = 0;
    t->tombs = 0;
    return 1;
}

/* Linear probing: the slot tried on attempt i. */
static int probe(int key, int size, int i) {
    return (key % size + i) % size;
}

/* Returns 1 if inserted, 0 if the key was already there, -1 if no slot was found. */
static int table_insert(struct Table *t, int key) {
    int first_tomb = -1;
    for (int i = 0; i < t->size; i++) {
        int s = probe(key, t->size, i);
        if (t->slot[s] == EMPTY) {
            if (first_tomb >= 0) {
                s = first_tomb;
                t->tombs--;
            }
            t->slot[s] = key;
            t->count++;
            return 1;
        }
        if (t->slot[s] == TOMB) {
            if (first_tomb < 0) first_tomb = s;
        } else if (t->slot[s] == key) {
            return 0;
        }
    }
    if (first_tomb >= 0) {
        t->slot[first_tomb] = key;
        t->tombs--;
        t->count++;
        return 1;
    }
    return -1;
}

/* Returns the slot holding key, or -1. Tombstones are skipped, only EMPTY stops the search. */
static int table_find(const struct Table *t, int key) {
    for (int i = 0; i < t->size; i++) {
        int s = probe(key, t->size, i);
        if (t->slot[s] == EMPTY) return -1;
        if (t->slot[s] == key) return s;
    }
    return -1;
}

static int table_delete(struct Table *t, int key) {
    int s = table_find(t, key);
    if (s < 0) return 0;
    t->slot[s] = TOMB;
    t->count--;
    t->tombs++;
    return 1;
}

static void print_table(const struct Table *t) {
    for (int i = 0; i < t->size; i++) {
        if (i > 0) printf(" ");
        if (t->slot[i] == EMPTY) printf("-");
        else if (t->slot[i] == TOMB) printf("X");
        else printf("%d", t->slot[i]);
    }
    printf("\n");
}

static void run_script(struct Table *t, const struct Op *ops, int n) {
    for (int k = 0; k < n; k++) {
        int key = ops[k].key;
        if (ops[k].kind == 'i') {
            int r = table_insert(t, key);
            if (r == 1) printf("insert %d -> placed in slot %d\n", key, table_find(t, key));
            else if (r == 0) printf("insert %d -> already present\n", key);
            else printf("insert %d -> no slot found\n", key);
        } else if (ops[k].kind == 's') {
            int s = table_find(t, key);
            if (s >= 0) printf("search %d -> found in slot %d\n", key, s);
            else printf("search %d -> not found\n", key);
        } else {
            printf("delete %d -> %s\n", key, table_delete(t, key) ? "tombstone left" : "not present");
        }
    }
}

/* The wrong way: empty the slot. Any key that was probed past this slot becomes unreachable. */
static int table_delete_naive(struct Table *t, int key) {
    int s = table_find(t, key);
    if (s < 0) return 0;
    t->slot[s] = EMPTY;
    t->count--;
    return 1;
}

/* 3, 10 and 17 all have home slot 3 in a table of 7, so they sit in slots 3, 4, 5. */
static int demo(int naive) {
    struct Table t;
    if (!table_init(&t, 7)) return 0;
    const struct Op fill[] = {{'i', 3}, {'i', 10}, {'i', 17}};
    const struct Op look[] = {{'s', 17}};
    printf(naive ? "Deleting 10 by emptying its slot:\n" : "Deleting 10 with a tombstone:\n");
    run_script(&t, fill, 3);
    if (naive) printf("delete 10 -> %s\n", table_delete_naive(&t, 10) ? "slot emptied" : "not present");
    else printf("delete 10 -> %s\n", table_delete(&t, 10) ? "tombstone left" : "not present");
    run_script(&t, look, 1);
    printf("Result: ");
    print_table(&t);
    free(t.slot);
    return 1;
}

int main(void) {
    int ok = demo(0) && demo(1);
    if (!ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
