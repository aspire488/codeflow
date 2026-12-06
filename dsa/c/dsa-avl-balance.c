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

/* Height in edges: empty -1, leaf 0. */
static int height(const struct Node *node) {
    if (node == NULL) return -1;
    int l = height(node->left);
    int r = height(node->right);
    return 1 + (l > r ? l : r);
}

/* Balance factor = height(left) - height(right). AVL allows -1, 0 or +1. */
static int balance(const struct Node *node) {
    return node == NULL ? 0 : height(node->left) - height(node->right);
}

/* Prints each node's balance factor, children before parents, and returns the first
   node (deepest first) that is out of balance, or NULL if there is none. */
static const struct Node *scan(const struct Node *node) {
    if (node == NULL) return NULL;
    const struct Node *bad = scan(node->left);
    if (bad == NULL) bad = scan(node->right);
    printf("  node %d: height %d, balance factor %+d\n", node->value, height(node), balance(node));
    if (bad == NULL && (balance(node) > 1 || balance(node) < -1)) bad = node;
    return bad;
}

/* Which of the four cases is it? Look at the heavy child's own balance factor. */
static const char *classify(const struct Node *z) {
    if (balance(z) > 1) return balance(z->left) >= 0 ? "LL" : "LR";
    return balance(z->right) <= 0 ? "RR" : "RL";
}

static int examine(const char *label, const int *a, int n) {
    int ok = 1;
    struct Node *root = build_level(a, n, 0, &ok);
    if (ok) {
        printf("Tree %s:\n", label);
        const struct Node *bad = scan(root);
        if (bad == NULL) {
            printf("  balanced\nResult: balanced\n");
        } else {
            printf("  first unbalanced node: %d, case %s\nResult: %s\n", bad->value, classify(bad), classify(bad));
        }
    }
    free_tree(root);
    return ok;
}

int main(void) {
    const int ll[] = {30, 20, NIL, 10};
    const int rr[] = {10, NIL, 20, NIL, NIL, NIL, 30};
    const int lr[] = {30, 10, NIL, NIL, 20};
    const int rl[] = {10, NIL, 30, NIL, NIL, 20};
    const int fine[] = {20, 10, 30, 5};
    int ok = examine("LL", ll, 4);

    ok = examine("RR", rr, 7) && ok;
    ok = examine("LR", lr, 5) && ok;
    ok = examine("RL", rl, 6) && ok;
    ok = examine("balanced", fine, 4) && ok;
    ok = examine("empty", NULL, 0) && ok;

    if (!ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
