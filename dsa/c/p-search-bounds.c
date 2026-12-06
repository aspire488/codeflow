#include <stdio.h>

/* First index whose value is >= target. */
static int lower_bound(const int *a, int n, int target) {
    int low = 0;
    int high = n;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (a[mid] < target) low = mid + 1;
        else high = mid;
    }
    return low;
}

int main(void) {
    int a[] = {1, 3, 3, 3, 5, 8};
    printf("%d\n", lower_bound(a, 6, 3));
    printf("%d\n", lower_bound(a, 6, 4));
    printf("%d\n", lower_bound(a, 6, 9));
    printf("%d\n", lower_bound(a, 6, 0));
    return 0;
}
