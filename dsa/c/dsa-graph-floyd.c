#include <stdio.h>
#include <stdlib.h>

#define MAXV 8
#define INF 1000000000

struct Edge {
    int u;
    int v;
    int w;
    int directed;
};

/* Returns 0 if some vertex can reach itself with a negative total (a negative cycle). */
static int floyd_warshall(int n, const struct Edge *edges, int m, int d[MAXV][MAXV]) {
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) d[i][j] = i == j ? 0 : INF;
    }
    for (int e = 0; e < m; e++) {
        if (edges[e].w < d[edges[e].u][edges[e].v]) d[edges[e].u][edges[e].v] = edges[e].w;
        if (!edges[e].directed && edges[e].w < d[edges[e].v][edges[e].u]) d[edges[e].v][edges[e].u] = edges[e].w;
    }
    /* k is the vertex we now allow as a stop-over. The loop order matters: k must be outermost. */
    for (int k = 0; k < n; k++) {
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (d[i][k] != INF && d[k][j] != INF && d[i][k] + d[k][j] < d[i][j]) {
                    d[i][j] = d[i][k] + d[k][j];
                }
            }
        }
    }
    for (int i = 0; i < n; i++) {
        if (d[i][i] < 0) return 0;
    }
    return 1;
}

static void report(int n, const struct Edge *edges, int m) {
    int d[MAXV][MAXV];
    printf("Result: ");
    if (!floyd_warshall(n, edges, m, d)) {
        printf("negative cycle\n");
        return;
    }
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            if (d[i][j] == INF) printf("INF");
            else printf("%d", d[i][j]);
            if (j + 1 < n) printf(" ");
        }
        if (i + 1 < n) printf(" / ");
    }
    printf("\n");
}

int main(void) {
    /* A>B:3 A>D:7 B>C:1 C>D:2 D>A:6 */
    const struct Edge graph[] = { {0, 1, 3, 1}, {0, 3, 7, 1}, {1, 2, 1, 1}, {2, 3, 2, 1}, {3, 0, 6, 1} };
    report(4, graph, 5);

    /* A negative edge that is not part of a cycle is fine. */
    const struct Edge fine[] = { {0, 1, 1, 1}, {1, 2, -3, 1}, {2, 0, 3, 1} };
    report(3, fine, 3);

    /* Make the loop add up to -1 and the answer stops existing. */
    const struct Edge loop[] = { {0, 1, 1, 1}, {1, 2, -3, 1}, {2, 0, 1, 1} };
    report(3, loop, 3);

    /* Boundary cases: unreachable pairs stay INF, and a lone vertex has distance 0 to itself. */
    const struct Edge one_way[] = { {0, 1, 5, 1} };
    report(3, one_way, 1);
    report(1, one_way, 0);
    return EXIT_SUCCESS;
}
