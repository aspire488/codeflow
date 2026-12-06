#include <stdio.h>

/* Brute force: try every pair. n * (n - 1) / 2 checks, so O(n^2). */
static int count_pairs(const int a[], int n, int target, int *checks) {
    int found = 0;
    *checks = 0;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            (*checks)++;
            if (a[i] + a[j] == target) {
                printf("  pair %d + %d (positions %d and %d)\n", a[i], a[j], i, j);
                found++;
            }
        }
    }
    return found;
}

/* Brute force over subsets: every number is in or out, so 2^n subsets. Bit k of mask means "include a[k]". */
static int count_subsets(const int a[], int n, int target) {
    int found = 0;
    for (unsigned mask = 0; mask < (1u << n); mask++) {
        int sum = 0;
        for (int k = 0; k < n; k++) {
            if (mask & (1u << k)) sum += a[k];
        }
        if (sum == target) found++;
    }
    return found;
}

int main(void) {
    const int a[] = {3, 34, 4, 12, 5, 2};
    int checks = 0;

    printf("Pairs that add up to 9:\n");
    int pairs = count_pairs(a, 6, 9, &checks);
    printf("Found %d pair(s) after %d checks\n", pairs, checks);

    printf("Subsets of 6 numbers that add up to 9: %d (out of %u subsets tried)\n", count_subsets(a, 6, 9), 1u << 6);

    /* Boundary cases: no answer, and an empty input. */
    int none = count_pairs(a, 6, 1000, &checks);
    printf("Target 1000: %d pairs after %d checks\n", none, checks);
    int empty = count_pairs(a, 0, 9, &checks);
    printf("Empty array: %d pairs after %d checks\n", empty, checks);

    /* The cost grows fast: pairs are n^2 / 2, subsets are 2^n. */
    for (int n = 10; n <= 30; n += 10) {
        printf("n = %d: about %d pair checks, %lu subsets\n", n, n * (n - 1) / 2, 1ul << n);
    }
    printf("Result: %d %d\n", pairs, count_subsets(a, 6, 9));
    return 0;
}
