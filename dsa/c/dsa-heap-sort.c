#include <stdio.h>
#include <stdlib.h>

#define MAX 16

static void swap(int *a, int *b) {
    int t = *a;
    *a = *b;
    *b = t;
}

/* Max-heap sift down within the first n elements. */
static void sift_down(int *a, int n, int i) {
    for (;;) {
        int best = i;
        int left = 2 * i + 1;
        int right = 2 * i + 2;
        if (left < n && a[left] > a[best]) best = left;
        if (right < n && a[right] > a[best]) best = right;
        if (best == i) return;
        swap(&a[i], &a[best]);
        i = best;
    }
}

static void print_array(const int *a, int n) {
    for (int i = 0; i < n; i++) printf("%d%s", a[i], i + 1 < n ? " " : "");
    printf("\n");
}

/* Phase 1: build a max heap, so the largest value is at index 0.
   Phase 2: swap the root with the last heap slot (it is now in its final place),
   shrink the heap by one, and sift the new root down. Repeat. */
static void heap_sort(int *a, int n, int verbose) {
    for (int i = n / 2 - 1; i >= 0; i--) sift_down(a, n, i);
    if (verbose) {
        printf("Max heap built: ");
        print_array(a, n);
    }
    for (int end = n - 1; end > 0; end--) {
        swap(&a[0], &a[end]);
        sift_down(a, end, 0);
        if (verbose) {
            printf("Placed %d; heap part: ", a[end]);
            print_array(a, end);
        }
    }
}

static void demo(const char *label, const int *src, int n, int verbose) {
    int a[MAX];
    for (int i = 0; i < n; i++) a[i] = src[i];
    printf("%s\n", label);
    heap_sort(a, n, verbose);
    printf("Result: ");
    print_array(a, n);
}

int main(void) {
    const int mixed[] = {5, 2, 9, 1, 7, 3};
    const int dups[] = {4, 1, 4, 2, 1};
    const int sorted[] = {1, 2, 3, 4};
    const int reversed[] = {4, 3, 2, 1};
    const int one[] = {8};

    demo("Mixed values", mixed, 6, 1);
    demo("Duplicates", dups, 5, 0);
    demo("Already sorted", sorted, 4, 0);
    demo("Reversed", reversed, 4, 0);
    demo("Single element", one, 1, 0);
    demo("Empty", one, 0, 0);
    return EXIT_SUCCESS;
}
