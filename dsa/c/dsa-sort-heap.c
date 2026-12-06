#include <stdio.h>
#include <stdlib.h>

/* Each item has a key to sort by and a tag that remembers where it started.
   The tag never takes part in comparisons, so it reveals whether equal keys
   kept their original order. */
struct Item {
    int key;
    char tag;
};

struct Stats {
    long comparisons;
    long swaps;
    long moves;
};

static void make_items(struct Item *out, const int *keys, int n) {
    for (int i = 0; i < n; i++) {
        out[i].key = keys[i];
        out[i].tag = (char)('a' + i);
    }
}

static void print_keys(const struct Item *a, int n) {
    for (int i = 0; i < n; i++) printf("%d%s", a[i].key, i + 1 < n ? " " : "");
    printf("\n");
}

static void print_tagged(const struct Item *a, int n) {
    for (int i = 0; i < n; i++) printf("%d%c%s", a[i].key, a[i].tag, i + 1 < n ? " " : "");
    printf("\n");
}

static void swap_items(struct Item *x, struct Item *y) {
    struct Item t = *x;
    *x = *y;
    *y = t;
}

/* The array is a binary tree: the children of index i are 2i + 1 and 2i + 2.
   sift_down pushes a[root] down until neither child is bigger (a max-heap). */
static void sift_down(struct Item *a, int root, int end, struct Stats *s) {
    while (2 * root + 1 <= end) {
        int child = 2 * root + 1;
        if (child + 1 <= end) {
            s->comparisons++;
            if (a[child].key < a[child + 1].key) child++;  /* pick the larger child */
        }
        s->comparisons++;
        if (!(a[root].key < a[child].key)) return;
        swap_items(&a[root], &a[child]);
        s->swaps++;
        root = child;
    }
}

static void heap_sort(struct Item *a, int n, struct Stats *s) {
    for (int start = n / 2 - 1; start >= 0; start--) sift_down(a, start, n - 1, s);  /* build the heap */
    for (int end = n - 1; end >= 1; end--) {
        swap_items(&a[0], &a[end]);  /* the maximum goes to its final place */
        s->swaps++;
        sift_down(a, 0, end - 1, s);
    }
}

static void run(const char *label, const int *keys, int n) {
    struct Item a[16];
    struct Stats s = {0, 0, 0};
    make_items(a, keys, n);
    heap_sort(a, n, &s);
    printf("%s\n", label);
    printf("Result: ");
    print_keys(a, n);
    printf("Counts: comparisons=%ld swaps=%ld\n", s.comparisons, s.swaps);
}

int main(void) {
    int data[] = {12, 11, 13, 5, 6, 7};
    int sorted[] = {1, 2, 3, 4, 5, 6, 7, 8};
    int reversed[] = {8, 7, 6, 5, 4, 3, 2, 1};
    int equal[] = {7, 7, 7, 7};
    int mixed[] = {3, -2, 3, 0, -2};
    int one[] = {9};

    run("Example", data, 6);
    run("Already sorted: heap sort does not care", sorted, 8);
    run("Reverse sorted", reversed, 8);
    run("All equal", equal, 4);
    run("Negatives and duplicates", mixed, 5);
    run("Single element", one, 1);
    run("Empty", NULL, 0);

    /* Stability: three equal keys come out in a different order. */
    int keys[] = {5, 5, 5};
    struct Item tagged[3];
    struct Stats s = {0, 0, 0};
    make_items(tagged, keys, 3);
    heap_sort(tagged, 3, &s);
    printf("Stability, keys 5 5 5 sort to: ");
    print_tagged(tagged, 3);
    return 0;
}
