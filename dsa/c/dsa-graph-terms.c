#include <stdio.h>
#include <stdlib.h>

#define MAXV 8

/* An edge joins vertex u to vertex v. For a directed graph it means u -> v. */
struct Edge {
    int u;
    int v;
    int w; /* weight; 1 when the graph is unweighted */
};

/* Undirected: degree counts every edge that touches the vertex. */
static void degrees(int n, const struct Edge *edges, int m, int *deg) {
    for (int i = 0; i < n; i++) deg[i] = 0;
    for (int e = 0; e < m; e++) {
        deg[edges[e].u]++;
        deg[edges[e].v]++;
    }
}

/* Directed: out-degree leaves the vertex, in-degree arrives at it. */
static void directed_degrees(int n, const struct Edge *edges, int m, int *in, int *out) {
    for (int i = 0; i < n; i++) in[i] = out[i] = 0;
    for (int e = 0; e < m; e++) {
        out[edges[e].u]++;
        in[edges[e].v]++;
    }
}

/* Labels every vertex with the smallest vertex number it can reach, then counts distinct labels. */
static int count_components(int n, const struct Edge *edges, int m) {
    int label[MAXV];
    for (int i = 0; i < n; i++) label[i] = i;
    int changed = 1;
    while (changed) {
        changed = 0;
        for (int e = 0; e < m; e++) {
            int low = label[edges[e].u] < label[edges[e].v] ? label[edges[e].u] : label[edges[e].v];
            if (label[edges[e].u] != low) { label[edges[e].u] = low; changed = 1; }
            if (label[edges[e].v] != low) { label[edges[e].v] = low; changed = 1; }
        }
    }
    int count = 0;
    for (int i = 0; i < n; i++) {
        if (label[i] == i) count++;
    }
    return count;
}

static int total_weight(const struct Edge *edges, int m) {
    int sum = 0;
    for (int e = 0; e < m; e++) sum += edges[e].w;
    return sum;
}

int main(void) {
    /* Undirected, unweighted: A-B, B-C, C-A form a triangle; D-E is a pair; F is alone. */
    const struct Edge plain[] = { {0, 1, 1}, {1, 2, 1}, {2, 0, 1}, {3, 4, 1} };
    const int n = 6;
    const int m = 4;
    int deg[MAXV];
    degrees(n, plain, m, deg);
    printf("Undirected graph: %d vertices, %d edges\n", n, m);
    for (int i = 0; i < n; i++) printf("degree of %c = %d\n", 'A' + i, deg[i]);

    int parts = count_components(n, plain, m);
    printf("Components: %d, so the graph is %s\n", parts, parts == 1 ? "connected" : "disconnected");
    /* A graph with V vertices and c components is a forest only if it has exactly V - c edges. */
    printf("Acyclic: %s\n", m == n - parts ? "yes" : "no");

    /* Directed: A -> B -> C -> A is a cycle, and edges only go one way. */
    const struct Edge arrows[] = { {0, 1, 1}, {1, 2, 1}, {2, 0, 1}, {2, 3, 1} };
    int in[MAXV];
    int out[MAXV];
    directed_degrees(4, arrows, 4, in, out);
    for (int i = 0; i < 4; i++) printf("%c: in %d, out %d\n", 'A' + i, in[i], out[i]);

    /* Weighted: the same shape with a cost on every edge. */
    const struct Edge costs[] = { {0, 1, 4}, {0, 2, 2}, {1, 2, 1}, {2, 3, 3} };
    printf("Weighted graph, sum of all edge weights = %d\n", total_weight(costs, 4));

    /* The boundary case: a graph with no edges still has vertices, each its own component. */
    int lonely = count_components(3, plain, 0);
    printf("Three vertices, no edges: %d components\n", lonely);
    return EXIT_SUCCESS;
}
