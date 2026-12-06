#include <stdio.h>
#include <stdlib.h>

static int linear_search(const int *a, int n, int target, long *comparisons) {
    *comparisons = 0;
    for (int i = 0; i < n; i++) {
        (*comparisons)++;
        if (a[i] == target) return i;
    }
    return -1;
}

static int binary_search(const int *a, int n, int target, long *comparisons) {
    int low = 0;
    int high = n - 1;
    *comparisons = 0;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        (*comparisons)++;
        if (a[mid] == target) return mid;
        if (a[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}

/* Measures both searches on a sorted array holding 0, 2, 4, ... Searching for an
   odd number larger than everything is the worst case for both. Then every
   present value is searched once to get the exact average. */
static int measure(int n) {
    int *a = malloc((size_t)n * sizeof *a);
    if (a == NULL) return 0;
    for (int i = 0; i < n; i++) a[i] = 2 * i;

    long worst_linear;
    long worst_binary;
    linear_search(a, n, 2 * n + 1, &worst_linear);
    binary_search(a, n, 2 * n + 1, &worst_binary);

    long total_linear = 0;
    long total_binary = 0;
    for (int i = 0; i < n; i++) {
        long c;
        linear_search(a, n, a[i], &c);
        total_linear += c;
        binary_search(a, n, a[i], &c);
        total_binary += c;
    }
    printf("n = %d\n", n);
    printf("  worst case:   linear %ld, binary %ld\n", worst_linear, worst_binary);
    printf("  average hit:  linear %.1f, binary %.2f\n", (double)total_linear / n, (double)total_binary / n);
    free(a);
    return 1;
}

int main(void) {
    int data[] = {2, 5, 8, 12, 16, 23, 38, 56, 72, 91};
    long comparisons;
    int index = linear_search(data, 10, 23, &comparisons);
    printf("Linear search for 23\n");
    printf("Result: %d\n", index);
    printf("Comparisons: %ld\n", comparisons);
    index = binary_search(data, 10, 23, &comparisons);
    printf("Binary search for 23\n");
    printf("Result: %d\n", index);
    printf("Comparisons: %ld\n", comparisons);

    int sizes[] = {8, 1024, 100000};
    for (int i = 0; i < 3; i++) {
        if (!measure(sizes[i])) {
            fprintf(stderr, "out of memory\n");
            return EXIT_FAILURE;
        }
    }
    return EXIT_SUCCESS;
}
