#include <stdio.h>

/* Recursive binary search over a[low..high]. Each call handles one probe and then
   calls itself on one half. *depth records the deepest call, which is also the
   largest number of stack frames in use. */
static int search(const int *a, int low, int high, int target, int level, int *comparisons, int *depth) {
    if (level > *depth) *depth = level;
    if (low > high) return -1;  /* base case: empty range */
    int mid = low + (high - low) / 2;
    (*comparisons)++;
    if (a[mid] == target) return mid;
    if (a[mid] < target) return search(a, mid + 1, high, target, level + 1, comparisons, depth);
    return search(a, low, mid - 1, target, level + 1, comparisons, depth);
}

static void report(const int *a, int n, int target) {
    int comparisons = 0;
    int depth = 0;
    int index = search(a, 0, n - 1, target, 1, &comparisons, &depth);
    printf("Looking for %d in %d elements\n", target, n);
    printf("Result: %d\n", index);
    printf("Comparisons: %d\n", comparisons);
    printf("Deepest call: %d\n", depth);
}

int main(void) {
    int data[] = {2, 5, 8, 12, 16, 23, 38, 56, 72, 91};
    int n = (int)(sizeof data / sizeof data[0]);

    report(data, n, 23);
    report(data, n, 7);   /* missing: one extra call hits the base case */
    report(data, n, 16);  /* found on the first probe */

    int one[] = {6};
    report(one, 1, 5);
    int empty[1] = {0};
    report(empty, 0, 5);  /* the base case runs immediately */
    return 0;
}
