#include <stdio.h>
#include <stdlib.h>

/* A static structure: its size is fixed when the program is compiled. */
static int fixed_scores[5] = {70, 85, 90, 60, 75};

/* A dynamic structure: a growable list of ints. Its size is chosen and changed at run time. */
struct IntList {
    int *items;
    size_t count;
    size_t capacity;
};

/* Appends a value, doubling the capacity when full. Returns 0 if memory ran out. */
static int list_append(struct IntList *list, int value) {
    if (list->count == list->capacity) {
        size_t bigger = list->capacity ? list->capacity * 2 : 2;
        int *grown = realloc(list->items, bigger * sizeof *grown);
        if (grown == NULL) return 0;   /* the old block is still valid and still ours */
        list->items = grown;
        list->capacity = bigger;
    }
    list->items[list->count++] = value;
    return 1;
}

int main(void) {
    /* Linear: each element has one predecessor and one successor, in a single line. */
    printf("Static array: %zu elements, fixed at compile time\n", sizeof fixed_scores / sizeof fixed_scores[0]);
    printf("Access by position: fixed_scores[3] = %d\n", fixed_scores[3]);

    struct IntList list = {NULL, 0, 0};
    printf("Dynamic list: count and capacity as it grows\n");
    for (int v = 1; v <= 5; v++) {
        if (!list_append(&list, v * 11)) {
            fprintf(stderr, "out of memory\n");
            free(list.items);
            return EXIT_FAILURE;
        }
        printf("  after appending %d: count %zu, capacity %zu\n", v * 11, list.count, list.capacity);
    }

    /* Non-linear: one element can lead to several. A tiny tree stored as parent indexes. */
    const int parent[6] = {-1, 0, 0, 1, 1, 2};
    printf("Non-linear: a tree where node i has parent parent[i]\n");
    for (int i = 0; i < 6; i++) {
        if (parent[i] < 0) printf("  node %d is the root\n", i);
        else printf("  node %d hangs under node %d\n", i, parent[i]);
    }
    int children_of_zero = 0;
    for (int i = 0; i < 6; i++)
        if (parent[i] == 0) children_of_zero++;
    printf("Node 0 has %d successors, which no single line can express\n", children_of_zero);

    printf("Result: static=%zu dynamic=%zu\n", sizeof fixed_scores / sizeof fixed_scores[0], list.count);
    free(list.items);
    return EXIT_SUCCESS;
}
