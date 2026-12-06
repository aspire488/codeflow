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

/* Insertion sort of one bucket, a[0..len-1]. */
static void sort_bucket(struct Item *a, int len, struct Stats *s) {
    for (int i = 1; i < len; i++) {
        struct Item key = a[i];
        int j = i - 1;
        while (j >= 0) {
            s->comparisons++;
            if (!(a[j].key > key.key)) break;
            a[j + 1] = a[j];
            s->moves++;
            j--;
        }
        a[j + 1] = key;
    }
}

/* n buckets over the range [min, max]. Value v goes to bucket (v - min) * n / range,
   which is always below n. Buckets are stored back to back in tmp: start[b] is
   where bucket b begins. Returns 0 if memory ran out. */
static int bucket_sort(struct Item *a, int n, struct Stats *s) {
    if (n == 0) return 1;
    int min = a[0].key;
    int max = a[0].key;
    for (int i = 1; i < n; i++) {
        s->comparisons += 2;
        if (a[i].key < min) min = a[i].key;
        if (a[i].key > max) max = a[i].key;
    }
    long long range = (long long)max - min + 1;
    int *start = calloc((size_t)n + 1, sizeof *start);
    int *next = malloc((size_t)n * sizeof *next);
    struct Item *tmp = malloc((size_t)n * sizeof *tmp);
    if (start == NULL || next == NULL || tmp == NULL) {
        free(start);
        free(next);
        free(tmp);
        return 0;
    }
    for (int i = 0; i < n; i++) start[((long long)a[i].key - min) * n / range + 1]++;
    for (int b = 0; b < n; b++) start[b + 1] += start[b];
    for (int b = 0; b < n; b++) next[b] = start[b];
    for (int i = 0; i < n; i++) {  /* left to right keeps equal keys in order */
        int b = (int)(((long long)a[i].key - min) * n / range);
        tmp[next[b]++] = a[i];
        s->moves++;
    }
    for (int b = 0; b < n; b++) sort_bucket(tmp + start[b], start[b + 1] - start[b], s);
    for (int i = 0; i < n; i++) a[i] = tmp[i];
    free(start);
    free(next);
    free(tmp);
    return 1;
}

static int run(const char *label, const int *keys, int n) {
    struct Item a[16];
    struct Stats s = {0, 0, 0};
    make_items(a, keys, n);
    if (!bucket_sort(a, n, &s)) return 0;
    printf("%s\n", label);
    printf("Result: ");
    print_keys(a, n);
    printf("Counts: comparisons=%ld moves=%ld\n", s.comparisons, s.moves);
    return 1;
}

int main(void) {
    int data[] = {29, 25, 3, 49, 9, 37, 21, 43};
    int sorted[] = {1, 2, 3, 4, 5, 6};
    int reversed[] = {6, 5, 4, 3, 2, 1};
    int equal[] = {7, 7, 7, 7};
    int mixed[] = {3, -2, 3, 0, -2};
    int one[] = {9};
    int clumped[] = {1, 2, 3, 4, 5, 6, 7, 1000};

    int ok = run("Example", data, 8)
          && run("Already sorted", sorted, 6)
          && run("Reverse sorted", reversed, 6)
          && run("All equal: they all land in one bucket", equal, 4)
          && run("Negatives and duplicates", mixed, 5)
          && run("Single element", one, 1)
          && run("Empty", NULL, 0)
          && run("Clumped data: seven values share one bucket", clumped, 8);

    /* Stability: buckets are filled in order and sorted by a stable sort. */
    int keys[] = {2, 1, 2, 1};
    struct Item tagged[4];
    struct Stats s = {0, 0, 0};
    make_items(tagged, keys, 4);
    ok = ok && bucket_sort(tagged, 4, &s);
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
