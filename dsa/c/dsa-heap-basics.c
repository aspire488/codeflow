#include <stdio.h>
#include <stdlib.h>

/* A binary heap stored in an array: the parent of index i is (i - 1) / 2 and its
   children are 2i + 1 and 2i + 2. A min heap keeps every parent <= its children;
   a max heap keeps every parent >= its children. */
struct Heap {
    int *data;
    int size;
    int capacity;
    int is_min;
};

static int heap_init(struct Heap *h, int capacity, int is_min) {
    h->data = malloc((size_t)capacity * sizeof *h->data);
    h->size = 0;
    h->capacity = capacity;
    h->is_min = is_min;
    return h->data != NULL;
}

/* Does a belong above b? */
static int above(const struct Heap *h, int a, int b) {
    return h->is_min ? a < b : a > b;
}

static void swap(int *a, int *b) {
    int t = *a;
    *a = *b;
    *b = t;
}

/* Put the value in the next free slot, then swap it upward while it beats its parent.
   Returns 0 if the heap is full. */
static int heap_insert(struct Heap *h, int value) {
    if (h->size == h->capacity) return 0;
    int i = h->size++;
    h->data[i] = value;
    while (i > 0 && above(h, h->data[i], h->data[(i - 1) / 2])) {
        swap(&h->data[i], &h->data[(i - 1) / 2]);
        i = (i - 1) / 2;
    }
    return 1;
}

/* Removes the root: move the last element there, shrink, then swap it downward with
   the better child until the property holds. Returns 0 if the heap is empty. */
static int heap_delete_root(struct Heap *h, int *removed) {
    if (h->size == 0) return 0;
    *removed = h->data[0];
    h->data[0] = h->data[--h->size];
    int i = 0;
    for (;;) {
        int best = i;
        int left = 2 * i + 1;
        int right = 2 * i + 2;
        if (left < h->size && above(h, h->data[left], h->data[best])) best = left;
        if (right < h->size && above(h, h->data[right], h->data[best])) best = right;
        if (best == i) break;
        swap(&h->data[i], &h->data[best]);
        i = best;
    }
    return 1;
}

static void print_heap(const struct Heap *h) {
    for (int i = 0; i < h->size; i++) printf("%d%s", h->data[i], i + 1 < h->size ? " " : "");
    printf("\n");
}

static int demo(int is_min, int insert_value) {
    static const int values[] = {5, 3, 8, 4, 9, 7};
    struct Heap h;
    if (!heap_init(&h, 16, is_min)) return 0;
    for (int i = 0; i < 6; i++) heap_insert(&h, values[i]);
    printf("%s heap built by inserting 5 3 8 4 9 7: ", is_min ? "Min" : "Max");
    print_heap(&h);

    heap_insert(&h, insert_value);
    printf("Insert %d\nResult: ", insert_value);
    print_heap(&h);

    int removed = 0;
    heap_delete_root(&h, &removed);
    printf("Delete root (removed %d)\n", removed);
    printf("Result: ");
    print_heap(&h);
    free(h.data);
    return 1;
}

int main(void) {
    int ok = demo(1, 2);

    ok = demo(0, 10) && ok;

    /* Boundary cases: underflow on an empty heap, overflow on a full one, a single element. */
    struct Heap small;
    int made = heap_init(&small, 2, 1);
    if (made) {
        int removed = 0;
        printf("Delete from empty heap: %d\n", heap_delete_root(&small, &removed));
        heap_insert(&small, 4);
        heap_insert(&small, 1);
        printf("Insert into full heap: %d\n", heap_insert(&small, 0));
        heap_delete_root(&small, &removed);
        heap_delete_root(&small, &removed);
        printf("Last removed: %d, size now %d\n", removed, small.size);
        free(small.data);
    }

    if (!ok || !made) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
