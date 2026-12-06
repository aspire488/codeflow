#include <stdio.h>
#include <stdlib.h>

#define MAXV 8
#define INF 1000000000
#define NO_EDGE (-1)

struct Edge {
    int u;
    int v;
    int w;
    int directed;
};

/* Returns the first edge with a negative weight, or -1 if all weights are fine. */
static int find_negative(const struct Edge *edges, int m) {
    for (int e = 0; e < m; e++) {
        if (edges[e].w < 0) return e;
    }
    return -1;
}

/* Fills dist[] and prev[]. Weights must be non-negative; the caller checks that first. */
static void dijkstra(int n, const struct Edge *edges, int m, int start, int *dist, int *prev) {
    int w[MAXV][MAXV];
    int done[MAXV];
    for (int r = 0; r < n; r++) {
        for (int c = 0; c < n; c++) w[r][c] = NO_EDGE;
        dist[r] = INF;
        prev[r] = -1;
        done[r] = 0;
    }
    for (int e = 0; e < m; e++) {
        w[edges[e].u][edges[e].v] = edges[e].w;
        if (!edges[e].directed) w[edges[e].v][edges[e].u] = edges[e].w;
    }
    dist[start] = 0;
    for (int round = 0; round < n; round++) {
        /* Pick the unsettled vertex with the smallest tentative distance. */
        int u = -1;
        for (int i = 0; i < n; i++) {
            if (!done[i] && dist[i] != INF && (u == -1 || dist[i] < dist[u])) u = i;
        }
        if (u == -1) break; /* everything left is unreachable */
        done[u] = 1;
        for (int v = 0; v < n; v++) {
            if (w[u][v] != NO_EDGE && !done[v] && dist[u] + w[u][v] < dist[v]) {
                dist[v] = dist[u] + w[u][v];
                prev[v] = u;
            }
        }
    }
}

static void print_path(const int *prev, int v) {
    if (prev[v] != -1) {
        print_path(prev, prev[v]);
        printf(" ");
    }
    printf("%c", 'A' + v);
}

static void report(int n, const struct Edge *edges, int m, int start) {
    int bad = find_negative(edges, m);
    printf("Result: ");
    if (bad >= 0) {
        const struct Edge *e = &edges[bad];
        int a = e->u;
        int b = e->v;
        if (!e->directed && a > b) { a = e->v; b = e->u; }
        printf("unsupported: negative edge %c%c%c:%d\n", 'A' + a, e->directed ? '>' : '-', 'A' + b, e->w);
        return;
    }
    int dist[MAXV];
    int prev[MAXV];
    dijkstra(n, edges, m, start, dist, prev);
    for (int v = 0; v < n; v++) {
        if (dist[v] == INF) printf("%c=INF%s", 'A' + v, v + 1 < n ? " " : "");
        else printf("%c=%d%s", 'A' + v, dist[v], v + 1 < n ? " " : "");
    }
    printf("\n");
    for (int v = 0; v < n; v++) {
        if (v == start) continue;
        printf("Path to %c: ", 'A' + v);
        if (dist[v] == INF) {
            printf("unreachable\n");
        } else {
            print_path(prev, v);
            printf(" (%d)\n", dist[v]);
        }
    }
}

int main(void) {
    /* A-B:4 A-C:2 B-C:1 B-D:5 C-D:8 C-E:10 D-E:2 D-F:6 E-F:3, and G on its own. */
    const struct Edge roads[] = {
        {0, 1, 4, 0}, {0, 2, 2, 0}, {1, 2, 1, 0}, {1, 3, 5, 0}, {2, 3, 8, 0},
        {2, 4, 10, 0}, {3, 4, 2, 0}, {3, 5, 6, 0}, {4, 5, 3, 0}
    };
    report(7, roads, 9, 0);
    report(7, roads, 9, 3);

    /* Directed edges: C cannot get back to A. */
    const struct Edge one_way[] = { {0, 1, 2, 1}, {1, 2, 3, 1} };
    report(3, one_way, 2, 2);

    /* A negative weight is refused instead of printing distances that may be wrong. */
    const struct Edge negative[] = { {0, 1, 4, 1}, {1, 2, -2, 1} };
    report(3, negative, 2, 0);
    return EXIT_SUCCESS;
}
