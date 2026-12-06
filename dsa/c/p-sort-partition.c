#include <stdio.h>

/* Partition a[0..n-1] around the last element, then report where the pivot landed. */
int main(void) {
    int a[] = {7, 2, 9, 4, 6};
    int n = 5;
    int pivot = a[n - 1];
    int i = 0;
    for (int j = 0; j < n - 1; j++) {
        if (a[j] < pivot) {
            int t = a[i];
            a[i] = a[j];
            a[j] = t;
            i++;
        }
    }
    int t = a[i];
    a[i] = a[n - 1];
    a[n - 1] = t;
    printf("pivot index %d\n", i);
    for (int k = 0; k < n; k++) printf("%d ", a[k]);
    printf("\n");
    return 0;
}
