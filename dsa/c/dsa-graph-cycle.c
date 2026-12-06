#include <stdio.h>
#include <stdlib.h>

#define MAXV 8

struct Edge {
    int u;
    int v;
};

struct Search {
    int n;
    int directed;
    int adj[MAXV][MAXV];
    int state[MAXV];     /* 0 unvisited, 1 on the current path, 2 finished */
    int path[MAXV];
    int depth;
    int cycle[MAXV + 1];
    int cycle_len;
};

static void build(struct Search *s, int n, const struct Edge *edges, int m, int directed) {
    s->n = n;
    s->directed = directed;
    s->depth = 0;
    s->cycle_len = 0;
    for (int r = 0; r < MAXV; r++) {
        s->state[r] = 0;
        for (int c = 0; c < MAXV; c++) s->adj[r][c] = 0;
    }
    for (int e = 0; e < m; e++) {
        s->adj[edges[e].u][edges[e].v] = 1;
        if (!directed) s->adj[edges[e].v][edges[e].u] = 1;
    }
}

/* Records the cycle: the path from v down to u, then back to v. */
static void close_cycle(struct Search *s, int v) {
    int from = 0;
    while (s->path[from] != v) from++;
    for (int i = from; i < s->depth; i++) s->cycle[s->cycle_len++] = s->path[i];
    s->cycle[s->cycle_len++] = v;
}

/* Returns 1 as soon as a cycle is found. parent is only meaningful for undirected graphs. */
static int dfs(struct Search *s, int u, int parent) {
    s->state[u] = 1;
    s->path[s->depth++] = u;
    for (int v = 0; v < s->n; v++) {
        if (!s->adj[u][v]) continue;
        if (s->directed ? s->state[v] == 1 : (s->state[v] != 0 && v != parent)) {
            close_cycle(s, v);
            return 1;
        }
        if (s->state[v] == 0 && dfs(s, v, u)) return 1;
    }
    s->depth--;
    s->state[u] = 2;
    return 0;
}

static void detect(int n, const struct Edge *edges, int m, int directed) {
    struct Search s;
    build(&s, n, edges, m, directed);
    int found = 0;
    for (int start = 0; start < n && !found; start++) {
        if (s.state[start] == 0) found = dfs(&s, start, -1);
    }
    printf("Result: ");
    if (!found) {
        printf("no cycle\n");
        return;
    }
    printf("cycle");
    for (int i = 0; i < s.cycle_len; i++) printf(" %c", 'A' + s.cycle[i]);
    printf("\n");
}

int main(void) {
    /* Undirected. A-B, B-C, C-A, C-D has a triangle. */
    const struct Edge triangle[] = { {0, 1}, {1, 2}, {2, 0}, {2, 3} };
    detect(4, triangle, 4, 0);
    /* A path has no cycle. */
    const struct Edge path[] = { {0, 1}, {1, 2}, {2, 3} };
    detect(4, path, 3, 0);
    /* Two routes from A to D make a cycle when undirected. */
    const struct Edge diamond[] = { {0, 1}, {0, 2}, {1, 3}, {2, 3} };
    detect(4, diamond, 4, 0);
    /* The same four edges, directed: both routes point the same way, so there is no cycle. */
    detect(4, diamond, 4, 1);
    /* Directed cycle A -> B -> C -> A. */
    const struct Edge ring[] = { {0, 1}, {1, 2}, {2, 0} };
    detect(3, ring, 3, 1);
    /* Boundary cases: two vertices pointing at each other, and a graph with no edges. */
    const struct Edge pair[] = { {0, 1}, {1, 0} };
    detect(2, pair, 2, 1);
    detect(3, ring, 0, 0);
    return EXIT_SUCCESS;
}
