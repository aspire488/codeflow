#include <stdio.h>
#include <stdlib.h>

struct Dsu {
    int n;
    int *parent;
    int *rank;   /* an upper bound on the height of the tree under each root */
    int sets;
};

struct Op {
    char kind;   /* 'U' union, 'F' find */
    int a;
    int b;
};

static void dsu_free(struct Dsu *d) {
    free(d->parent);
    free(d->rank);
    free(d);
}

/* Every element starts alone: its own parent, rank 0. Returns NULL if memory ran out. */
static struct Dsu *dsu_new(int n) {
    struct Dsu *d = malloc(sizeof *d);
    if (d == NULL) return NULL;
    d->n = n;
    d->sets = n;
    d->parent = malloc((size_t)n * sizeof *d->parent);
    d->rank = calloc((size_t)n, sizeof *d->rank);
    if (d->parent == NULL || d->rank == NULL) {
        dsu_free(d);
        return NULL;
    }
    for (int i = 0; i < n; i++) d->parent[i] = i;
    return d;
}

/* Finds the root, then points every element on the path directly at it. */
static int dsu_find(struct Dsu *d, int x) {
    if (d->parent[x] != x) d->parent[x] = dsu_find(d, d->parent[x]);
    return d->parent[x];
}

/* The lower-rank root goes under the higher one. Equal ranks: b's root goes under a's, and a's rank grows. */
static int dsu_union(struct Dsu *d, int a, int b) {
    int ra = dsu_find(d, a);
    int rb = dsu_find(d, b);
    if (ra == rb) return 0;
    if (d->rank[ra] < d->rank[rb]) { int t = ra; ra = rb; rb = t; }
    d->parent[rb] = ra;
    if (d->rank[ra] == d->rank[rb]) d->rank[ra]++;
    d->sets--;
    return 1;
}

static void print_state(const struct Dsu *d) {
    printf("parent=");
    for (int i = 0; i < d->n; i++) printf("%d%s", d->parent[i], i + 1 < d->n ? " " : "");
    printf(" rank=");
    for (int i = 0; i < d->n; i++) printf("%d%s", d->rank[i], i + 1 < d->n ? " " : "");
    printf(" sets=%d\n", d->sets);
}

static int run_ops(int n, const struct Op *ops, int count) {
    struct Dsu *d = dsu_new(n);
    if (d == NULL) return 0;
    for (int i = 0; i < count; i++) {
        if (ops[i].kind == 'U') {
            int merged = dsu_union(d, ops[i].a, ops[i].b);
            printf("union(%d, %d): %s\n", ops[i].a, ops[i].b, merged ? "merged" : "already together");
        } else {
            printf("find(%d) = %d\n", ops[i].a, dsu_find(d, ops[i].a));
        }
    }
    printf("Result: ");
    print_state(d);
    dsu_free(d);
    return 1;
}

int main(void) {
    const struct Op first[] = { {'U', 0, 1}, {'U', 2, 3}, {'U', 1, 3}, {'F', 3, 0}, {'U', 4, 5} };
    int ok = run_ops(6, first, 5);

    /* Boundary cases: joining two elements that are already together, and a chain built the unlucky way. */
    const struct Op repeat[] = { {'U', 0, 1}, {'U', 1, 0}, {'U', 2, 3}, {'U', 3, 4}, {'F', 4, 0}, {'U', 0, 4} };
    ok = ok && run_ops(5, repeat, 6);

    if (!ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
