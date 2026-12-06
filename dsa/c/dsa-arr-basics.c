#include <stdio.h>
#include <stddef.h>

#define LEN(array) (sizeof(array) / sizeof((array)[0]))

/* An array parameter is really a pointer, so the length must travel with it. */
static void traverse(const int *a, size_t n, long *sum) {
    *sum = 0;
    for (size_t i = 0; i < n; i++) {
        *sum += a[i];
    }
}

/* Returns 1 on success, 0 if pos is not a valid index. The check comes first:
   C never checks bounds for you, so a bad index would silently corrupt memory. */
static int update(int *a, size_t n, long pos, int value) {
    if (pos < 0 || (size_t)pos >= n) return 0;
    a[pos] = value;
    return 1;
}

static void print_array(const int *a, size_t n) {
    if (n == 0) {
        printf("(empty)\n");
        return;
    }
    for (size_t i = 0; i < n; i++) printf("%d%s", a[i], i + 1 < n ? " " : "");
    printf("\n");
}

int main(void) {
    int a[5] = {10, 20, 30, 40, 50};
    size_t n = LEN(a);

    printf("Elements: %zu, bytes per element: %zu, total bytes: %zu\n", n, sizeof a[0], sizeof a);
    for (size_t i = 0; i < n; i++) {
        /* Offset from the first element in bytes: index x element size. */
        ptrdiff_t offset = (const char *)&a[i] - (const char *)&a[0];
        printf("a[%zu] = %d at byte offset %td\n", i, a[i], offset);
    }
    printf("a[2] and *(a + 2) are the same element: %s\n", a[2] == *(a + 2) ? "yes" : "no");

    long sum;
    traverse(a, n, &sum);
    printf("Result: sum=%ld count=%zu\n", sum, n);

    int zeros[5] = {1};  /* the rest are set to 0 by the language */
    printf("Partial initialiser: ");
    print_array(zeros, LEN(zeros));

    int ok = update(a, n, 1, 77);
    printf("Update a[1] accepted: %s\n", ok ? "yes" : "no");
    printf("Result: ");
    print_array(a, n);

    printf("Update a[5] accepted: %s\n", update(a, n, 5, 1) ? "yes" : "no");
    printf("Update a[-1] accepted: %s\n", update(a, n, -1, 1) ? "yes" : "no");

    traverse(a, 0, &sum);
    printf("Empty traversal sum: %ld\n", sum);
    return 0;
}
