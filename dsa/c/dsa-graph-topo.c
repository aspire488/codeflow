#include <stdio.h>
#include <stdlib.h>

#define MAXV 8

struct Edge {
    int from;
    int to;
};

/* Kahn's algorithm. Writes the order into order[] and returns how many vertices it placed,
   or -1 if the queue could not be allocated. Fewer than n placed means a cycle. */
static int topo_sort(int n, const struct Edge *edges, int m, int *order) {
    int adj[MAXV][MAXV] = {{0}};
    int indegree[MAXV] = {0};
    for (int e = 0; e < m; e++) {
        adj[edges[e].from][edges[e].to] = 1;
        indegree[edges[e].to]++;
    }
    int *queue = malloc((size_t)n * sizeof *queue);
    if (queue == NULL) return -1;
    int front = 0;
    int back = 0;
    for (int v = 0; v < n; v++) {
        if (indegree[v] == 0) queue[back++] = v;
    }
    int placed = 0;
    while (front < back) {
        int u = queue[front++];
        order[placed++] = u;
        for (int v = 0; v < n; v++) {
            if (adj[u][v] && --indegree[v] == 0) queue[back++] = v;
        }
    }
    free(queue);
    return placed;
}

static int report(int n, const struct Edge *edges, int m) {
    int order[MAXV];
    int placed = topo_sort(n, edges, m, order);
    if (placed < 0) return 0;
    printf("Result: ");
    if (placed < n) {
        printf("no order (cycle)\n");
        return 1;
    }
    for (int i = 0; i < n; i++) printf("%c%s", 'A' + order[i], i + 1 < n ? " " : "");
    printf("\n");
    return 1;
}

int main(void) {
    /* A>C, B>C, C>D, B>E, E>D */
    const struct Edge tasks[] = { {0, 2}, {1, 2}, {2, 3}, {1, 4}, {4, 3} };
    int ok = report(5, tasks, 5);

    /* A cycle A>B>C>A, with D hanging off it: nothing can go first. */
    const struct Edge loop[] = { {0, 1}, {1, 2}, {2, 0}, {2, 3} };
    ok = ok && report(4, loop, 4);

    /* Boundary cases: no edges (any order is valid) and a single vertex. */
    ok = ok && report(3, tasks, 0);
    ok = ok && report(1, tasks, 0);

    if (!ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
