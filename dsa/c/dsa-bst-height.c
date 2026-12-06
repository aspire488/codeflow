#include <stdio.h>
#include <stdlib.h>

struct Node {
    int value;
    struct Node *left;
    struct Node *right;
};

static int bst_insert(struct Node **root, int value) {
    struct Node **link = root;
    while (*link != NULL) {
        if (value == (*link)->value) return 1;
        link = value < (*link)->value ? &(*link)->left : &(*link)->right;
    }
    struct Node *node = malloc(sizeof *node);
    if (node == NULL) return 0;
    node->value = value;
    node->left = NULL;
    node->right = NULL;
    *link = node;
    return 1;
}

static void free_tree(struct Node *node) {
    if (node == NULL) return;
    free_tree(node->left);
    free_tree(node->right);
    free(node);
}

/* Height in edges: empty tree -1, single node 0. Postorder, because a node's
   height needs both children's heights first. */
static int height(const struct Node *node) {
    if (node == NULL) return -1;
    int l = height(node->left);
    int r = height(node->right);
    return 1 + (l > r ? l : r);
}

static void walk(const struct Node *node, int order, int *first) {
    if (node == NULL) return;
    if (order == 0) {
        printf("%s%d", *first ? "" : " ", node->value);
        *first = 0;
    }
    walk(node->left, order, first);
    if (order == 1) {
        printf("%s%d", *first ? "" : " ", node->value);
        *first = 0;
    }
    walk(node->right, order, first);
    if (order == 2) {
        printf("%s%d", *first ? "" : " ", node->value);
        *first = 0;
    }
}

static int build(struct Node **root, const int *values, int n) {
    for (int i = 0; i < n; i++) {
        if (!bst_insert(root, values[i])) return 0;
    }
    return 1;
}

int main(void) {
    static const int balanced[] = {50, 30, 70, 20, 40, 60, 80};
    static const int sorted[] = {10, 20, 30, 40, 50};
    struct Node *a = NULL;
    struct Node *b = NULL;
    int ok = build(&a, balanced, 7);

    if (ok) {
        const char *names[] = {"Preorder", "Inorder", "Postorder"};
        for (int order = 0; order < 3; order++) {
            int first = 1;
            printf("%s: ", names[order]);
            walk(a, order, &first);
            printf("\n");
        }
        int first = 1;
        printf("Inorder of a BST is sorted\nResult: ");
        walk(a, 1, &first);
        printf("\nHeight of the balanced insertion order\nResult: height %d\n", height(a));
    }
    int ok_b = build(&b, sorted, 5);
    if (ok_b) printf("Height after inserting 10 20 30 40 50 in order\nResult: height %d\n", height(b));
    free_tree(a);
    free_tree(b);

    printf("Height of an empty tree: %d\n", height(NULL));

    if (!ok || !ok_b) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
