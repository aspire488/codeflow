#include <stdio.h>

/* Counts how many different slots a set of keys lands in. Fewer slots used means more collisions. */
static int distinct_slots(const int keys[], int n, int size) {
    int used[64] = {0};
    int distinct = 0;
    for (int i = 0; i < n; i++) {
        int slot = keys[i] % size;
        if (!used[slot]) {
            used[slot] = 1;
            distinct++;
        }
    }
    return distinct;
}

static void show(const int keys[], int n, int size) {
    printf("Size %d:", size);
    for (int i = 0; i < n; i++) printf(" %d->%d", keys[i], keys[i] % size);
    printf("\n  slots used: %d of %d keys\n", distinct_slots(keys, n, size), n);
}

int main(void) {
    /* Ten keys that are all multiples of 10. */
    const int multiples[] = {10, 20, 30, 40, 50, 60, 70, 80, 90, 100};
    show(multiples, 10, 10);
    show(multiples, 10, 11);

    /* The pigeonhole principle: more keys than slots forces a collision, whatever the hash. */
    const int crowded[] = {1, 2, 3, 4, 5, 6};
    printf("6 keys, 5 slots: at least %d must share\n", 6 - distinct_slots(crowded, 6, 5));
    printf("Result: %d %d\n", distinct_slots(multiples, 10, 10), distinct_slots(multiples, 10, 11));
    return 0;
}
