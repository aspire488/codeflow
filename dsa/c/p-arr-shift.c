#include <stdio.h>

int main(void) {
    int a[6] = {5, 6, 7, 8};
    int n = 4;

    /* Insert 9 at index 1: shift the tail right, last element first. */
    for (int i = n - 1; i >= 1; i--) a[i + 1] = a[i];
    a[1] = 9;
    n++;

    /* Delete the element at index 3: shift the tail left. */
    for (int i = 3; i < n - 1; i++) a[i] = a[i + 1];
    n--;

    for (int i = 0; i < n; i++) printf("%d ", a[i]);
    printf("\nn = %d, spare slot holds %d\n", n, a[5]);
    return 0;
}
