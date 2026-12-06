#include <stdio.h>
#include <stdlib.h>

#define MAX 16

static int above(int is_min, int a, int b) {
    return is_min ? a < b : a > b;
}

static void swap(int *a, int *b) {
    int t = *a;
    *a = *b;
    *b = t;
}

/* Sinks the value at index i until both children are no better than it.
   Assumes the subtrees below i are already heaps. Returns the number of swaps. */
static int sift_down(int *a, int n, int i, int is_min) {
    int swaps = 0;
    for (;;) {
        int best = i;
        int left = 2 * i + 1;
        int right = 2 * i + 2;
        if (left < n && above(is_min, a[left], a[best])) best = left;
        if (right < n && above(is_min, a[right], a[best])) best = right;
        if (best == i) return swaps;
        swap(&a[i], &a[best]);
        swaps++;
        i = best;
    }
}

/* Floyd's build-heap: leaves are already one-element heaps, so start at the last
   parent (n / 2 - 1) and sift down every parent back to the root. */
static int heapify(int *a, int n, int is_min) {
    int swaps = 0;
    for (int i = n / 2 - 1; i >= 0; i--) swaps += sift_down(a, n, i, is_min);
    return swaps;
}

/* The alternative: insert one at a time, sifting up. Counts its swaps for comparison. */
static int build_by_insertion(const int *src, int *dst, int n, int is_min) {
    int swaps = 0;
    for (int k = 0; k < n; k++) {
        int i = k;
        dst[i] = src[k];
        while (i > 0 && above(is_min, dst[i], dst[(i - 1) / 2])) {
            swap(&dst[i], &dst[(i - 1) / 2]);
            swaps++;
            i = (i - 1) / 2;
        }
    }
    return swaps;
}

static void print_array(const int *a, int n) {
    for (int i = 0; i < n; i++) printf("%d%s", a[i], i + 1 < n ? " " : "");
    printf("\n");
}

static void demo(const int *src, int n, int is_min) {
    int a[MAX];
    int b[MAX];
    for (int i = 0; i < n; i++) a[i] = src[i];
    int floyd = heapify(a, n, is_min);
    int inserted = build_by_insertion(src, b, n, is_min);
    printf("%s heap from ", is_min ? "Min" : "Max");
    print_array(src, n);
    printf("Result: ");
    print_array(a, n);
    printf("  build-heap swaps: %d, insertion swaps: %d\n", floyd, inserted);
}

int main(void) {
    const int input[] = {9, 4, 7, 1, 8, 2, 6};
    const int sorted[] = {1, 2, 3, 4, 5, 6, 7};
    const int one[] = {5};

    demo(input, 7, 0);
    demo(input, 7, 1);
    demo(sorted, 7, 1);
    demo(sorted, 7, 0);

    /* Boundary cases: a single element and an empty array need no work. */
    demo(one, 1, 1);
    demo(one, 0, 1);
    return EXIT_SUCCESS;
}
