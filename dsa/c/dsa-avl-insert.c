#include <stdio.h>
#include <stdlib.h>

struct Node {
    int value;
    int height; /* edges to the deepest leaf below; a leaf is 0 */
    struct Node *left;
    struct Node *right;
};

static int height(const struct Node *node) {
    return node == NULL ? -1 : node->height;
}

static void update(struct Node *node) {
    int l = height(node->left);
    int r = height(node->right);
    node->height = 1 + (l > r ? l : r);
}

static int balance(const struct Node *node) {
    return height(node->left) - height(node->right);
}

/* Right rotation: the left child y becomes the subtree root.
       z            y
      / \          / \
     y   C   ->   A   z
    / \              / \
   A   B            B   C
   Only z and y change height, and z must be updated first because it is now below y. */
static struct Node *rotate_right(struct Node *z) {
    struct Node *y = z->left;
    z->left = y->right;
    y->right = z;
    update(z);
    update(y);
    return y;
}

static struct Node *rotate_left(struct Node *z) {
    struct Node *y = z->right;
    z->right = y->left;
    y->left = z;
    update(z);
    update(y);
    return y;
}

/* Recomputes this node's height and fixes it if it is out of balance. Returns the new subtree root. */
static struct Node *rebalance(struct Node *node) {
    update(node);
    int bf = balance(node);
    if (bf > 1) {
        if (balance(node->left) < 0) node->left = rotate_left(node->left); /* LR: straighten first */
        return rotate_right(node);                                          /* LL, or LR after straightening */
    }
    if (bf < -1) {
        if (balance(node->right) > 0) node->right = rotate_right(node->right); /* RL: straighten first */
        return rotate_left(node);                                              /* RR, or RL after straightening */
    }
    return node;
}

/* Inserts value below node and returns the (possibly new) subtree root.
   *status becomes 1 for inserted, 0 for a duplicate, -1 for out of memory. */
static struct Node *avl_insert(struct Node *node, int value, int *status) {
    if (node == NULL) {
        struct Node *fresh = malloc(sizeof *fresh);
        if (fresh == NULL) {
            *status = -1;
            return NULL;
        }
        fresh->value = value;
        fresh->height = 0;
        fresh->left = NULL;
        fresh->right = NULL;
        *status = 1;
        return fresh;
    }
    if (value == node->value) {
        *status = 0;
        return node;
    }
    if (value < node->value) node->left = avl_insert(node->left, value, status);
    else node->right = avl_insert(node->right, value, status);
    return rebalance(node);
}

static void print_preorder(const struct Node *node, int *first) {
    if (node == NULL) return;
    printf("%s%d", *first ? "" : " ", node->value);
    *first = 0;
    print_preorder(node->left, first);
    print_preorder(node->right, first);
}

static int worst_balance(const struct Node *node) {
    if (node == NULL) return 0;
    int here = balance(node) < 0 ? -balance(node) : balance(node);
    int l = worst_balance(node->left);
    int r = worst_balance(node->right);
    int m = here > l ? here : l;
    return m > r ? m : r;
}

static void free_tree(struct Node *node) {
    if (node == NULL) return;
    free_tree(node->left);
    free_tree(node->right);
    free(node);
}

/* Inserts every value in order. Returns 0 if an allocation failed. */
static int insert_all(struct Node **root, const int *values, int n) {
    for (int i = 0; i < n; i++) {
        int status = 0;
        *root = avl_insert(*root, values[i], &status);
        if (status < 0) return 0;
    }
    return 1;
}

static int show(const char *label, const int *values, int n) {
    struct Node *root = NULL;
    int ok = insert_all(&root, values, n);
    if (ok) {
        int first = 1;
        printf("%s\nResult: ", label);
        print_preorder(root, &first);
        printf("\n  height %d, largest |balance factor| %d\n", height(root), worst_balance(root));
    }
    free_tree(root);
    return ok;
}

int main(void) {
    const int ll[] = {30, 20, 10};
    const int rr[] = {10, 20, 30};
    const int lr[] = {30, 10, 20};
    const int rl[] = {10, 30, 20};
    const int mixed[] = {10, 20, 30, 40, 50, 25};
    int ok = show("LL: insert 30 20 10 (one right rotation)", ll, 3);

    ok = show("RR: insert 10 20 30 (one left rotation)", rr, 3) && ok;
    ok = show("LR: insert 30 10 20 (left rotation, then right rotation)", lr, 3) && ok;
    ok = show("RL: insert 10 30 20 (right rotation, then left rotation)", rl, 3) && ok;
    ok = show("Mixed: insert 10 20 30 40 50 25", mixed, 6) && ok;

    /* Sorted input degrades a plain BST into a list. The AVL tree keeps its height logarithmic. */
    struct Node *big = NULL;
    int sorted_ok = 1;
    for (int v = 1; v <= 15 && sorted_ok; v++) {
        int status = 0;
        big = avl_insert(big, v, &status);
        sorted_ok = status >= 0;
    }
    if (sorted_ok) printf("Inserting 1..15 in order: height %d, largest |balance factor| %d\n", height(big), worst_balance(big));
    int dup_status = 1;
    if (sorted_ok) {
        big = avl_insert(big, 7, &dup_status);
        printf("Inserting 7 again: status %d (0 means duplicate ignored)\n", dup_status);
    }
    free_tree(big);

    if (!ok || !sorted_ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
