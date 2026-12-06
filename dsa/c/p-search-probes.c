#include <stdio.h>

int main(void) {
    int a[] = {3, 8, 14, 21, 27, 35, 42, 50, 61};
    int target = 40;
    int low = 0;
    int high = 8;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        printf("probe %d\n", mid);
        if (a[mid] == target) {
            printf("found\n");
            return 0;
        }
        if (a[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    printf("missing, low=%d high=%d\n", low, high);
    return 0;
}
