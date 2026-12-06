#include <stdio.h>
#include <stdlib.h>

#define MAXV 8

struct Edge {
    int u;
    int v;
};

struct Graph {
    int n;
    int adj[MAXV][MAXV];
};

static void build(struct Graph *g, int n, const struct Edge *edges, int m) {
    g->n = n;
    for (int r = 0; r < MAXV; r++) {
        for (int c = 0; c < MAXV; c++) g->adj[r][c] = 0;
    }
    for (int e = 0; e < m; e++) {
        g->adj[edges[e].u][edges[e].v] = 1;
        g->adj[edges[e].v][edges[e].u] = 1;
    }
}

/* Gives every vertex reachable from u the same component number. */
static void label_from(const struct Graph *g, int *comp, int u, int id) {
    comp[u] = id;
    for (int v = 0; v < g->n; v++) {
        if (g->adj[u][v] && comp[v] == 0) label_from(g, comp, v, id);
    }
}

/* Component numbers start at 1; 0 means "not labelled yet". Returns the number of components. */
static int components(const struct Graph *g, int *comp) {
    int count = 0;
    for (int i = 0; i < g->n; i++) comp[i] = 0;
    for (int s = 0; s < g->n; s++) {
        if (comp[s] == 0) label_from(g, comp, s, ++count);
    }
    return count;
}

static void report(const struct Graph *g) {
    int comp[MAXV];
    int count = components(g, comp);
    printf("Result: %d components: ", count);
    for (int id = 1; id <= count; id++) {
        int first = 1;
        for (int v = 0; v < g->n; v++) {
            if (comp[v] != id) continue;
            printf("%s%c", first ? "" : " ", 'A' + v);
            first = 0;
        }
        if (id < count) printf(", ");
    }
    printf("\n");
}

int main(void) {
    /* A-B, B-C, D-E, and F on its own. */
    const struct Edge split[] = { {0, 1}, {1, 2}, {3, 4} };
    struct Graph g;
    build(&g, 6, split, 3);
    report(&g);

    /* Vertex order does not have to match the grouping. */
    const struct Edge mixed[] = { {0, 4}, {1, 3} };
    build(&g, 5, mixed, 2);
    report(&g);

    /* Connected graph: exactly one component. */
    const struct Edge triangle[] = { {0, 1}, {1, 2}, {2, 0} };
    build(&g, 3, triangle, 3);
    report(&g);

    /* No edges at all: every vertex is its own component. */
    build(&g, 3, triangle, 0);
    report(&g);
    return EXIT_SUCCESS;
}
