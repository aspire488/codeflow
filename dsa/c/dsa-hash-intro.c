#include <stdio.h>

#define SIZE 10
#define EMPTY (-1)

/* The hash function: turns any key into a slot number from 0 to SIZE - 1.
   The same key always gives the same slot, which is what makes lookup fast. */
static int hash(int key) {
    return key % SIZE;
}

/* The simplest possible hash table: one key per slot, no collision handling yet.
   Returns 1 if stored, 0 if the slot was taken by a different key. */
static int put(int table[], int key) {
    int slot = hash(key);
    if (table[slot] != EMPTY && table[slot] != key) return 0;
    table[slot] = key;
    return 1;
}

static int contains(const int table[], int key) {
    return table[hash(key)] == key;
}

int main(void) {
    int table[SIZE];
    for (int i = 0; i < SIZE; i++) table[i] = EMPTY;

    const int keys[] = {42, 17, 93, 12, 17};
    for (int i = 0; i < 5; i++) {
        int slot = hash(keys[i]);
        if (put(table, keys[i])) printf("put %d -> slot %d\n", keys[i], slot);
        else printf("put %d -> slot %d is taken by %d: a collision\n", keys[i], slot, table[slot]);
    }

    printf("contains 93: %s\n", contains(table, 93) ? "yes" : "no");
    printf("contains 12: %s\n", contains(table, 12) ? "yes" : "no");
    printf("contains 55: %s\n", contains(table, 55) ? "yes" : "no");

    printf("Result: ");
    for (int i = 0; i < SIZE; i++) {
        if (table[i] == EMPTY) printf("-%s", i < SIZE - 1 ? " " : "");
        else printf("%d%s", table[i], i < SIZE - 1 ? " " : "");
    }
    printf("\n");
    return 0;
}
