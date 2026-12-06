#include <stdio.h>

/* Searches a sorted array of distinct values that was rotated at an unknown spot,
   such as 15 18 2 3 6 12. At every step at least one half is still in order, so
   we find that half, test whether the target lies inside it, and discard the
   other half. */
static int rotated_search(const int *a, int n, int target, int *comparisons) {
    int low = 0;
    int high = n - 1;
    *comparisons = 0;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        (*comparisons)++;
        if (a[mid] == target) return mid;
        if (a[low] <= a[mid]) {
            /* a[low..mid] is sorted */
            if (a[low] <= target && target < a[mid]) high = mid - 1;
            else low = mid + 1;
        } else {
            /* a[mid..high] is sorted */
            if (a[mid] < target && target <= a[high]) low = mid + 1;
            else high = mid - 1;
        }
    }
    return -1;
}

/* Index of the smallest element, which is where the rotation happened. */
static int rotation_point(const int *a, int n) {
    int low = 0;
    int high = n - 1;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (a[mid] > a[high]) low = mid + 1;  /* the minimum is right of mid */
        else high = mid;                      /* mid could be the minimum */
    }
    return low;
}

static void report(const int *a, int n, int target) {
    int comparisons;
    int index = rotated_search(a, n, target, &comparisons);
    printf("Looking for %d in %d elements\n", target, n);
    printf("Result: %d\n", index);
    printf("Comparisons: %d\n", comparisons);
}

int main(void) {
    int data[] = {15, 18, 2, 3, 6, 12};
    int n = (int)(sizeof data / sizeof data[0]);

    report(data, n, 6);   /* target in the right-hand sorted part */
    report(data, n, 18);  /* target in the left-hand sorted part */
    report(data, n, 7);   /* missing */
    printf("Rotation point of 15 18 2 3 6 12: index %d\n", rotation_point(data, n));

    int plain[] = {1, 2, 3, 4, 5};  /* rotation by zero is just a sorted array */
    report(plain, 5, 4);
    printf("Rotation point of 1 2 3 4 5: index %d\n", rotation_point(plain, 5));

    int one[] = {9};
    report(one, 1, 9);
    int two[] = {5, 1};  /* the smallest legal rotation */
    report(two, 2, 1);

    /* Every rotation of a 6 element array, each searched for its last value. */
    int base[] = {1, 2, 3, 4, 5, 6};
    int all_found = 1;
    for (int shift = 0; shift < 6; shift++) {
        int rotated[6];
        for (int i = 0; i < 6; i++) rotated[i] = base[(i + shift) % 6];
        for (int value = 1; value <= 6; value++) {
            int comparisons;
            int index = rotated_search(rotated, 6, value, &comparisons);
            if (index < 0 || rotated[index] != value) all_found = 0;
        }
    }
    printf("All 36 rotation and target combinations found: %s\n", all_found ? "yes" : "no");
    return 0;
}
