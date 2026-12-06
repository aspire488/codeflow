#include <stdio.h>
#include <stdlib.h>

static void print_result(const int *a, size_t n) {
    printf("Result: ");
    if (n == 0) printf("(empty)");
    for (size_t i = 0; i < n; i++) printf("%d%s", a[i], i + 1 < n ? " " : "");
    printf("\n");
}

/* Swaps inward from both ends of a[lo..hi]. Returns the number of swaps. */
static size_t reverse_range(int *a, size_t lo, size_t hi) {
    size_t swaps = 0;
    if (hi <= lo) return 0;
    for (size_t i = lo, j = hi; i < j; i++, j--) {
        int tmp = a[i];
        a[i] = a[j];
        a[j] = tmp;
        swaps++;
    }
    return swaps;
}

/* Left rotation by k using three reversals: O(n) time, O(1) extra space. */
static size_t rotate_left(int *a, size_t n, size_t k) {
    if (n == 0) return 0;     /* k % 0 would divide by zero */
    k %= n;
    if (k == 0) return 0;
    size_t swaps = reverse_range(a, 0, k - 1);
    swaps += reverse_range(a, k, n - 1);
    swaps += reverse_range(a, 0, n - 1);
    return swaps;
}

/* Merges two sorted arrays into a new heap array. The caller frees it.
   Returns NULL if memory ran out. On ties A goes first, which keeps the merge stable. */
static int *merge_sorted(const int *a, size_t na, const int *b, size_t nb, size_t *comparisons) {
    size_t total = na + nb;
    int *out = malloc((total ? total : 1) * sizeof *out);
    if (out == NULL) return NULL;
    size_t i = 0, j = 0, k = 0;
    *comparisons = 0;
    while (i < na && j < nb) {
        (*comparisons)++;
        if (a[i] <= b[j]) out[k++] = a[i++];
        else out[k++] = b[j++];
    }
    while (i < na) out[k++] = a[i++];
    while (j < nb) out[k++] = b[j++];
    return out;
}

int main(void) {
    const int a[] = {1, 4, 9};
    const int b[] = {2, 4, 7, 10};
    size_t comparisons;

    printf("Merge 1 4 9 with 2 4 7 10\n");
    int *merged = merge_sorted(a, 3, b, 4, &comparisons);
    if (merged == NULL) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    print_result(merged, 7);
    printf("  comparisons: %zu (at most n - 1 = 6)\n", comparisons);
    free(merged);

    printf("Merge with an empty array\n");
    merged = merge_sorted(a, 3, b, 0, &comparisons);
    if (merged == NULL) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    print_result(merged, 3);
    printf("  comparisons: %zu\n", comparisons);
    free(merged);

    int r[] = {1, 2, 3, 4, 5};
    printf("Reverse 1 2 3 4 5\n");
    size_t swaps = reverse_range(r, 0, 4);
    print_result(r, 5);
    printf("  swaps: %zu (floor of 5 / 2)\n", swaps);

    int one[] = {42};
    printf("Reverse a single element\n");
    swaps = reverse_range(one, 0, 0);
    print_result(one, 1);
    printf("  swaps: %zu\n", swaps);

    int rot[] = {1, 2, 3, 4, 5};
    printf("Rotate 1 2 3 4 5 left by 2\n");
    swaps = rotate_left(rot, 5, 2);
    print_result(rot, 5);
    printf("  swaps: %zu\n", swaps);

    int rot0[] = {1, 2, 3, 4, 5};
    printf("Rotate by 0\n");
    swaps = rotate_left(rot0, 5, 0);
    print_result(rot0, 5);
    printf("  swaps: %zu\n", swaps);

    int rot7[] = {1, 2, 3, 4, 5};
    printf("Rotate by 7 (more than n: same as 7 mod 5 = 2)\n");
    swaps = rotate_left(rot7, 5, 7);
    print_result(rot7, 5);
    printf("  swaps: %zu\n", swaps);

    printf("Rotate an empty array\n");
    swaps = rotate_left(rot7, 0, 3);
    print_result(rot7, 0);
    printf("  swaps: %zu\n", swaps);

    return EXIT_SUCCESS;
}
