#include <stdio.h>
#include <stdlib.h>

/* Ownership rule used in this file: whoever calls make_squares owns the returned block
   and must free it exactly once. A function that only reads the array borrows it. */
static int *make_squares(size_t n) {
    int *block = malloc(n * sizeof *block);     /* uninitialised memory */
    if (block == NULL) return NULL;
    for (size_t i = 0; i < n; i++) block[i] = (int)(i * i);
    return block;
}

static long sum(const int *a, size_t n) {
    long total = 0;
    for (size_t i = 0; i < n; i++) total += a[i];
    return total;
}

/* Grows a block to new_n ints. realloc may move the data, so the caller must use the
   returned pointer; and on failure the old block is still valid, so we must not lose it. */
static int *grow(int *old, size_t new_n) {
    int *bigger = realloc(old, new_n * sizeof *bigger);
    if (bigger == NULL) return NULL;            /* old is untouched: the caller still owns it */
    return bigger;
}

int main(void) {
    int *squares = make_squares(5);
    if (squares == NULL) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    printf("Result: sum of squares 0..4 = %ld\n", sum(squares, 5));

    /* calloc zeroes the block, malloc does not. */
    int *zeroed = calloc(4, sizeof *zeroed);
    if (zeroed == NULL) {
        fprintf(stderr, "out of memory\n");
        free(squares);
        return EXIT_FAILURE;
    }
    printf("calloc block: %d %d %d %d\n", zeroed[0], zeroed[1], zeroed[2], zeroed[3]);

    /* realloc keeps the existing contents and may move the block. */
    int *bigger = grow(squares, 8);
    if (bigger == NULL) {
        fprintf(stderr, "out of memory\n");
        free(squares);                          /* the old block is still ours to free */
        free(zeroed);
        return EXIT_FAILURE;
    }
    squares = bigger;                           /* the old pointer value must not be used again */
    for (size_t i = 5; i < 8; i++) squares[i] = (int)(i * i);
    printf("After realloc to 8 ints: first five kept (sum %ld), all eight sum %ld\n", sum(squares, 5), sum(squares, 8));

    /* free, then clear the pointer: a NULL pointer is detectable, a dangling one is not. */
    free(zeroed);
    zeroed = NULL;
    printf("After free, pointer cleared: %s\n", zeroed == NULL ? "NULL" : "dangling");
    free(zeroed);                               /* free(NULL) is defined to do nothing */
    printf("free(NULL) did nothing and is safe\n");

    free(squares);
    squares = NULL;
    printf("Every block freed exactly once\n");
    return EXIT_SUCCESS;
}
