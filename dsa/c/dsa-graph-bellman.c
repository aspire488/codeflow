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

/* Relaxes one directed arc u -> v. Returns 1 if v's distance improved. */
static int relax(int *dist, int u, int v, int w) {
    if (dist[u] != INF && dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        return 1;
    }
    return 0;
}

/* Returns 0 if a negative cycle is reachable from start (distances are then meaningless). */
static int bellman_ford(int n, const struct Edge *edges, int m, int start, int *dist) {
    for (int i = 0; i < n; i++) dist[i] = INF;
    dist[start] = 0;
    /* A shortest path has at most n - 1 edges, so n - 1 rounds are enough. */
    for (int round = 1; round <= n - 1; round++) {
        int changed = 0;
        for (int e = 0; e < m; e++) {
            changed |= relax(dist, edges[e].u, edges[e].v, edges[e].w);
            if (!edges[e].directed) changed |= relax(dist, edges[e].v, edges[e].u, edges[e].w);
        }
        if (!changed) return 1; /* nothing moved, so nothing ever will */
    }
    /* One more pass: any edge that still improves proves a negative cycle. */
    for (int e = 0; e < m; e++) {
        int a = dist[edges[e].u];
        int b = dist[edges[e].v];
        if (a != INF && a + edges[e].w < b) return 0;
        if (!edges[e].directed) {
            if (b != INF && b + edges[e].w < a) return 0;
        }
    }
    return 1;
}

static void report(int n, const struct Edge *edges, int m, int start) {
    int dist[MAXV];
    printf("Result: ");
    if (!bellman_ford(n, edges, m, start, dist)) {
        printf("negative cycle\n");
        return;
    }
    for (int v = 0; v < n; v++) {
        if (dist[v] == INF) printf("%c=INF%s", 'A' + v, v + 1 < n ? " " : "");
        else printf("%c=%d%s", 'A' + v, dist[v], v + 1 < n ? " " : "");
    }
    printf("\n");
}

int main(void) {
    /* A>B:4 A>C:5 B>C:-3 C>D:2 B>D:6 E>D:1. The negative edge B>C makes A-B-C cheaper than A-C. */
    const struct Edge graph[] = { {0, 1, 4, 1}, {0, 2, 5, 1}, {1, 2, -3, 1}, {2, 3, 2, 1}, {1, 3, 6, 1}, {4, 3, 1, 1} };
    report(5, graph, 6, 0);

    /* A>B:1 B>C:-3 C>A:1 adds up to -1 around the loop: every lap makes the total smaller. */
    const struct Edge loop[] = { {0, 1, 1, 1}, {1, 2, -3, 1}, {2, 0, 1, 1} };
    report(3, loop, 3, 0);

    /* The same kind of loop between C and D, but A cannot reach it, so A's distances are fine. */
    const struct Edge apart[] = { {0, 1, 1, 1}, {2, 3, -2, 1}, {3, 2, 1, 1} };
    report(4, apart, 3, 0);

    /* An undirected negative edge can be walked both ways, which is a negative cycle by itself. */
    const struct Edge both_ways[] = { {0, 1, -1, 0} };
    report(2, both_ways, 1, 0);
    return EXIT_SUCCESS;
}
