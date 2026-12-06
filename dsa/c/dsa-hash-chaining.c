#include <stdio.h>
#include <stdlib.h>

struct Node {
    int key;
    struct Node *next;
};

struct Table {
    struct Node **bucket; /* bucket[i] is the head of chain i, or NULL */
    int size;
    int count;
};

struct Op {
    char kind; /* 'i' insert, 's' search, 'd' delete */
    int key;
};

static int table_init(struct Table *t, int size) {
    t->bucket = calloc((size_t)size, sizeof *t->bucket);
    if (t->bucket == NULL) return 0;
    t->size = size;
    t->count = 0;
    return 1;
}

/* Frees every node of every chain, then the bucket array. */
static void table_free(struct Table *t) {
    for (int i = 0; i < t->size; i++) {
        struct Node *walk = t->bucket[i];
        while (walk != NULL) {
            struct Node *next = walk->next;
            free(walk);
            walk = next;
        }
    }
    free(t->bucket);
}

/* The address of the link that points at key (or at the NULL that ends the chain). */
static struct Node **find_link(struct Table *t, int key) {
    struct Node **link = &t->bucket[key % t->size];
    while (*link != NULL && (*link)->key != key) link = &(*link)->next;
    return link;
}

/* Returns 1 inserted, 0 duplicate, -1 out of memory. New keys go at the end of the chain. */
static int table_insert(struct Table *t, int key) {
    struct Node **link = find_link(t, key);
    if (*link != NULL) return 0;
    struct Node *node = malloc(sizeof *node);
    if (node == NULL) return -1;
    node->key = key;
    node->next = NULL;
    *link = node;
    t->count++;
    return 1;
}

static int table_delete(struct Table *t, int key) {
    struct Node **link = find_link(t, key);
    if (*link == NULL) return 0;
    struct Node *dead = *link;
    *link = dead->next; /* unlink first, then free */
    free(dead);
    t->count--;
    return 1;
}

static void print_table(const struct Table *t) {
    for (int i = 0; i < t->size; i++) {
        if (i > 0) printf(" ");
        if (t->bucket[i] == NULL) printf("-");
        for (const struct Node *walk = t->bucket[i]; walk != NULL; walk = walk->next) {
            printf("%d%s", walk->key, walk->next ? "," : "");
        }
    }
    printf("\n");
}

/* Returns 0 if memory ran out, 1 otherwise. */
static int run_script(struct Table *t, const struct Op *ops, int n) {
    for (int k = 0; k < n; k++) {
        int key = ops[k].key;
        if (ops[k].kind == 'i') {
            int r = table_insert(t, key);
            if (r < 0) return 0;
            printf("insert %d -> %s (bucket %d)\n", key, r ? "added" : "already present", key % t->size);
        } else if (ops[k].kind == 's') {
            printf("search %d -> %s\n", key, *find_link(t, key) ? "found" : "not found");
        } else {
            printf("delete %d -> %s\n", key, table_delete(t, key) ? "unlinked" : "not present");
        }
    }
    return 1;
}

static int demo(int size, const struct Op *ops, int n, const char *title) {
    struct Table t;
    if (!table_init(&t, size)) return 0;
    printf("%s\n", title);
    int ok = run_script(&t, ops, n);
    if (ok) {
        printf("Load factor: %d/%d\n", t.count, t.size);
        printf("Result: ");
        print_table(&t);
    }
    table_free(&t);
    return ok;
}

int main(void) {
    const struct Op ops[] = {{'i', 12}, {'i', 22}, {'i', 7}, {'i', 8}, {'s', 22}, {'d', 12}, {'s', 12}};
    /* Boundary cases: duplicate insert, deleting a missing key, load factor above 1. */
    const struct Op crowded[] = {{'i', 3}, {'i', 3}, {'d', 9}, {'i', 6}, {'i', 9}, {'i', 12}, {'i', 1}, {'i', 2}};
    int ok = demo(5, ops, 7, "Table of 5 buckets:");
    ok = ok && demo(3, crowded, 8, "Table of 3 buckets, more keys than buckets:");
    if (!ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
