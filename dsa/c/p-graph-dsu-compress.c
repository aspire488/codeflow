#include <stdio.h>

static int hops;

static int find(int *parent, int x) {
    if (parent[x] != x) {
        hops++;
        parent[x] = find(parent, parent[x]);
    }
    return parent[x];
}

static void show(const int *parent) {
    for (int i = 0; i < 5; i++) printf("%d ", parent[i]);
    printf("\n");
}

int main(void) {
    /* A chain with no compression: 4 -> 3 -> 2 -> 1 -> 0. */
    int parent[5] = {0, 0, 1, 2, 3};
    show(parent);
    int root = find(parent, 4);
    printf("root %d after %d hops\n", root, hops);
    show(parent);
    hops = 0;
    find(parent, 4);
    printf("second find: %d hop\n", hops);
    return 0;
}
