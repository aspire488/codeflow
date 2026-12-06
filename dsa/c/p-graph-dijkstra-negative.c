#include <stdio.h>

#define N 3
#define INF 1000000

/* Directed edges: 0 -> 1 costs 2, 0 -> 2 costs 3, 2 -> 1 costs -2. */
static const int w[N][N] = {
    {0, 2, 3},
    {0, 0, 0},
    {0, -2, 0}
};
static const int has[N][N] = {
    {0, 1, 1},
    {0, 0, 0},
    {0, 1, 0}
};

int main(void) {
    int dist[N] = {0, INF, INF};
    int done[N] = {0};
    for (int round = 0; round < N; round++) {
        int u = -1;
        for (int i = 0; i < N; i++) {
            if (!done[i] && dist[i] != INF && (u == -1 || dist[i] < dist[u])) u = i;
        }
        if (u == -1) break;
        done[u] = 1;
        for (int v = 0; v < N; v++) {
            if (has[u][v] && !done[v] && dist[u] + w[u][v] < dist[v]) dist[v] = dist[u] + w[u][v];
        }
    }
    printf("Dijkstra:     %d %d %d\n", dist[0], dist[1], dist[2]);

    int bf[N] = {0, INF, INF};
    for (int round = 0; round < N - 1; round++) {
        for (int u = 0; u < N; u++) {
            for (int v = 0; v < N; v++) {
                if (has[u][v] && bf[u] != INF && bf[u] + w[u][v] < bf[v]) bf[v] = bf[u] + w[u][v];
            }
        }
    }
    printf("Bellman-Ford: %d %d %d\n", bf[0], bf[1], bf[2]);
    return 0;
}
