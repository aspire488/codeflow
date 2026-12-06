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

/* Lomuto partition with the LAST element as the pivot. Afterwards a[lo..p-1] are
   smaller than the pivot, a[p+1..hi] are not, and the pivot sits at p for good. */
static int partition(struct Item *a, int lo, int hi, struct Stats *s) {
    int pivot = a[hi].key;
    int i = lo;
    for (int j = lo; j < hi; j++) {
        s->comparisons++;
        if (a[j].key < pivot) {
            if (i != j) {
                swap_items(&a[i], &a[j]);
                s->swaps++;
            }
            i++;
        }
    }
    if (i != hi) {
        swap_items(&a[i], &a[hi]);
        s->swaps++;
    }
    return i;
}

static void quick_sort(struct Item *a, int lo, int hi, struct Stats *s) {
    if (lo >= hi) return;
    int p = partition(a, lo, hi, s);
    quick_sort(a, lo, p - 1, s);
    quick_sort(a, p + 1, hi, s);
}

static void run(const char *label, const int *keys, int n) {
    struct Item a[16];
    struct Stats s = {0, 0, 0};
    make_items(a, keys, n);
    quick_sort(a, 0, n - 1, &s);
    printf("%s\n", label);
    printf("Result: ");
    print_keys(a, n);
    printf("Counts: comparisons=%ld swaps=%ld\n", s.comparisons, s.swaps);
}

int main(void) {
    int data[] = {10, 80, 30, 90, 40, 50, 70};
    int sorted[] = {1, 2, 3, 4, 5, 6, 7, 8};
    int reversed[] = {8, 7, 6, 5, 4, 3, 2, 1};
    int equal[] = {7, 7, 7, 7};
    int mixed[] = {3, -2, 3, 0, -2};
    int one[] = {9};

    run("Example", data, 7);
    run("Already sorted: a last-element pivot is the worst case", sorted, 8);
    run("Reverse sorted: also the worst case", reversed, 8);
    run("All equal: strict < sends everything right, also quadratic", equal, 4);
    run("Negatives and duplicates", mixed, 5);
    run("Single element", one, 1);
    run("Empty", NULL, 0);

    /* Stability: each pivot swap moves the last item to the front, past its equals. */
    int keys[] = {5, 5, 5};
    struct Item tagged[3];
    struct Stats s = {0, 0, 0};
    make_items(tagged, keys, 3);
    quick_sort(tagged, 0, 2, &s);
    printf("Stability, keys 5 5 5 sort to: ");
    print_tagged(tagged, 3);
    return 0;
}
