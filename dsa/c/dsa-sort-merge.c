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

/* Merges the sorted halves a[lo..mid] and a[mid+1..hi] through tmp. On a tie the
   left value goes first (<=), which is what makes merge sort stable. */
static void merge(struct Item *a, struct Item *tmp, int lo, int mid, int hi, struct Stats *s) {
    int i = lo;
    int j = mid + 1;
    int k = lo;
    while (i <= mid && j <= hi) {
        s->comparisons++;
        if (a[i].key <= a[j].key) tmp[k++] = a[i++];
        else tmp[k++] = a[j++];
        s->moves++;
    }
    while (i <= mid) {
        tmp[k++] = a[i++];
        s->moves++;
    }
    while (j <= hi) {
        tmp[k++] = a[j++];
        s->moves++;
    }
    for (k = lo; k <= hi; k++) a[k] = tmp[k];
}

static void sort_range(struct Item *a, struct Item *tmp, int lo, int hi, struct Stats *s) {
    if (lo >= hi) return;  /* zero or one value is already sorted */
    int mid = lo + (hi - lo) / 2;
    sort_range(a, tmp, lo, mid, s);
    sort_range(a, tmp, mid + 1, hi, s);
    merge(a, tmp, lo, mid, hi, s);
}

/* Allocates the one auxiliary buffer. Returns 0 if memory ran out. */
static int merge_sort(struct Item *a, int n, struct Stats *s) {
    if (n < 2) return 1;
    struct Item *tmp = malloc((size_t)n * sizeof *tmp);
    if (tmp == NULL) return 0;
    sort_range(a, tmp, 0, n - 1, s);
    free(tmp);
    return 1;
}

static int run(const char *label, const int *keys, int n) {
    struct Item a[16];
    struct Stats s = {0, 0, 0};
    make_items(a, keys, n);
    if (!merge_sort(a, n, &s)) return 0;
    printf("%s\n", label);
    printf("Result: ");
    print_keys(a, n);
    printf("Counts: comparisons=%ld moves=%ld\n", s.comparisons, s.moves);
    return 1;
}

int main(void) {
    int data[] = {38, 27, 43, 3, 9, 82, 10};
    int sorted[] = {1, 2, 3, 4, 5, 6, 7, 8};
    int reversed[] = {8, 7, 6, 5, 4, 3, 2, 1};
    int equal[] = {7, 7, 7, 7};
    int mixed[] = {3, -2, 3, 0, -2};
    int one[] = {9};

    int ok = run("Example", data, 7)
          && run("Already sorted", sorted, 8)
          && run("Reverse sorted", reversed, 8)
          && run("All equal", equal, 4)
          && run("Negatives and duplicates", mixed, 5)
          && run("Single element", one, 1)
          && run("Empty", NULL, 0);

    /* Stability: the tags show equal keys keeping their order. */
    int keys[] = {2, 1, 2, 1};
    struct Item tagged[4];
    struct Stats s = {0, 0, 0};
    make_items(tagged, keys, 4);
    ok = ok && merge_sort(tagged, 4, &s);
    if (ok) {
        printf("Stability, keys 2 1 2 1 sort to: ");
        print_tagged(tagged, 4);
    }
    if (!ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
