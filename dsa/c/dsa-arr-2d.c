#include <stdio.h>
#include <stdlib.h>
#include <stddef.h>

#define ROWS 3
#define COLS 4

/* For a 2D array parameter C needs every size except the first. The compiler
   uses COLS to compute the offset of a[r][c]. */
static void print_order(int a[][COLS], int rows, int by_column) {
    printf("Result:");
    if (!by_column) {
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < COLS; c++) printf(" %d", a[r][c]);
    } else {
        for (int c = 0; c < COLS; c++)
            for (int r = 0; r < rows; r++) printf(" %d", a[r][c]);
    }
    printf("\n");
}

int main(void) {
    int grid[ROWS][COLS];
    for (int r = 0; r < ROWS; r++)
        for (int c = 0; c < COLS; c++) grid[r][c] = r * COLS + c + 1;

    printf("Row-major storage: [r][c] sits at element offset r * %d + c\n", COLS);
    for (int r = 0; r < ROWS; r++) {
        for (int c = 0; c < COLS; c++) {
            ptrdiff_t offset = &grid[r][c] - &grid[0][0];
            printf("grid[%d][%d] = %2d  offset %td (formula %d)\n", r, c, grid[r][c], offset, r * COLS + c);
        }
    }
    printf("Row 1 starts %td bytes after row 0\n", (const char *)grid[1] - (const char *)grid[0]);

    printf("Row order\n");
    print_order(grid, ROWS, 0);
    printf("Column order\n");
    print_order(grid, ROWS, 1);

    /* Three dimensions: [i][j][k] sits at (i * 3 + j) * 4 + k. */
    int cube[2][3][4];
    int next = 0;
    for (int i = 0; i < 2; i++)
        for (int j = 0; j < 3; j++)
            for (int k = 0; k < 4; k++) cube[i][j][k] = next++;
    printf("cube[1][2][3] = %d, formula (1 * 3 + 2) * 4 + 3 = %d\n", cube[1][2][3], (1 * 3 + 2) * 4 + 3);
    printf("cube holds %zu elements in %zu bytes\n", sizeof cube / sizeof cube[0][0][0], sizeof cube);

    /* A 2D array of sizes known only at run time: one block, index by hand. */
    int rows = 2, cols = 3;
    int *dyn = calloc((size_t)rows * (size_t)cols, sizeof *dyn);
    if (dyn == NULL) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++) dyn[r * cols + c] = (r + 1) * 10 + c;
    printf("Dynamic 2 x 3 block, dyn[1 * 3 + 2] = %d\n", dyn[1 * cols + 2]);
    free(dyn);
    return EXIT_SUCCESS;
}
