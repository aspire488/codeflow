#include <limits.h>
#include <stdio.h>
#include <stdlib.h>

#define NIL (-1)

struct Node {
    int value;
    struct Node *left;
    struct Node *right;
};

static struct Node *build_level(const int *a, int n, int i, int *ok) {
    if (i >= n || a[i] == NIL) return NULL;
    struct Node *node = malloc(sizeof *node);
    if (node == NULL) {
        *ok = 0;
        return NULL;
    }
    node->value = a[i];
    node->left = build_level(a, n, 2 * i + 1, ok);
    node->right = build_level(a, n, 2 * i + 2, ok);
    return node;
}

static void free_tree(struct Node *node) {
    if (node == NULL) return;
    free_tree(node->left);
    free_tree(node->right);
    free(node);
}

/* WRONG: only compares a node with its direct children. */
static int local_check(const struct Node *node) {
    if (node == NULL) return 1;
    if (node->left != NULL && node->left->value >= node->value) return 0;
    if (node->right != NULL && node->right->value <= node->value) return 0;
    return local_check(node->left) && local_check(node->right);
}

/* RIGHT: every value must lie strictly between lo and hi, the limits set by all
   of its ancestors. Going left lowers hi to the parent; going right raises lo.
   Strict bounds also reject duplicates, which this BST does not allow. */
static int in_bounds(const struct Node *node, long lo, long hi) {
    if (node == NULL) return 1;
    if (node->value <= lo || node->value >= hi) return 0;
    return in_bounds(node->left, lo, node->value) && in_bounds(node->right, node->value, hi);
}

static int is_bst(const struct Node *root) {
    return in_bounds(root, LONG_MIN, LONG_MAX);
}

static int report(const char *label, const int *a, int n) {
    int ok = 1;
    struct Node *root = build_level(a, n, 0, &ok);
    if (ok) {
        printf("%s: neighbour check %s, bounds check %s\n", label, local_check(root) ? "passes" : "fails",
               is_bst(root) ? "passes" : "fails");
        printf("Result: %s\n", is_bst(root) ? "valid" : "invalid");
    }
    free_tree(root);
    return ok;
}

int main(void) {
    /* 6 sits in the right subtree of 10, yet it is the left child of 15. 6 < 15 looks fine locally. */
    const int sneaky[] = {10, 5, 15, NIL, NIL, 6, 20};
    const int good[] = {10, 5, 15, NIL, NIL, 12, 20};
    const int dup[] = {10, 10};
    int ok = report("sneaky", sneaky, 7);

    ok = report("good", good, 7) && ok;
    ok = report("duplicate", dup, 2) && ok;
    printf("Empty tree is valid: %s\n", is_bst(NULL) ? "yes" : "no");

    if (!ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
