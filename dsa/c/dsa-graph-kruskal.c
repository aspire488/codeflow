#include <stdio.h>
#include <stdlib.h>

#define MAXV 8

struct Edge {
    int u;
    int v;
    int w;
};

struct Dsu {
    int parent[MAXV];
    int rank[MAXV];
};

static void dsu_init(struct Dsu *d, int n) {
    for (int i = 0; i < n; i++) {
        d->parent[i] = i;
        d->rank[i] = 0;
    }
}

/* Path compression: everything on the way to the root is pointed straight at it. */
static int dsu_find(struct Dsu *d, int x) {
    if (d->parent[x] != x) d->parent[x] = dsu_find(d, d->parent[x]);
    return d->parent[x];
}

/* Returns 0 when a and b were already in the same set. */
static int dsu_union(struct Dsu *d, int a, int b) {
    int ra = dsu_find(d, a);
    int rb = dsu_find(d, b);
    if (ra == rb) return 0;
    if (d->rank[ra] < d->rank[rb]) { int t = ra; ra = rb; rb = t; }
    d->parent[rb] = ra;
    if (d->rank[ra] == d->rank[rb]) d->rank[ra]++;
    return 1;
}

/* Sorted copy of the edge list, by weight. Insertion sort is stable, so ties keep list order. */
static struct Edge *sorted_copy(const struct Edge *edges, int m) {
    struct Edge *copy = malloc((size_t)(m > 0 ? m : 1) * sizeof *copy);
    if (copy == NULL) return NULL;
    for (int i = 0; i < m; i++) {
        int at = i;
        while (at > 0 && copy[at - 1].w > edges[i].w) {
            copy[at] = copy[at - 1];
            at--;
        }
        copy[at] = edges[i];
    }
    return copy;
}

static int report(int n, const struct Edge *edges, int m) {
    struct Edge *sorted = sorted_copy(edges, m);
    if (sorted == NULL) return 0;
    struct Dsu dsu;
    dsu_init(&dsu, n);
    int kept = 0;
    int total = 0;
    printf("Result: ");
    char line[128];
    int used = 0;
    line[0] = '\0';
    for (int i = 0; i < m; i++) {
        if (!dsu_union(&dsu, sorted[i].u, sorted[i].v)) continue; /* would close a cycle */
        used += snprintf(line + used, sizeof line - (size_t)used, "%s%c-%c", kept ? " " : "",
                         'A' + (sorted[i].u < sorted[i].v ? sorted[i].u : sorted[i].v),
                         'A' + (sorted[i].u < sorted[i].v ? sorted[i].v : sorted[i].u));
        total += sorted[i].w;
        kept++;
    }
    printf("total=%d edges=%s%s\n", total, kept ? line : "(none)", kept < n - 1 ? " partial" : "");
    free(sorted);
    return 1;
}

int main(void) {
    /* A-B:4 A-C:2 B-C:1 B-D:5 C-D:8 C-E:10 D-E:2 D-F:6 E-F:3 */
    const struct Edge graph[] = {
        {0, 1, 4}, {0, 2, 2}, {1, 2, 1}, {1, 3, 5}, {2, 3, 8},
        {2, 4, 10}, {3, 4, 2}, {3, 5, 6}, {4, 5, 3}
    };
    int ok = report(6, graph, 9);

    /* Disconnected: no spanning tree exists, so Kruskal returns a forest. */
    const struct Edge split[] = { {0, 1, 1}, {2, 3, 2} };
    ok = ok && report(4, split, 2);

    /* Equal weights: ties keep list order, and the third edge would close a triangle. */
    const struct Edge ties[] = { {0, 1, 1}, {1, 2, 1}, {0, 2, 1} };
    ok = ok && report(3, ties, 3);

    /* Boundary case: no edges at all. */
    ok = ok && report(1, ties, 0);

    if (!ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
