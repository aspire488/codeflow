#include <stdio.h>
#include <stdlib.h>

struct Node {
    int value;
    struct Node *left;
    struct Node *right;
};

static struct Node *make_node(int value) {
    struct Node *node = malloc(sizeof *node);
    if (node != NULL) {
        node->value = value;
        node->left = NULL;
        node->right = NULL;
    }
    return node;
}

/* Walks down to the empty slot where value belongs. link always points at the
   pointer we may need to overwrite: the root, or some node's left or right.
   Returns 1 if inserted, 0 for a duplicate (ignored), -1 if out of memory. */
static int bst_insert(struct Node **root, int value) {
    struct Node **link = root;
    while (*link != NULL) {
        if (value == (*link)->value) return 0;
        link = value < (*link)->value ? &(*link)->left : &(*link)->right;
    }
    struct Node *node = make_node(value);
    if (node == NULL) return -1;
    *link = node;
    return 1;
}

/* Returns the node holding value and stores its depth, or NULL if absent. */
static struct Node *bst_search(struct Node *root, int value, int *depth) {
    int d = 0;
    for (struct Node *walk = root; walk != NULL; d++) {
        if (value == walk->value) {
            *depth = d;
            return walk;
        }
        walk = value < walk->value ? walk->left : walk->right;
    }
    return NULL;
}

static struct Node *bst_min(struct Node *root) {
    if (root == NULL) return NULL;
    while (root->left != NULL) root = root->left;
    return root;
}

static struct Node *bst_max(struct Node *root) {
    if (root == NULL) return NULL;
    while (root->right != NULL) root = root->right;
    return root;
}

static void print_inorder(const struct Node *node, int *first) {
    if (node == NULL) return;
    print_inorder(node->left, first);
    printf("%s%d", *first ? "" : " ", node->value);
    *first = 0;
    print_inorder(node->right, first);
}

static void free_tree(struct Node *node) {
    if (node == NULL) return;
    free_tree(node->left);
    free_tree(node->right);
    free(node);
}

static void print_tree(const char *prefix, const struct Node *root) {
    int first = 1;
    printf("%s", prefix);
    print_inorder(root, &first);
    printf("\n");
}

int main(void) {
    static const int values[] = {50, 30, 70, 20, 40, 60, 80};
    struct Node *root = NULL;
    int ok = 1;

    for (int i = 0; i < 7 && ok; i++) ok = bst_insert(&root, values[i]) >= 0;
    if (ok) print_tree("Built from 50 30 70 20 40 60 80, inorder: ", root);

    /* Insert 45: 50 -> 30 -> 40 -> right slot of 40. */
    ok = ok && bst_insert(&root, 45) == 1;
    if (ok) {
        printf("Insert 45\n");
        print_tree("Result: ", root);
    }
    int dup = ok ? bst_insert(&root, 40) : -1;
    if (dup == 0) printf("Insert 40 again: duplicate ignored\n");

    int depth = 0;
    struct Node *hit = bst_search(root, 60, &depth);
    if (ok) {
        if (hit != NULL) printf("Search 60\nResult: found at depth %d\n", depth);
        hit = bst_search(root, 65, &depth);
        printf("Search 65\n");
        printf("Result: %s\n", hit != NULL ? "found" : "not found");
    }

    if (ok) {
        printf("Minimum and maximum\nResult: min %d max %d\n", bst_min(root)->value, bst_max(root)->value);
    }
    free_tree(root);

    /* Boundary cases: an empty tree has no minimum, and a single node is both. */
    printf("Empty tree minimum: %s\n", bst_min(NULL) == NULL ? "none" : "?");
    struct Node *one = NULL;
    int single_ok = bst_insert(&one, 7) == 1;
    if (single_ok) printf("Single node: min %d max %d\n", bst_min(one)->value, bst_max(one)->value);
    free_tree(one);

    if (!ok || !single_ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
