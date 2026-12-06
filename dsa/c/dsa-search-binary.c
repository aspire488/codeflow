#include <stdio.h>

/* Precondition for binary search: the array is sorted ascending. */
static int is_sorted(const int *a, int n) {
    for (int i = 1; i < n; i++) {
        if (a[i - 1] > a[i]) return 0;
    }
    return 1;
}

/* Iterative binary search. The range [low, high] always holds every place the
   target could still be. Each loop halves it. One comparison of a[mid] with the
   target (equal, smaller or larger) counts as one comparison. */
static int binary_search(const int *a, int n, int target, int *comparisons) {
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

/* Refuses unsorted input instead of quietly returning a wrong answer. */
static int checked_search(const int *a, int n, int target, int *comparisons) {
    *comparisons = 0;
    if (!is_sorted(a, n)) return -2;
    return binary_search(a, n, target, comparisons);
}

static void report(const int *a, int n, int target) {
    int comparisons;
    int index = checked_search(a, n, target, &comparisons);
    printf("Looking for %d in %d elements\n", target, n);
    if (index == -2) {
        printf("Result: not sorted\n");
    } else {
        printf("Result: %d\n", index);
    }
    printf("Comparisons: %d\n", comparisons);
}

int main(void) {
    int data[] = {2, 5, 8, 12, 16, 23, 38, 56, 72, 91};
    int n = (int)(sizeof data / sizeof data[0]);

    report(data, n, 23);  /* found in the middle region */
    report(data, n, 7);   /* missing: the range shrinks to nothing */
    report(data, n, 2);   /* first element */
    report(data, n, 91);  /* last element */

    int one[] = {6};
    report(one, 1, 6);
    int empty[1] = {0};
    report(empty, 0, 6);

    /* Unsorted input breaks the precondition. */
    int messy[] = {9, 2, 7, 4, 5};
    int comparisons;
    int blind = binary_search(messy, 5, 4, &comparisons);
    printf("Unchecked binary search for 4 in 9 2 7 4 5: %d (4 is really at index 3)\n", blind);
    report(messy, 5, 4);

    /* Why the midpoint is written low + (high - low) / 2. */
    int low = 2000000000;
    int high = 2100000000;
    long long naive_sum = (long long)low + high;
    printf("low + high = %lld, but INT_MAX is 2147483647, so (low + high) / 2 would overflow\n", naive_sum);
    printf("low + (high - low) / 2 = %d, which always fits\n", low + (high - low) / 2);
    return 0;
}
