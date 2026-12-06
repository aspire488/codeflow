#include <stdio.h>
#include <stdlib.h>

/* A general tree: a node may have any number of children.
   Each node stores only its first child and its next sibling. */
struct GNode {
    char name;
    struct GNode *first_child;
    struct GNode *next_sibling;
};

/* Allocates a node and appends it after the parent's existing children.
   Pass parent == NULL to create the root. Returns NULL if memory ran out. */
static struct GNode *add_child(struct GNode *parent, char name) {
    struct GNode *node = malloc(sizeof *node);
    if (node == NULL) return NULL;
    node->name = name;
    node->first_child = NULL;
    node->next_sibling = NULL;
    if (parent != NULL) {
        struct GNode **slot = &parent->first_child;
        while (*slot != NULL) slot = &(*slot)->next_sibling;
        *slot = node;
    }
    return node;
}

static void free_tree(struct GNode *node) {
    while (node != NULL) {
        struct GNode *next = node->next_sibling;
        free_tree(node->first_child);
        free(node);
        node = next;
    }
}

/* Degree = number of children of this node. */
static int degree(const struct GNode *node) {
    int count = 0;
    for (const struct GNode *c = node->first_child; c != NULL; c = c->next_sibling) count++;
    return count;
}

/* Height = edges on the longest path down to a leaf. A leaf has height 0. */
static int height(const struct GNode *node) {
    int best = 0;
    for (const struct GNode *c = node->first_child; c != NULL; c = c->next_sibling) {
        int h = height(c) + 1;
        if (h > best) best = h;
    }
    return best;
}

/* Depth = edges from the root down to this node, so the root has depth 0. */
static void print_node(const struct GNode *node, int depth) {
    printf("%c depth=%d height=%d degree=%d%s\n", node->name, depth, height(node), degree(node),
           node->first_child == NULL ? " leaf" : "");
    for (const struct GNode *c = node->first_child; c != NULL; c = c->next_sibling) print_node(c, depth + 1);
}

/* A binary tree stored in an array: node i has children 2i+1 and 2i+2.
   -1 marks a missing node. */
#define NIL (-1)

static void print_array_node(const int *a, int n, int i) {
    int parent = (i - 1) / 2;
    int left = 2 * i + 1;
    int right = 2 * i + 2;
    printf("index %d value %d", i, a[i]);
    if (i > 0) printf(" parent index %d", parent);
    if (left < n && a[left] != NIL) printf(" left index %d", left);
    if (right < n && a[right] != NIL) printf(" right index %d", right);
    printf("\n");
}

static void preorder(const int *a, int n, int i, int *first) {
    if (i >= n || a[i] == NIL) return;
    printf("%s%d", *first ? "" : " ", a[i]);
    *first = 0;
    preorder(a, n, 2 * i + 1, first);
    preorder(a, n, 2 * i + 2, first);
}

int main(void) {
    static const char names[] = "ABCDEFG";
    static const int parent_of[] = {-1, 0, 0, 0, 1, 1, 3};
    struct GNode *nodes[7] = {NULL};
    int ok = 1;

    for (int i = 0; i < 7 && ok; i++) {
        nodes[i] = add_child(i == 0 ? NULL : nodes[parent_of[i]], names[i]);
        if (nodes[i] == NULL) ok = 0;
    }
    if (ok) {
        printf("General tree (first child, next sibling):\n");
        print_node(nodes[0], 0);
        printf("Tree height: %d\n", height(nodes[0]));
    }
    free_tree(nodes[0]);

    /* The same idea as an array, for a binary tree. */
    int a[] = {1, 2, 3, 4, 5, NIL, 6};
    int n = (int)(sizeof a / sizeof a[0]);
    printf("Array representation:\n");
    for (int i = 0; i < n; i++) {
        if (a[i] != NIL) print_array_node(a, n, i);
    }
    int first = 1;
    printf("Result: ");
    preorder(a, n, 0, &first);
    printf("\n");

    if (!ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
