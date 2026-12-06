#include <stdio.h>
#include <stdlib.h>

static void print_range(const int a[], int low, int high) {
    printf("[");
    for (int i = low; i <= high; i++) printf("%s%d", i > low ? " " : "", a[i]);
    printf("]");
}

/* Combine step: merge the sorted halves a[low..mid] and a[mid+1..high] through tmp.
   Taking the left value on ties keeps equal values in their original order (stable). */
static void merge(int a[], int tmp[], int low, int mid, int high) {
    int i = low;
    int j = mid + 1;
    int k = low;
    while (i <= mid && j <= high) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= high) tmp[k++] = a[j++];
    for (k = low; k <= high; k++) a[k] = tmp[k];
}

/* Divide: split in half. Conquer: sort each half recursively. Combine: merge. */
static void merge_sort(int a[], int tmp[], int low, int high) {
    if (low >= high) return; /* zero or one element is already sorted */
    int mid = low + (high - low) / 2;
    printf("split ");
    print_range(a, low, high);
    printf("\n");
    merge_sort(a, tmp, low, mid);
    merge_sort(a, tmp, mid + 1, high);
    merge(a, tmp, low, mid, high);
    printf("merge ");
    print_range(a, low, high);
    printf("\n");
}

static void print_array(const int a[], int n) {
    for (int i = 0; i < n; i++) printf("%d%s", a[i], i < n - 1 ? " " : "");
    printf("\n");
}

int main(void) {
    int a[] = {38, 27, 43, 3, 9, 82, 10};
    int n = 7;
    int *tmp = malloc((size_t)n * sizeof *tmp); /* one scratch buffer for every merge: O(n) extra space */
    if (tmp == NULL) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    merge_sort(a, tmp, 0, n - 1);
    printf("Result: ");
    print_array(a, n);

    /* Boundary cases: one element, already sorted, duplicates. */
    int one[] = {5};
    merge_sort(one, tmp, 0, 0);
    int dup[] = {2, 1, 2, 1};
    merge_sort(dup, tmp, 0, 3);
    printf("duplicates: ");
    print_array(dup, 4);
    free(tmp);
    return EXIT_SUCCESS;
}
