#include <stdio.h>
#include <stdlib.h>

struct Triplet {
    int row;
    int col;
    int value;
};

/* Counts the non-zero cells, allocates exactly that many triplets, then fills them
   row by row. Returns NULL on allocation failure (and sets *count anyway). */
static struct Triplet *to_triplets(int rows, int cols, const int *m, size_t *count) {
    size_t nnz = 0;
    for (int i = 0; i < rows * cols; i++)
        if (m[i] != 0) nnz++;
    *count = nnz;
    struct Triplet *list = malloc((nnz ? nnz : 1) * sizeof *list);
    if (list == NULL) return NULL;
    size_t k = 0;
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
            if (m[r * cols + c] != 0) {
                list[k].row = r;
                list[k].col = c;
                list[k].value = m[r * cols + c];
                k++;
            }
    return list;
}

/* Reading one cell back needs a search of the list: random access is lost. */
static int lookup(const struct Triplet *list, size_t count, int r, int c) {
    for (size_t k = 0; k < count; k++)
        if (list[k].row == r && list[k].col == c) return list[k].value;
    return 0;
}

static void print_triplets(const struct Triplet *list, size_t count) {
    printf("Result: nnz=%zu", count);
    for (size_t k = 0; k < count; k++) printf(" (%d,%d,%d)", list[k].row, list[k].col, list[k].value);
    printf("\n");
}

int main(void) {
    const int rows = 4, cols = 4;
    const int m[16] = {0, 0, 5, 0,
                       0, 0, 0, 0,
                       7, 0, 0, 2,
                       0, 0, 0, 0};
    size_t count;

    struct Triplet *list = to_triplets(rows, cols, m, &count);
    if (list == NULL) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    print_triplets(list, count);
    printf("Dense: %d numbers. Triplet form: %zu numbers (3 per entry) plus the 3-number header.\n", rows * cols, 3 * count);
    printf("lookup(0,2) = %d, lookup(2,3) = %d, lookup(1,1) = %d (absent means zero)\n",
           lookup(list, count, 0, 2), lookup(list, count, 2, 3), lookup(list, count, 1, 1));
    free(list);

    /* Boundary cases: all zeros, and a full matrix where triplets are bigger than dense. */
    const int zeros[4] = {0, 0, 0, 0};
    list = to_triplets(2, 2, zeros, &count);
    if (list == NULL) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    print_triplets(list, count);
    free(list);

    const int dense[4] = {1, 2, 3, 4};
    list = to_triplets(2, 2, dense, &count);
    if (list == NULL) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    print_triplets(list, count);
    printf("Full 2 x 2: dense 4 numbers, triplets %zu numbers: sparse form loses.\n", 3 * count);
    free(list);
    return EXIT_SUCCESS;
}
