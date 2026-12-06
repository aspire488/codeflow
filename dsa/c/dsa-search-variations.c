#include <stdio.h>

/* First index i with a[i] >= target, or n if there is none. This is also the
   position where target would be inserted to keep the array sorted. */
static int lower_bound(const int *a, int n, int target) {
    int low = 0;
    int high = n;  /* half open range [low, high) */
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (a[mid] < target) low = mid + 1;
        else high = mid;
    }
    return low;
}

/* First index i with a[i] > target, or n if there is none. */
static int upper_bound(const int *a, int n, int target) {
    int low = 0;
    int high = n;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (a[mid] <= target) low = mid + 1;
        else high = mid;
    }
    return low;
}

/* Leftmost match: on a hit, remember it and keep searching the left half. */
static int first_occurrence(const int *a, int n, int target, int *comparisons) {
    int low = 0;
    int high = n - 1;
    int found = -1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        (*comparisons)++;
        if (a[mid] == target) {
            found = mid;
            high = mid - 1;
        } else if (a[mid] < target) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return found;
}

/* Rightmost match: on a hit, remember it and keep searching the right half. */
static int last_occurrence(const int *a, int n, int target, int *comparisons) {
    int low = 0;
    int high = n - 1;
    int found = -1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        (*comparisons)++;
        if (a[mid] == target) {
            found = mid;
            low = mid + 1;
        } else if (a[mid] < target) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return found;
}

static void report(const int *a, int n, int target) {
    int comparisons = 0;
    int first = first_occurrence(a, n, target, &comparisons);
    int last = last_occurrence(a, n, target, &comparisons);
    printf("Looking for %d in %d elements\n", target, n);
    printf("Result: %d %d\n", first, last);
    printf("Comparisons: %d\n", comparisons);
    if (first >= 0) printf("Occurrences: %d\n", last - first + 1);
}

int main(void) {
    int data[] = {1, 2, 4, 4, 4, 4, 7, 9};
    int n = (int)(sizeof data / sizeof data[0]);

    report(data, n, 4);  /* a run of duplicates */
    report(data, n, 7);  /* a single match: first and last agree */
    report(data, n, 5);  /* missing */
    report(data, n, 1);  /* run touches the left end */

    int same[] = {3, 3, 3, 3};
    report(same, 4, 3);  /* every element matches */
    int empty[1] = {0};
    report(empty, 0, 3);

    /* Bounds also answer questions about values that are not present. */
    printf("lower_bound(5) = %d: 5 would be inserted at index %d\n", lower_bound(data, n, 5), lower_bound(data, n, 5));
    printf("lower_bound(4) = %d, upper_bound(4) = %d, so count of 4 = %d\n",
           lower_bound(data, n, 4), upper_bound(data, n, 4), upper_bound(data, n, 4) - lower_bound(data, n, 4));
    printf("lower_bound(100) = %d (past the end)\n", lower_bound(data, n, 100));
    return 0;
}
