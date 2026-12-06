#include <stdio.h>

/* Checks elements one by one. Returns the index of the first match, or -1.
   *comparisons counts how many elements were examined. */
static int linear_search(const int *a, int n, int target, int *comparisons) {
    *comparisons = 0;
    for (int i = 0; i < n; i++) {
        (*comparisons)++;
        if (a[i] == target) return i;
    }
    return -1;
}

/* Only valid when a is sorted ascending: once a[i] is larger than the target,
   nothing further right can match, so the scan can stop early. */
static int linear_search_sorted(const int *a, int n, int target, int *comparisons) {
    *comparisons = 0;
    for (int i = 0; i < n; i++) {
        (*comparisons)++;
        if (a[i] == target) return i;
        if (a[i] > target) return -1;
    }
    return -1;
}

static void report(const int *a, int n, int target) {
    int comparisons;
    int index = linear_search(a, n, target, &comparisons);
    printf("Looking for %d in %d elements\n", target, n);
    printf("Result: %d\n", index);
    printf("Comparisons: %d\n", comparisons);
}

int main(void) {
    int data[] = {7, 3, 9, 3, 5, 8};
    int n = (int)(sizeof data / sizeof data[0]);

    report(data, n, 5);   /* found after scanning five elements */
    report(data, n, 42);  /* missing: every element is examined */
    report(data, n, 3);   /* duplicates: the first match wins */
    report(data, n, 7);   /* best case: the very first element */

    int empty[1] = {0};
    report(empty, 0, 1);  /* no elements, nothing to compare */

    int one[] = {4};
    report(one, 1, 4);

    int sorted[] = {2, 5, 8, 12, 16, 23};
    int comparisons;
    int index = linear_search_sorted(sorted, 6, 9, &comparisons);
    printf("Sorted early exit, looking for 9: index %d after %d comparisons\n", index, comparisons);
    return 0;
}
