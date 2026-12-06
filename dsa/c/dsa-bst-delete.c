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

/* Deletes value if present and returns 1, otherwise returns 0.
   link points at whichever pointer leads to the doomed node (the root, or a parent's
   left or right), so rewiring the parent is just one assignment through link. */
static int bst_delete(struct Node **root, int value) {
    struct Node **link = root;
    while (*link != NULL && (*link)->value != value) {
        link = value < (*link)->value ? &(*link)->left : &(*link)->right;
    }
    if (*link == NULL) return 0;

    struct Node *doomed = *link;
    if (doomed->left != NULL && doomed->right != NULL) {
        /* Two children: copy the inorder successor (smallest value on the right)
           into this node, then delete the successor, which has no left child. */
        struct Node **succ = &doomed->right;
        while ((*succ)->left != NULL) succ = &(*succ)->left;
        doomed->value = (*succ)->value;
        link = succ;
        doomed = *link;
    }
    /* Zero or one child: the child (or NULL) takes the node's place. */
    *link = doomed->left != NULL ? doomed->left : doomed->right;
    free(doomed);
    return 1;
}

/* Names the case without changing the tree, for the printed explanation. */
static const char *delete_case(struct Node *root, int value) {
    struct Node *walk = root;
    while (walk != NULL && walk->value != value) walk = value < walk->value ? walk->left : walk->right;
    if (walk == NULL) return "missing";
    if (walk->left != NULL && walk->right != NULL) return "two children";
    if (walk->left != NULL || walk->right != NULL) return "one child";
    return "leaf";
}

static void print_inorder(const struct Node *node, int *first) {
    if (node == NULL) return;
    print_inorder(node->left, first);
    printf("%s%d", *first ? "" : " ", node->value);
    *first = 0;
    print_inorder(node->right, first);
}

static void print_preorder(const struct Node *node, int *first) {
    if (node == NULL) return;
    printf("%s%d", *first ? "" : " ", node->value);
    *first = 0;
    print_preorder(node->left, first);
    print_preorder(node->right, first);
}

static void free_tree(struct Node *node) {
    if (node == NULL) return;
    free_tree(node->left);
    free_tree(node->right);
    free(node);
}

/* Builds the sample tree fresh, deletes one value and prints the outcome. */
static int demo(int key) {
    static const int values[] = {50, 30, 70, 20, 40, 60, 80, 65};
    struct Node *root = NULL;
    int ok = 1;
    for (int i = 0; i < 8 && ok; i++) ok = bst_insert(&root, values[i]);
    if (ok) {
        int first = 1;
        printf("Delete %d (%s)\n", key, delete_case(root, key));
        bst_delete(&root, key);
        printf("Result: ");
        print_inorder(root, &first);
        first = 1;
        printf("\n  shape (preorder): ");
        print_preorder(root, &first);
        printf("\n");
    }
    free_tree(root);
    return ok;
}

int main(void) {
    int ok = demo(20);

    ok = demo(60) && ok;
    ok = demo(30) && ok;
    ok = demo(50) && ok;
    ok = demo(99) && ok;

    /* Boundary cases: deleting from an empty tree and deleting the only node. */
    struct Node *empty = NULL;
    printf("Delete from empty tree: %d\n", bst_delete(&empty, 1));
    struct Node *one = NULL;
    int made = bst_insert(&one, 5);
    if (made) {
        int found = bst_delete(&one, 5);
        printf("Delete the only node: %d, root is %s\n", found, one == NULL ? "NULL" : "not NULL");
    }
    free_tree(one);

    if (!ok || !made) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
