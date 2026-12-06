#include <stdio.h>
#include <stdlib.h>

/* A tiny hash table of ints using linear probing. A key goes to slot key % size;
   if that slot is taken, the next slots are tried in order, wrapping around.
   -1 marks an empty slot, so keys must not be negative. */
struct Table {
    int *slots;
    int size;
};

static int hash_of(int key, int size) {
    return key % size;
}

static int table_init(struct Table *t, int size) {
    t->slots = malloc((size_t)size * sizeof *t->slots);
    if (t->slots == NULL) return 0;
    t->size = size;
    for (int i = 0; i < size; i++) t->slots[i] = -1;
    return 1;
}

/* Returns 1 if inserted, 0 if the key already exists or the table is full. */
static int table_insert(struct Table *t, int key) {
    int slot = hash_of(key, t->size);
    for (int tries = 0; tries < t->size; tries++) {
        if (t->slots[slot] == key) return 0;
        if (t->slots[slot] == -1) {
            t->slots[slot] = key;
            return 1;
        }
        slot = (slot + 1) % t->size;
    }
    return 0;
}

/* Returns the slot holding key, or -1. *probes counts slots examined. An empty
   slot proves the key is absent, because insertion would have used it. */
static int table_search(const struct Table *t, int key, int *probes) {
    int slot = hash_of(key, t->size);
    *probes = 0;
    for (int tries = 0; tries < t->size; tries++) {
        (*probes)++;
        if (t->slots[slot] == key) return slot;
        if (t->slots[slot] == -1) return -1;
        slot = (slot + 1) % t->size;
    }
    return -1;
}

static void print_table(const struct Table *t) {
    printf("Slots:");
    for (int i = 0; i < t->size; i++) {
        if (t->slots[i] == -1) printf(" _");
        else printf(" %d", t->slots[i]);
    }
    printf("\n");
}

static void report(const struct Table *t, int key) {
    int probes;
    int slot = table_search(t, key, &probes);
    printf("Looking for %d, which hashes to slot %d\n", key, hash_of(key, t->size));
    printf("Result: %d\n", slot);
    printf("Probes: %d\n", probes);
}

int main(void) {
    struct Table table;
    if (!table_init(&table, 11)) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    int keys[] = {22, 13, 35, 3, 44, 33};
    for (int i = 0; i < 6; i++) table_insert(&table, keys[i]);
    print_table(&table);

    report(&table, 3);   /* collided with 35, so it sits one slot after its home */
    report(&table, 14);  /* missing: probing stops at the first empty slot */
    report(&table, 22);  /* no collision: one probe */
    printf("Inserting 22 again accepted: %s\n", table_insert(&table, 22) ? "yes" : "no");

    free(table.slots);
    return EXIT_SUCCESS;
}
