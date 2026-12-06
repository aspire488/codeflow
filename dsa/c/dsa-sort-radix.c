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

/* One stable counting sort of the items by the decimal digit at `place`. */
static void sort_by_digit(struct Item *a, struct Item *out, int n, long long offset, long long place, struct Stats *s) {
    int count[10] = {0};
    for (int i = 0; i < n; i++) count[((a[i].key + offset) / place) % 10]++;
    for (int d = 1; d < 10; d++) count[d] += count[d - 1];
    for (int i = n - 1; i >= 0; i--) {  /* right to left keeps this pass stable */
        int d = (int)(((a[i].key + offset) / place) % 10);
        out[--count[d]] = a[i];
        s->moves++;
    }
    for (int i = 0; i < n; i++) a[i] = out[i];
}

/* LSD radix sort, base 10. Negative numbers are handled by adding -min to every
   key so all keys are >= 0; the stored values are never changed. Returns 0 if
   memory ran out. */
static int radix_sort(struct Item *a, int n, struct Stats *s) {
    if (n == 0) return 1;
    int min = a[0].key;
    int max = a[0].key;
    for (int i = 1; i < n; i++) {
        s->comparisons += 2;
        if (a[i].key < min) min = a[i].key;
        if (a[i].key > max) max = a[i].key;
    }
    long long offset = min < 0 ? -(long long)min : 0;
    long long max_key = (long long)max + offset;
    struct Item *out = malloc((size_t)n * sizeof *out);
    if (out == NULL) return 0;
    for (long long place = 1; max_key / place > 0; place *= 10) sort_by_digit(a, out, n, offset, place, s);
    free(out);
    return 1;
}

static int run(const char *label, const int *keys, int n) {
    struct Item a[16];
    struct Stats s = {0, 0, 0};
    make_items(a, keys, n);
    if (!radix_sort(a, n, &s)) return 0;
    printf("%s\n", label);
    printf("Result: ");
    print_keys(a, n);
    printf("Counts: comparisons=%ld moves=%ld\n", s.comparisons, s.moves);
    return 1;
}

int main(void) {
    int data[] = {170, 45, 75, 90, 802, 24, 2, 66};
    int sorted[] = {1, 2, 3, 4, 5, 6};
    int reversed[] = {6, 5, 4, 3, 2, 1};
    int equal[] = {7, 7, 7, 7};
    int mixed[] = {3, -2, 3, 0, -2};
    int one[] = {9};
    int extremes[] = {2147483647, -2147483647 - 1, 0};

    int ok = run("Example", data, 8)
          && run("Already sorted", sorted, 6)
          && run("Reverse sorted", reversed, 6)
          && run("All equal: one pass", equal, 4)
          && run("Negatives and duplicates", mixed, 5)
          && run("Single element", one, 1)
          && run("Empty", NULL, 0)
          && run("INT_MAX and INT_MIN: ten passes", extremes, 3);

    /* Stability: each pass is stable, which is what makes the whole sort correct. */
    int keys[] = {21, 11, 22, 12};
    struct Item tagged[4];
    struct Stats s = {0, 0, 0};
    make_items(tagged, keys, 4);
    ok = ok && radix_sort(tagged, 4, &s);
    if (ok) {
        printf("Stability, keys 21 11 22 12 sort to: ");
        print_tagged(tagged, 4);
    }
    if (!ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
