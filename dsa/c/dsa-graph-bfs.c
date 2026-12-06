#include <stdio.h>
#include <stdlib.h>

#define MAXV 8

struct Edge {
    int u;
    int v;
};

struct Graph {
    int n;
    int adj[MAXV][MAXV]; /* adj[u][v] == 1 when there is an edge u - v */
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

/* Fills order[] with the visit order and level[] with the edge count from start (-1 if unreached).
   Returns how many vertices were visited, or -1 if the queue could not be allocated. */
static int bfs(const struct Graph *g, int start, int *order, int *level) {
    int *queue = malloc((size_t)g->n * sizeof *queue);
    int *seen = calloc((size_t)g->n, sizeof *seen);
    if (queue == NULL || seen == NULL) {
        free(queue);
        free(seen);
        return -1;
    }
    for (int i = 0; i < g->n; i++) level[i] = -1;
    int front = 0;
    int back = 0;
    int visited = 0;
    queue[back++] = start;
    seen[start] = 1; /* mark when queued, so a vertex can never be queued twice */
    level[start] = 0;
    while (front < back) {
        int u = queue[front++];
        order[visited++] = u;
        for (int v = 0; v < g->n; v++) {
            if (g->adj[u][v] && !seen[v]) {
                seen[v] = 1;
                level[v] = level[u] + 1;
                queue[back++] = v;
            }
        }
    }
    free(queue);
    free(seen);
    return visited;
}

static int report(const struct Graph *g, int start) {
    int order[MAXV];
    int level[MAXV];
    int count = bfs(g, start, order, level);
    if (count < 0) return 0;
    printf("Result: ");
    for (int i = 0; i < count; i++) printf("%c%s", 'A' + order[i], i + 1 < count ? " " : "");
    printf("\n");
    printf("Distance in edges from %c:", 'A' + start);
    for (int v = 0; v < g->n; v++) {
        if (level[v] < 0) printf(" %c=unreached", 'A' + v);
        else printf(" %c=%d", 'A' + v, level[v]);
    }
    printf("\n");
    return 1;
}

int main(void) {
    /* A-B, A-C, B-D, C-D, D-E, and F on its own. */
    const struct Edge edges[] = { {0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4} };
    struct Graph g;
    build(&g, 6, edges, 5);
    int ok = report(&g, 0);
    ok = ok && report(&g, 3);

    /* Boundary cases: starting on the isolated vertex, and a graph with one vertex. */
    ok = ok && report(&g, 5);
    struct Graph single;
    build(&single, 1, edges, 0);
    ok = ok && report(&single, 0);

    if (!ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
