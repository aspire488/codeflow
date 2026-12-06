#include <stdio.h>
#include <stdlib.h>

static int heap[16];
static int size = 0;

static void swap(int i, int j) {
    int t = heap[i];
    heap[i] = heap[j];
    heap[j] = t;
}

static void push(int value) {
    int i = size++;
    heap[i] = value;
    while (i > 0 && heap[i] < heap[(i - 1) / 2]) {
        swap(i, (i - 1) / 2);
        i = (i - 1) / 2;
    }
}

static void pop(void) {
    heap[0] = heap[--size];
    int i = 0;
    for (;;) {
        int best = i;
        if (2 * i + 1 < size && heap[2 * i + 1] < heap[best]) best = 2 * i + 1;
        if (2 * i + 2 < size && heap[2 * i + 2] < heap[best]) best = 2 * i + 2;
        if (best == i) return;
        swap(i, best);
        i = best;
    }
}

static void show(void) {
    for (int i = 0; i < size; i++) printf("%d ", heap[i]);
    printf("\n");
}

int main(void) {
    const int values[] = {7, 3, 9, 1, 5, 2};
    for (int i = 0; i < 6; i++) push(values[i]);
    show();
    pop();
    show();
    pop();
    show();
    return EXIT_SUCCESS;
}
