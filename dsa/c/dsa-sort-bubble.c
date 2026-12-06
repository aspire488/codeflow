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

/* After pass p, the p + 1 largest values sit at the end, so each pass can stop
   one place earlier. A pass with no swap proves the array is sorted. */
static void bubble_sort(struct Item *a, int n, struct Stats *s) {
    for (int pass = 0; pass < n - 1; pass++) {
        int swapped = 0;
        for (int j = 0; j < n - 1 - pass; j++) {
            s->comparisons++;
            if (a[j].key > a[j + 1].key) {  /* strictly greater: equal keys never swap */
                swap_items(&a[j], &a[j + 1]);
                s->swaps++;
                swapped = 1;
            }
        }
        if (!swapped) break;  /* early exit */
    }
}

static void run(const char *label, const int *keys, int n) {
    struct Item a[16];
    struct Stats s = {0, 0, 0};
    make_items(a, keys, n);
    bubble_sort(a, n, &s);
    printf("%s\n", label);
    printf("Result: ");
    print_keys(a, n);
    printf("Counts: comparisons=%ld swaps=%ld\n", s.comparisons, s.swaps);
}

int main(void) {
    int data[] = {5, 1, 4, 2, 8, 3};
    int sorted[] = {1, 2, 3, 4, 5, 6};
    int reversed[] = {6, 5, 4, 3, 2, 1};
    int equal[] = {7, 7, 7, 7};
    int mixed[] = {3, -2, 3, 0, -2};
    int one[] = {9};

    run("Example", data, 6);
    run("Already sorted: the early exit stops after one pass", sorted, 6);
    run("Reverse sorted: the worst case", reversed, 6);
    run("All equal: no swaps", equal, 4);
    run("Negatives and duplicates", mixed, 5);
    run("Single element", one, 1);
    run("Empty", NULL, 0);

    /* Stability: the tags show equal keys keeping their order. */
    int keys[] = {2, 1, 2, 1};
    struct Item tagged[4];
    struct Stats s = {0, 0, 0};
    make_items(tagged, keys, 4);
    bubble_sort(tagged, 4, &s);
    printf("Stability, keys 2 1 2 1 sort to: ");
    print_tagged(tagged, 4);
    return 0;
}
