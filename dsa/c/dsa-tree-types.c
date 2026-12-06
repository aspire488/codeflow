#include <stdio.h>
#include <stdlib.h>

#define NIL (-1)
#define MAX_NODES 64
#define BAD (-100)

struct Node {
    int value;
    struct Node *left;
    struct Node *right;
};

/* Builds a binary tree from a level-order array: node i has children 2i+1 and 2i+2.
   Sets *ok to 0 if an allocation fails; whatever was built stays attached to the tree. */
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

static int count_nodes(const struct Node *node) {
    return node == NULL ? 0 : 1 + count_nodes(node->left) + count_nodes(node->right);
}

/* Height in edges. An empty tree is -1 and a single node is 0. */
static int height(const struct Node *node) {
    if (node == NULL) return -1;
    int l = height(node->left);
    int r = height(node->right);
    return 1 + (l > r ? l : r);
}

/* Full: every node has 0 or 2 children. */
static int is_full(const struct Node *node) {
    if (node == NULL) return 1;
    if ((node->left == NULL) != (node->right == NULL)) return 0;
    return is_full(node->left) && is_full(node->right);
}

/* Perfect: full, and every leaf is on the same level. */
static int is_perfect(const struct Node *root) {
    int h = height(root);
    return count_nodes(root) == (1 << (h + 1)) - 1;
}

/* Complete: every level is full except possibly the last, which fills from the left.
   Level-order walk: once a gap appears, no node may follow it. */
static int is_complete(struct Node *root) {
    struct Node *queue[MAX_NODES];
    int front = 0;
    int rear = 0;
    int gap = 0;
    queue[rear++] = root;
    while (front < rear) {
        struct Node *node = queue[front++];
        if (node == NULL) {
            gap = 1;
            continue;
        }
        if (gap) return 0;
        queue[rear++] = node->left;
        queue[rear++] = node->right;
    }
    return 1;
}

/* Skewed: every node has at most one child and they all lean the same way. */
static const char *skew(const struct Node *root) {
    int left_only = 1;
    int right_only = 1;
    for (const struct Node *walk = root; walk != NULL;) {
        if (walk->right != NULL) left_only = 0;
        if (walk->left != NULL) right_only = 0;
        walk = walk->left != NULL ? walk->left : walk->right;
    }
    if (count_nodes(root) < 2) return "no";
    if (left_only) return "left";
    if (right_only) return "right";
    return "no";
}

/* Height-balanced: at every node the two subtree heights differ by at most 1.
   Returns the height, or BAD as soon as one node breaks the rule. */
static int balanced_height(const struct Node *node) {
    if (node == NULL) return -1;
    int l = balanced_height(node->left);
    if (l == BAD) return BAD;
    int r = balanced_height(node->right);
    if (r == BAD) return BAD;
    if (l - r > 1 || r - l > 1) return BAD;
    return 1 + (l > r ? l : r);
}

/* Leaves, and nodes with two children, for the "leaves = two-child nodes + 1" property. */
static void count_shape(const struct Node *node, int *leaves, int *two) {
    if (node == NULL) return;
    if (node->left == NULL && node->right == NULL) (*leaves)++;
    if (node->left != NULL && node->right != NULL) (*two)++;
    count_shape(node->left, leaves, two);
    count_shape(node->right, leaves, two);
}

static int describe(const char *label, const int *a, int n) {
    int ok = 1;
    struct Node *root = build_level(a, n, 0, &ok);
    if (ok) {
        int leaves = 0;
        int two = 0;
        count_shape(root, &leaves, &two);
        printf("%s: nodes=%d height=%d full=%s complete=%s perfect=%s skewed=%s balanced=%s\n", label,
               count_nodes(root), height(root), is_full(root) ? "yes" : "no", is_complete(root) ? "yes" : "no",
               is_perfect(root) ? "yes" : "no", skew(root), balanced_height(root) != BAD ? "yes" : "no");
        printf("%s: leaves=%d, two-child nodes=%d, leaves = two-child nodes + 1: %s\n", label, leaves, two,
               leaves == two + 1 ? "yes" : "no");
    }
    free_tree(root);
    return ok;
}

int main(void) {
    const int perfect[] = {1, 2, 3, 4, 5, 6, 7};
    const int full[] = {1, 2, 3, 4, 5};
    const int complete[] = {1, 2, 3, 4, 5, 6};
    const int gappy[] = {1, 2, 3, 4, NIL, 6, 7};
    const int skewed[] = {1, NIL, 2, NIL, NIL, NIL, 3};
    const int single[] = {7};
    int ok = describe("perfect", perfect, 7);

    ok = describe("full", full, 5) && ok;
    ok = describe("complete", complete, 6) && ok;
    ok = describe("gappy", gappy, 7) && ok;
    ok = describe("skewed", skewed, 7) && ok;
    ok = describe("single", single, 1) && ok;
    printf("Height of an empty tree: %d\n", height(NULL));

    printf("Maximum nodes at level 3: %d\n", 1 << 3);
    printf("Maximum nodes in a tree of height 3: %d\n", (1 << (3 + 1)) - 1);

    if (!ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
