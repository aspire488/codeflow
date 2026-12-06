#include <stdio.h>

static int calls = 0;

/* Divide and conquer: compare with the middle, throw one half away, solve the other half.
   There is nothing to combine, because the answer of the half is the answer. */
static int search(const int a[], int low, int high, int target) {
    calls++;
    if (low > high) {
        printf("  range [%d..%d] is empty: not found\n", low, high);
        return -1;
    }
    int mid = low + (high - low) / 2; /* avoids overflow of low + high */
    printf("  range [%d..%d], middle a[%d] = %d\n", low, high, mid, a[mid]);
    if (a[mid] == target) return mid;
    if (a[mid] < target) return search(a, mid + 1, high, target);
    return search(a, low, mid - 1, target);
}

int main(void) {
    const int a[] = {2, 5, 8, 12, 16, 23, 38, 56, 72, 91};
    printf("Search for 23 in 10 sorted numbers:\n");
    int found = search(a, 0, 9, 23);
    printf("index %d after %d calls\n", found, calls);

    calls = 0;
    printf("Search for 40 (missing):\n");
    int missing = search(a, 0, 9, 40);
    printf("index %d after %d calls\n", missing, calls);

    calls = 0;
    printf("Search in an empty array:\n");
    int empty = search(a, 0, -1, 5);
    printf("index %d after %d call\n", empty, calls);
    printf("Result: %d %d\n", found, missing);
    return 0;
}
