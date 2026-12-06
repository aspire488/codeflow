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

/* Insertion sort on every chain of values gap apart, for gaps n/2, n/4, ..., 1.
   The last pass (gap 1) is plain insertion sort, but by then values are close to
   their places, so it shifts very little. */
static void shell_sort(struct Item *a, int n, struct Stats *s) {
    for (int gap = n / 2; gap >= 1; gap /= 2) {
        for (int i = gap; i < n; i++) {
            struct Item key = a[i];
            int j = i;
            while (j >= gap) {
                s->comparisons++;
                if (!(a[j - gap].key > key.key)) break;
                a[j] = a[j - gap];
                s->moves++;
                j -= gap;
            }
            a[j] = key;
        }
    }
}

static void run(const char *label, const int *keys, int n) {
    struct Item a[16];
    struct Stats s = {0, 0, 0};
    make_items(a, keys, n);
    shell_sort(a, n, &s);
    printf("%s\n", label);
    printf("Result: ");
    print_keys(a, n);
    printf("Counts: comparisons=%ld moves=%ld\n", s.comparisons, s.moves);
}

int main(void) {
    int data[] = {23, 12, 1, 8, 34, 54, 2, 3};
    int sorted[] = {1, 2, 3, 4, 5, 6, 7, 8};
    int reversed[] = {8, 7, 6, 5, 4, 3, 2, 1};
    int equal[] = {7, 7, 7, 7};
    int mixed[] = {3, -2, 3, 0, -2};
    int one[] = {9};

    run("Example", data, 8);
    run("Already sorted", sorted, 8);
    run("Reverse sorted", reversed, 8);
    run("All equal", equal, 4);
    run("Negatives and duplicates", mixed, 5);
    run("Single element", one, 1);
    run("Empty", NULL, 0);

    /* Stability: a gap-2 move jumps a 0 over other 0s. */
    int keys[] = {1, 0, 0, 0};
    struct Item tagged[4];
    struct Stats s = {0, 0, 0};
    make_items(tagged, keys, 4);
    shell_sort(tagged, 4, &s);
    printf("Stability, keys 1 0 0 0 sort to: ");
    print_tagged(tagged, 4);
    return 0;
}
