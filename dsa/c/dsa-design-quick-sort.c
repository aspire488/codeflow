#include <stdio.h>

static void swap(int *x, int *y) {
    int t = *x;
    *x = *y;
    *y = t;
}

static void print_range(const int a[], int low, int high) {
    for (int i = low; i <= high; i++) printf("%d%s", a[i], i < high ? " " : "");
}

/* Lomuto partition: the last element is the pivot. Everything smaller is moved to the front,
   then the pivot is swapped into its final place. Returns that place. */
static int partition(int a[], int low, int high) {
    int pivot = a[high];
    int boundary = low; /* a[low..boundary-1] holds values smaller than the pivot */
    for (int i = low; i < high; i++) {
        if (a[i] < pivot) {
            swap(&a[i], &a[boundary]);
            boundary++;
        }
    }
    swap(&a[boundary], &a[high]);
    return boundary;
}

/* Divide is the partition; there is nothing to combine, because the pieces are already in place. */
static void quick_sort(int a[], int low, int high) {
    if (low >= high) return;
    int p = partition(a, low, high);
    printf("pivot %d lands at index %d: left [", a[p], p);
    print_range(a, low, p - 1);
    printf("] right [");
    print_range(a, p + 1, high);
    printf("]\n");
    quick_sort(a, low, p - 1);
    quick_sort(a, p + 1, high);
}

int main(void) {
    int a[] = {8, 3, 7, 1, 9, 2, 5};
    quick_sort(a, 0, 6);
    printf("Result: ");
    print_range(a, 0, 6);
    printf("\n");

    /* Worst case: with the last element as pivot, sorted input splits 0 and n-1 every time. */
    int sorted[] = {1, 2, 3, 4, 5};
    printf("Already sorted input:\n");
    quick_sort(sorted, 0, 4);
    int dup[] = {4, 4, 4};
    quick_sort(dup, 0, 2);
    printf("all equal: ");
    print_range(dup, 0, 2);
    printf("\n");
    return 0;
}
