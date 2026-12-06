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

#define MAX_RANGE 1000000

/* Outcomes: 1 sorted, 0 out of memory, -1 rejected because max - min + 1 is larger
   than we are willing to allocate. Negatives are fine: slot k stands for min + k. */
static int counting_sort(struct Item *a, int n, struct Stats *s) {
    if (n == 0) return 1;
    int min = a[0].key;
    int max = a[0].key;
    for (int i = 1; i < n; i++) {
        s->comparisons += 2;  /* only the range scan compares values */
        if (a[i].key < min) min = a[i].key;
        if (a[i].key > max) max = a[i].key;
    }
    long long range = (long long)max - min + 1;  /* long long: INT_MAX - INT_MIN overflows int */
    if (range > MAX_RANGE) return -1;

    int *count = calloc((size_t)range, sizeof *count);
    struct Item *out = malloc((size_t)n * sizeof *out);
    if (count == NULL || out == NULL) {
        free(count);
        free(out);
        return 0;
    }
    for (int i = 0; i < n; i++) count[(long long)a[i].key - min]++;
    for (long long k = 1; k < range; k++) count[k] += count[k - 1];  /* count[k] = values <= min + k */
    for (int i = n - 1; i >= 0; i--) {  /* right to left keeps equal keys in order */
        long long slot = (long long)a[i].key - min;
        count[slot]--;
        out[count[slot]] = a[i];
        s->moves++;
    }
    for (int i = 0; i < n; i++) a[i] = out[i];
    free(count);
    free(out);
    return 1;
}

/* Returns 0 only on allocation failure. */
static int run(const char *label, const int *keys, int n) {
    struct Item a[16];
    struct Stats s = {0, 0, 0};
    make_items(a, keys, n);
    int status = counting_sort(a, n, &s);
    if (status == 0) return 0;
    printf("%s\n", label);
    if (status < 0) {
        printf("Rejected: value range too large\n");
        return 1;
    }
    printf("Result: ");
    print_keys(a, n);
    printf("Counts: comparisons=%ld moves=%ld\n", s.comparisons, s.moves);
    return 1;
}

int main(void) {
    int data[] = {4, 2, 2, 8, 3, 3, 1};
    int sorted[] = {1, 2, 3, 4, 5, 6};
    int reversed[] = {6, 5, 4, 3, 2, 1};
    int equal[] = {7, 7, 7, 7};
    int mixed[] = {3, -2, 3, 0, -2};
    int one[] = {9};
    int huge[] = {0, 2000000000};

    int ok = run("Example", data, 7)
          && run("Already sorted", sorted, 6)
          && run("Reverse sorted", reversed, 6)
          && run("All equal: one slot", equal, 4)
          && run("Negatives and duplicates: slots start at the minimum", mixed, 5)
          && run("Single element", one, 1)
          && run("Empty", NULL, 0)
          && run("A huge spread would need a 2 billion slot array", huge, 2);

    /* Stability: right-to-left placement keeps equal keys in order. */
    int keys[] = {2, 1, 2, 1};
    struct Item tagged[4];
    struct Stats s = {0, 0, 0};
    make_items(tagged, keys, 4);
    ok = ok && counting_sort(tagged, 4, &s) == 1;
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
