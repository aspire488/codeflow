#include <stdio.h>
#include <stddef.h>

/* Returns the index of the FIRST element equal to target, or -1.
   comparisons counts how many elements were looked at. */
static long linear_search(const int *a, size_t n, int target, size_t *comparisons) {
    *comparisons = 0;
    for (size_t i = 0; i < n; i++) {
        (*comparisons)++;
        if (a[i] == target) return (long)i;
    }
    return -1;
}

static void search_and_report(const int *a, size_t n, int target) {
    size_t comparisons;
    long index = linear_search(a, n, target, &comparisons);   /* own statement: argument order is unspecified */
    if (index >= 0) printf("Result: found at index %ld\n", index);
    else printf("Result: not found\n");
    printf("  comparisons: %zu\n", comparisons);
}

int main(void) {
    const int a[] = {7, 3, 9, 3, 5};
    const size_t n = sizeof a / sizeof a[0];

    printf("Search 3 in 7 3 9 3 5 (duplicate: the first one wins)\n");
    search_and_report(a, n, 3);

    printf("Search 7 (best case: first element)\n");
    search_and_report(a, n, 7);

    printf("Search 5 (worst case for a hit: last element)\n");
    search_and_report(a, n, 5);

    printf("Search 4 (missing: every element is compared)\n");
    search_and_report(a, n, 4);

    printf("Search an empty array\n");
    search_and_report(a, 0, 3);

    /* Average case, assuming the target is equally likely to be at any index
       of an array with distinct values: (1 + 2 + ... + n) / n comparisons. */
    const int distinct[] = {4, 8, 15, 16, 23};
    size_t total = 0, comparisons;
    for (size_t i = 0; i < 5; i++) {
        linear_search(distinct, 5, distinct[i], &comparisons);
        total += comparisons;
    }
    printf("Average comparisons over all 5 hits: %zu / 5 = %.1f\n", total, (double)total / 5.0);
    return 0;
}
