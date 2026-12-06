#include <stdio.h>
#include <stddef.h>

/* Without the *, the function would swap its own private copies. */
static void swap(int *a, int *b) {
    int tmp = *a;
    *a = *b;
    *b = tmp;
}

/* Returns a pointer to the largest element, or NULL for an empty array. */
static const int *max_element(const int *a, size_t n) {
    if (n == 0) return NULL;
    const int *best = a;
    for (const int *p = a + 1; p < a + n; p++)
        if (*p > *best) best = p;
    return best;
}

int main(void) {
    int x = 10;
    int *p = &x;          /* p holds the address of x */
    *p = 25;              /* write through the pointer */
    printf("x = %d, *p = %d, p points at x: %s\n", x, *p, p == &x ? "yes" : "no");

    int a = 1, b = 2;
    swap(&a, &b);
    printf("After swap: a = %d, b = %d\n", a, b);

    /* Pointer arithmetic counts in elements, not bytes. */
    int arr[5] = {10, 20, 30, 40, 50};
    int *q = arr;                          /* an array name becomes a pointer to element 0 */
    printf("q points at index %td\n", q - arr);
    q += 3;
    printf("After q += 3: index %td, *q = %d, byte offset %td\n", q - arr, *q, (const char *)q - (const char *)arr);
    printf("*(arr + 1) = %d and arr[1] = %d: the same element\n", *(arr + 1), arr[1]);
    printf("Distance from arr[1] to arr[4]: %td elements\n", &arr[4] - &arr[1]);

    const int *largest = max_element(arr, 5);
    printf("Result: largest = %d at index %td\n", *largest, largest - arr);
    printf("max_element of an empty array is NULL: %s\n", max_element(arr, 0) == NULL ? "yes" : "no");

    /* Walk with a pointer until one past the end; never dereference the end itself. */
    printf("Walk:");
    for (const int *w = arr; w != arr + 5; w++) printf(" %d", *w);
    printf("\n");

    /* A pointer to a pointer lets a function change the caller's pointer. */
    int *cursor = arr;
    int **where = &cursor;
    *where = arr + 4;
    printf("After changing cursor through **where: index %td\n", cursor - arr);

    int *nothing = NULL;
    printf("A NULL pointer is safe to test, never to dereference: %s\n", nothing == NULL ? "is NULL" : "not NULL");
    return 0;
}
