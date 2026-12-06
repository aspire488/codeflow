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

struct Search {
    int seen[MAXV];
    int order[MAXV];    /* the order vertices were first reached */
    int finish[MAXV];   /* the order their calls returned */
    int visited;
    int finished;
    int max_depth;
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

/* The call stack is the stack: each recursive call is one frame, and returning is backtracking. */
static void dfs(const struct Graph *g, struct Search *s, int u, int depth) {
    s->seen[u] = 1;
    s->order[s->visited++] = u;
    if (depth > s->max_depth) s->max_depth = depth;
    for (int v = 0; v < g->n; v++) {
        if (g->adj[u][v] && !s->seen[v]) dfs(g, s, v, depth + 1);
    }
    s->finish[s->finished++] = u;
}

static void report(const struct Graph *g, int start) {
    struct Search s = { {0}, {0}, {0}, 0, 0, 0 };
    dfs(g, &s, start, 1);
    printf("Result: ");
    for (int i = 0; i < s.visited; i++) printf("%c%s", 'A' + s.order[i], i + 1 < s.visited ? " " : "");
    printf("\n");
    printf("Finish order:");
    for (int i = 0; i < s.finished; i++) printf(" %c", 'A' + s.finish[i]);
    printf("\n");
    printf("Deepest call stack: %d frames\n", s.max_depth);
    for (int v = 0; v < g->n; v++) {
        if (!s.seen[v]) printf("%c was not reached\n", 'A' + v);
    }
}

int main(void) {
    /* A-B, A-C, B-D, C-D, D-E, and F on its own. */
    const struct Edge edges[] = { {0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4} };
    struct Graph g;
    build(&g, 6, edges, 5);
    report(&g, 0);

    /* A long path is the worst case for the stack: depth equals the number of vertices. */
    const struct Edge chain[] = { {0, 1}, {1, 2}, {2, 3}, {3, 4}, {4, 5} };
    struct Graph line;
    build(&line, 6, chain, 5);
    report(&line, 0);

    /* Boundary case: one vertex, no edges. */
    struct Graph single;
    build(&single, 1, chain, 0);
    report(&single, 0);
    return EXIT_SUCCESS;
}
