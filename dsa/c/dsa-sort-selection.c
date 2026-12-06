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

/* Each round finds the smallest value in a[i..n-1] and swaps it into a[i].
   The number of comparisons never depends on the data, and swaps are at most n - 1. */
static void selection_sort(struct Item *a, int n, struct Stats *s) {
    for (int i = 0; i < n - 1; i++) {
        int min = i;
        for (int j = i + 1; j < n; j++) {
            s->comparisons++;
            if (a[j].key < a[min].key) min = j;
        }
        if (min != i) {
            swap_items(&a[i], &a[min]);  /* a long-distance swap: this is what breaks stability */
            s->swaps++;
        }
    }
}

static void run(const char *label, const int *keys, int n) {
    struct Item a[16];
    struct Stats s = {0, 0, 0};
    make_items(a, keys, n);
    selection_sort(a, n, &s);
    printf("%s\n", label);
    printf("Result: ");
    print_keys(a, n);
    printf("Counts: comparisons=%ld swaps=%ld\n", s.comparisons, s.swaps);
}

int main(void) {
    int data[] = {29, 10, 14, 37, 13, 5};
    int sorted[] = {1, 2, 3, 4, 5, 6};
    int reversed[] = {6, 5, 4, 3, 2, 1};
    int equal[] = {7, 7, 7, 7};
    int mixed[] = {3, -2, 3, 0, -2};
    int one[] = {9};

    run("Example", data, 6);
    run("Already sorted: still every comparison, but no swaps", sorted, 6);
    run("Reverse sorted", reversed, 6);
    run("All equal", equal, 4);
    run("Negatives and duplicates", mixed, 5);
    run("Single element", one, 1);
    run("Empty", NULL, 0);

    /* Stability: the first 1 jumps over the second one. */
    int keys[] = {1, 1, 0};
    struct Item tagged[3];
    struct Stats s = {0, 0, 0};
    make_items(tagged, keys, 3);
    selection_sort(tagged, 3, &s);
    printf("Stability, keys 1 1 0 sort to: ");
    print_tagged(tagged, 3);
    return 0;
}
