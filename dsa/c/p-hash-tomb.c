#include <stdio.h>

#define SIZE 5
#define EMPTY (-1)
#define TOMB (-2)

int main(void) {
    int table[SIZE] = {EMPTY, EMPTY, EMPTY, EMPTY, EMPTY};

    /* 5, 10 and 15 all have home slot 0. */
    table[0] = 5;
    table[1] = 10;
    table[2] = 15;

    table[1] = TOMB; /* delete 10 */

    int slot = 15 % SIZE;
    int steps = 0;
    while (table[slot] != 15 && table[slot] != EMPTY) {
        slot = (slot + 1) % SIZE;
        steps++;
    }
    printf("found 15 in slot %d after %d steps\n", slot, steps);

    /* Insert 20 (home slot 0): reuse the first tombstone on the way. */
    slot = 20 % SIZE;
    while (table[slot] != EMPTY && table[slot] != TOMB) {
        slot = (slot + 1) % SIZE;
    }
    table[slot] = 20;

    for (int i = 0; i < SIZE; i++) printf("%d ", table[i]);
    printf("\n");
    return 0;
}
