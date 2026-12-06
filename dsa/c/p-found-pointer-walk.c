#include <stdio.h>

int main(void) {
    int a[5] = {10, 20, 30, 40, 50};
    int *p = a + 1;

    printf("%d\n", *p);
    p += 2;
    printf("%d\n", *p);
    printf("%d\n", *(p - 1) + p[1]);
    p++;
    *p = *p + a[0];
    printf("%td %d\n", p - a, a[4]);
    return 0;
}
