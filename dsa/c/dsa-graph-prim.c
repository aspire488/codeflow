#include <stdio.h>
#include <stdlib.h>

#define MAXV 8
#define MAXE 16

struct Edge {
    int u;
    int v;
    int w;
};

/* Grows a tree from start. chosen[] receives edge indexes in the order they were added.
   Returns how many edges were added: n - 1 for a connected graph, fewer otherwise. */
static int prim(int n, const struct Edge *edges, int m, int start, int *chosen) {
    int in_tree[MAXV] = {0};
    in_tree[start] = 1;
    int added = 0;
    while (added < n - 1) {
        int best = -1;
        /* Look at every edge with exactly one end in the tree; keep the cheapest (first on ties). */
        for (int e = 0; e < m; e++) {
            if (in_tree[edges[e].u] == in_tree[edges[e].v]) continue;
            if (best == -1 || edges[e].w < edges[best].w) best = e;
        }
        if (best == -1) break; /* nothing leaves the tree: the rest is a different component */
        in_tree[edges[best].u] = 1;
        in_tree[edges[best].v] = 1;
        chosen[added++] = best;
    }
    return added;
}

static void report(int n, const struct Edge *edges, int m, int start) {
    int chosen[MAXE];
    int count = prim(n, edges, m, start, chosen);
    int total = 0;
    for (int i = 0; i < count; i++) total += edges[chosen[i]].w;
    printf("Result: total=%d edges=", total);
    if (count == 0) printf("(none)");
    for (int i = 0; i < count; i++) {
        const struct Edge *e = &edges[chosen[i]];
        int a = e->u < e->v ? e->u : e->v;
        int b = e->u < e->v ? e->v : e->u;
        printf("%c-%c%s", 'A' + a, 'A' + b, i + 1 < count ? " " : "");
    }
    if (count < n - 1) printf(" partial");
    printf("\n");
}

int main(void) {
    /* A-B:4 A-C:2 B-C:1 B-D:5 C-D:8 C-E:10 D-E:2 D-F:6 E-F:3 */
    const struct Edge graph[] = {
        {0, 1, 4}, {0, 2, 2}, {1, 2, 1}, {1, 3, 5}, {2, 3, 8},
        {2, 4, 10}, {3, 4, 2}, {3, 5, 6}, {4, 5, 3}
    };
    report(6, graph, 9, 0);
    report(6, graph, 9, 5); /* a different start still gives total 13 */

    /* Disconnected: A-B and C-D. Starting at A can only ever span A and B. */
    const struct Edge split[] = { {0, 1, 1}, {2, 3, 2} };
    report(4, split, 2, 0);

    /* Boundary case: one vertex needs no edges. */
    report(1, split, 0, 0);
    return EXIT_SUCCESS;
}
