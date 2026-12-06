#include <stdio.h>
#include <stdlib.h>

#define MAXV 8

/* A V by V table. cell[r][c] holds the weight of the edge r -> c, or 0 for no edge. */
struct Matrix {
    int n;
    int cell[MAXV][MAXV];
};

static void matrix_init(struct Matrix *g, int n) {
    g->n = n;
    for (int r = 0; r < MAXV; r++) {
        for (int c = 0; c < MAXV; c++) g->cell[r][c] = 0;
    }
}

/* Returns 0 for an invalid vertex or a weight of 0, which would look like "no edge". */
static int add_edge(struct Matrix *g, int u, int v, int w, int directed) {
    if (u < 0 || v < 0 || u >= g->n || v >= g->n || w == 0) return 0;
    g->cell[u][v] = w;
    if (!directed) g->cell[v][u] = w;
    return 1;
}

static int has_edge(const struct Matrix *g, int u, int v) {
    return g->cell[u][v] != 0;
}

static void print_result(const struct Matrix *g) {
    printf("Result: ");
    for (int r = 0; r < g->n; r++) {
        for (int c = 0; c < g->n; c++) printf("%d%s", g->cell[r][c], c + 1 < g->n ? " " : "");
        if (r + 1 < g->n) printf(" / ");
    }
    printf("\n");
}

static int is_symmetric(const struct Matrix *g) {
    for (int r = 0; r < g->n; r++) {
        for (int c = r + 1; c < g->n; c++) {
            if (g->cell[r][c] != g->cell[c][r]) return 0;
        }
    }
    return 1;
}

/* Listing the neighbours of u means scanning a whole row: O(V) even when u has one neighbour. */
static void print_neighbours(const struct Matrix *g, int u) {
    printf("%c:", 'A' + u);
    int any = 0;
    for (int c = 0; c < g->n; c++) {
        if (has_edge(g, u, c)) {
            printf(" %c(%d)", 'A' + c, g->cell[u][c]);
            any = 1;
        }
    }
    if (!any) printf(" none");
    printf("\n");
}

int main(void) {
    struct Matrix g;
    matrix_init(&g, 4);
    add_edge(&g, 0, 1, 4, 0);
    add_edge(&g, 0, 2, 2, 0);
    add_edge(&g, 1, 2, 1, 0);
    add_edge(&g, 2, 3, 3, 0);
    print_result(&g);
    printf("Symmetric: %s\n", is_symmetric(&g) ? "yes" : "no");
    for (int u = 0; u < g.n; u++) print_neighbours(&g, u);
    printf("Is there an edge B-D? %s\n", has_edge(&g, 1, 3) ? "yes" : "no");

    /* Directed edges fill one cell only, so the matrix is no longer symmetric. */
    struct Matrix ring;
    matrix_init(&ring, 3);
    add_edge(&ring, 0, 1, 1, 1);
    add_edge(&ring, 1, 2, 1, 1);
    add_edge(&ring, 2, 0, 1, 1);
    print_result(&ring);
    printf("Symmetric: %s\n", is_symmetric(&ring) ? "yes" : "no");

    /* Boundary cases: an out-of-range vertex and a zero weight are both refused. */
    printf("Add edge to vertex 9: %s\n", add_edge(&g, 0, 9, 1, 0) ? "accepted" : "rejected");
    printf("Add edge with weight 0: %s\n", add_edge(&g, 0, 3, 0, 0) ? "accepted" : "rejected");
    return EXIT_SUCCESS;
}
