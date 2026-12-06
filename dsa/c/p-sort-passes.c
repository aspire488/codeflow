#include <stdio.h>

int main(void) {
    int a[] = {4, 3, 2, 5, 1};
    int n = 5;
    for (int pass = 0; pass < n - 1; pass++) {
        int swapped = 0;
        for (int j = 0; j < n - 1 - pass; j++) {
            if (a[j] > a[j + 1]) {
                int t = a[j];
                a[j] = a[j + 1];
                a[j + 1] = t;
                swapped = 1;
            }
        }
        printf("after pass %d:", pass + 1);
        for (int i = 0; i < n; i++) printf(" %d", a[i]);
        printf("\n");
        if (!swapped) break;
    }
    return 0;
}
