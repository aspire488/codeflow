#include <stdio.h>

#define SIZE 7

int main(void) {
    int table[SIZE];
    for (int i = 0; i < SIZE; i++) table[i] = -1;

    int keys[] = {10, 3, 17, 4, 24};
    for (int k = 0; k < 5; k++) {
        int slot = keys[k] % SIZE;
        while (table[slot] != -1) {
            slot = (slot + 1) % SIZE;
        }
        table[slot] = keys[k];
    }

    for (int i = 0; i < SIZE; i++) {
        if (table[i] == -1) printf("- ");
        else printf("%d ", table[i]);
    }
    printf("\n");
    return 0;
}
