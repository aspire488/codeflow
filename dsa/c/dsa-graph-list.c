#include <stdio.h>
#include <stdlib.h>

#define MAXV 8

/* One entry in a vertex's neighbour list. */
struct AdjNode {
    int to;
    int w;
    struct AdjNode *next;
};

struct Graph {
    int n;
    struct AdjNode *head[MAXV];
};

static void graph_init(struct Graph *g, int n) {
    g->n = n;
    for (int i = 0; i < MAXV; i++) g->head[i] = NULL;
}

/* Inserts keeping each list sorted by neighbour, so traversal order is predictable. */
static int add_arc(struct Graph *g, int from, int to, int w) {
    struct AdjNode *node = malloc(sizeof *node);
    if (node == NULL) return 0;
    node->to = to;
    node->w = w;
    struct AdjNode **link = &g->head[from];
    while (*link != NULL && (*link)->to < to) link = &(*link)->next;
    node->next = *link;
    *link = node;
    return 1;
}

/* An undirected edge is two arcs. If the second allocation fails the graph stays valid and freeable. */
static int add_edge(struct Graph *g, int u, int v, int w, int directed) {
    if (u < 0 || v < 0 || u >= g->n || v >= g->n) return 0;
    if (!add_arc(g, u, v, w)) return 0;
    if (!directed && !add_arc(g, v, u, w)) return 0;
    return 1;
}

static void free_graph(struct Graph *g) {
    for (int i = 0; i < g->n; i++) {
        struct AdjNode *walk = g->head[i];
        while (walk != NULL) {
            struct AdjNode *next = walk->next;
            free(walk);
            walk = next;
        }
        g->head[i] = NULL;
    }
}

static void print_lists(const struct Graph *g) {
    for (int u = 0; u < g->n; u++) {
        printf("%c:", 'A' + u);
        for (const struct AdjNode *walk = g->head[u]; walk != NULL; walk = walk->next) {
            printf(" %c(%d)", 'A' + walk->to, walk->w);
        }
        if (g->head[u] == NULL) printf(" none");
        printf("\n");
    }
}

/* Reads the lists back as a matrix, to show both representations hold the same graph. */
static void print_matrix(const struct Graph *g) {
    printf("Result: ");
    for (int r = 0; r < g->n; r++) {
        for (int c = 0; c < g->n; c++) {
            int w = 0;
            for (const struct AdjNode *walk = g->head[r]; walk != NULL; walk = walk->next) {
                if (walk->to == c) w = walk->w;
            }
            printf("%d%s", w, c + 1 < g->n ? " " : "");
        }
        if (r + 1 < g->n) printf(" / ");
    }
    printf("\n");
}

/* Visits every arc once: the cost is V + E, not V * V. */
static int count_arcs(const struct Graph *g) {
    int arcs = 0;
    for (int u = 0; u < g->n; u++) {
        for (const struct AdjNode *walk = g->head[u]; walk != NULL; walk = walk->next) arcs++;
    }
    return arcs;
}

int main(void) {
    struct Graph g;
    graph_init(&g, 4);
    int ok = add_edge(&g, 0, 1, 4, 0) && add_edge(&g, 0, 2, 2, 0) && add_edge(&g, 1, 2, 1, 0) && add_edge(&g, 2, 3, 3, 0);
    if (ok) {
        print_lists(&g);
        print_matrix(&g);
        printf("Arcs stored: %d (4 undirected edges, each stored twice)\n", count_arcs(&g));
    }

    /* Boundary case: a vertex number outside the graph is rejected before any allocation. */
    if (ok) printf("Edge to vertex 9: %s\n", add_edge(&g, 0, 9, 1, 0) ? "accepted" : "rejected");

    free_graph(&g);
    if (!ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
