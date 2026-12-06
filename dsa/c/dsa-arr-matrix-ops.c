#include <stdio.h>
#include <stddef.h>

#define MAX 4

/* Matrices are flat row-major arrays: element [i][j] of an r x c matrix is m[i * c + j]. */

static void print_matrix(const int *m, int rows, int cols) {
    printf("Result: ");
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) printf("%d%s", m[i * cols + j], j + 1 < cols ? " " : "");
        if (i + 1 < rows) printf(" | ");
    }
    printf("\n");
}

/* Same shape required, one addition per cell: O(rows * cols). */
static void add(const int *a, const int *b, int *c, int rows, int cols) {
    for (int i = 0; i < rows; i++)
        for (int j = 0; j < cols; j++) c[i * cols + j] = a[i * cols + j] + b[i * cols + j];
}

/* The output has the swapped shape, cols x rows. */
static void transpose(const int *a, int *t, int rows, int cols) {
    for (int i = 0; i < rows; i++)
        for (int j = 0; j < cols; j++) t[j * rows + i] = a[i * cols + j];
}

/* A is ar x ac, B is br x bc. Needs ac == br. Returns 0 if the shapes do not fit,
   otherwise the number of multiplications done (ar * ac * bc). */
static long multiply(const int *a, int ar, int ac, const int *b, int br, int bc, int *c) {
    if (ac != br) return 0;
    long mults = 0;
    for (int i = 0; i < ar; i++) {
        for (int j = 0; j < bc; j++) {
            int sum = 0;
            for (int k = 0; k < ac; k++) {
                sum += a[i * ac + k] * b[k * bc + j];
                mults++;
            }
            c[i * bc + j] = sum;
        }
    }
    return mults;
}

int main(void) {
    const int a[6] = {1, 2, 3, 4, 5, 6};   /* 2 x 3 */
    const int b[6] = {6, 5, 4, 3, 2, 1};   /* 2 x 3 */
    int out[MAX * MAX];

    printf("Add two 2 x 3 matrices\n");
    add(a, b, out, 2, 3);
    print_matrix(out, 2, 3);

    printf("Transpose a 2 x 3 matrix into 3 x 2\n");
    transpose(a, out, 2, 3);
    print_matrix(out, 3, 2);

    const int p[6] = {7, 8, 9, 10, 11, 12};   /* 3 x 2 */
    printf("Multiply 2 x 3 by 3 x 2\n");
    long mults = multiply(a, 2, 3, p, 3, 2, out);
    print_matrix(out, 2, 2);
    printf("  multiplications: %ld (2 x 3 x 2)\n", mults);

    printf("Multiply 2 x 3 by 2 x 3\n");
    mults = multiply(a, 2, 3, b, 2, 3, out);
    printf("  shapes do not fit, multiplications done: %ld\n", mults);

    const int id[4] = {1, 0, 0, 1};
    const int q[4] = {2, 3, 4, 5};
    printf("Multiplying by the identity changes nothing\n");
    multiply(q, 2, 2, id, 2, 2, out);
    print_matrix(out, 2, 2);

    printf("Multiplication is not commutative: A x B then B x A\n");
    const int x[4] = {1, 2, 3, 4};
    const int y[4] = {0, 1, 1, 0};
    multiply(x, 2, 2, y, 2, 2, out);
    print_matrix(out, 2, 2);
    multiply(y, 2, 2, x, 2, 2, out);
    print_matrix(out, 2, 2);
    return 0;
}
