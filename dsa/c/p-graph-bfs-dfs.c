#include <stdio.h>

/* Edges: 0-1, 0-2, 1-3, 2-3. Neighbours are always tried in increasing order. */
static const int adj[4][4] = {
    {0, 1, 1, 0},
    {1, 0, 0, 1},
    {1, 0, 0, 1},
    {0, 1, 1, 0}
};

static void dfs(int u, int *seen) {
    seen[u] = 1;
    printf("%d ", u);
    for (int v = 0; v < 4; v++) {
        if (adj[u][v] && !seen[v]) dfs(v, seen);
    }
}

int main(void) {
    int queue[4];
    int seen[4] = {0};
    int front = 0;
    int back = 0;
    queue[back++] = 0;
    seen[0] = 1;
    printf("BFS: ");
    while (front < back) {
        int u = queue[front++];
        printf("%d ", u);
        for (int v = 0; v < 4; v++) {
            if (adj[u][v] && !seen[v]) {
                seen[v] = 1;
                queue[back++] = v;
            }
        }
    }
    printf("\nDFS: ");
    int seen2[4] = {0};
    dfs(0, seen2);
    printf("\n");
    return 0;
}
