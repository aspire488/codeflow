#include <stdio.h>
#include <stdlib.h>

#define NIL (-1)
#define STACK_MAX 64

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

static void emit(int value, int *first) {
    printf("%s%d", *first ? "" : " ", value);
    *first = 0;
}

/* Recursive traversals. Only the place of emit() differs. */
static void preorder(const struct Node *node, int *first) {
    if (node == NULL) return;
    emit(node->value, first);
    preorder(node->left, first);
    preorder(node->right, first);
}

static void inorder(const struct Node *node, int *first) {
    if (node == NULL) return;
    inorder(node->left, first);
    emit(node->value, first);
    inorder(node->right, first);
}

static void postorder(const struct Node *node, int *first) {
    if (node == NULL) return;
    postorder(node->left, first);
    postorder(node->right, first);
    emit(node->value, first);
}

enum Order { PRE, IN, POST };

/* The same three orders with an explicit stack instead of the call stack.
   Returns 0 if the stack would overflow. */
static int iterative(const struct Node *root, enum Order order) {
    const struct Node *stack[STACK_MAX];
    int top = 0;
    const struct Node *cur = root;
    const struct Node *last = NULL; /* postorder: the node we most recently finished */
    int first = 1;
    while (cur != NULL || top > 0) {
        if (cur != NULL) {
            if (top == STACK_MAX) return 0;
            if (order == PRE) emit(cur->value, &first);
            stack[top++] = cur;
            cur = cur->left;
        } else {
            const struct Node *peek = stack[top - 1];
            if (order == POST && peek->right != NULL && peek->right != last) {
                cur = peek->right; /* right subtree not done yet */
            } else {
                top--;
                if (order != PRE) emit(peek->value, &first);
                last = peek;
                if (order != POST) cur = peek->right;
            }
        }
    }
    return 1;
}

static void run_all(const struct Node *root) {
    int first = 1;
    printf("Preorder, recursive\nResult: ");
    preorder(root, &first);
    first = 1;
    printf("\nInorder, recursive\nResult: ");
    inorder(root, &first);
    first = 1;
    printf("\nPostorder, recursive\nResult: ");
    postorder(root, &first);
    printf("\n");

    printf("Preorder, explicit stack\nResult: ");
    iterative(root, PRE);
    printf("\nInorder, explicit stack\nResult: ");
    iterative(root, IN);
    printf("\nPostorder, explicit stack\nResult: ");
    iterative(root, POST);
    printf("\n");
}

int main(void) {
    /*        1
            /   \
           2     3
          / \     \
         4   5     6   */
    const int a[] = {1, 2, 3, 4, 5, NIL, 6};
    int ok = 1;
    struct Node *root = build_level(a, 7, 0, &ok);

    if (ok) run_all(root);
    free_tree(root);

    /* Boundary cases: an empty tree prints nothing, and a left-leaning chain needs a deep stack. */
    printf("Empty tree, inorder: [");
    int first = 1;
    inorder(NULL, &first);
    printf("]\n");

    const int chain[] = {1, 2, NIL, 3, NIL, NIL, NIL, 4};
    struct Node *deep = build_level(chain, 8, 0, &ok);
    if (ok) {
        printf("Left chain, inorder with a stack: ");
        iterative(deep, IN);
        printf("\n");
    }
    free_tree(deep);

    if (!ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
