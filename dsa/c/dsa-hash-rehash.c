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

static void print_table(const struct Table *t) {
    for (int i = 0; i < t->size; i++) {
        if (i > 0) printf(" ");
        if (t->slot[i] == EMPTY) printf("-");
        else if (t->slot[i] == TOMB) printf("X");
        else printf("%d", t->slot[i]);
    }
    printf("\n");
}

static int is_prime(int n) {
    if (n < 2) return 0;
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) return 0;
    }
    return 1;
}

/* Moves every live key into a table at least twice as big, re-hashing each one. */
static int table_rehash(struct Table *t) {
    int new_size = t->size * 2;
    while (!is_prime(new_size)) new_size++;
    struct Table next;
    if (!table_init(&next, new_size)) return 0;
    for (int i = 0; i < t->size; i++) {
        if (t->slot[i] >= 0) table_insert(&next, t->slot[i]); /* cannot fail: next is under half full */
    }
    printf("rehash: %d keys, %d slots -> %d slots\n", t->count, t->size, new_size);
    free(t->slot);
    *t = next;
    return 1;
}

/* Keeps the load factor at or below 0.5 after the insert. Returns 0 if memory ran out. */
static int insert_growing(struct Table *t, int key) {
    if (2 * (t->count + 1) > t->size && !table_rehash(t)) return 0;
    int r = table_insert(t, key);
    if (r < 0) return 0;
    printf("insert %d -> slot %d, load factor %d/%d\n", key, table_find(t, key), t->count, t->size);
    return 1;
}

int main(void) {
    struct Table t;
    if (!table_init(&t, 5)) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    const int keys[] = {3, 8, 13, 18, 23, 28};
    int ok = 1;
    for (int i = 0; i < 6 && ok; i++) ok = insert_growing(&t, keys[i]);
    if (ok) {
        printf("Result: ");
        print_table(&t);
        /* Every key must still be found after two rehashes. */
        int missing = 0;
        for (int i = 0; i < 6; i++) {
            if (table_find(&t, keys[i]) < 0) missing++;
        }
        printf("Keys lost by rehashing: %d\n", missing);
    }
    free(t.slot);
    if (!ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
