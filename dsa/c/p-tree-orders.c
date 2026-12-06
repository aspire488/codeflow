#include <stdio.h>
#include <stdlib.h>

#define NIL (-1)

struct Node {
    int value;
    struct Node *left;
    struct Node *right;
};

static struct Node *build(const int *a, int n, int i, int *ok) {
    if (i >= n || a[i] == NIL) return NULL;
    struct Node *node = malloc(sizeof *node);
    if (node == NULL) {
        *ok = 0;
        return NULL;
    }
    node->value = a[i];
    node->left = build(a, n, 2 * i + 1, ok);
    node->right = build(a, n, 2 * i + 2, ok);
    return node;
}

static void destroy(struct Node *node) {
    if (node == NULL) return;
    destroy(node->left);
    destroy(node->right);
    free(node);
}

static void pre(const struct Node *n) {
    if (n == NULL) return;
    printf("%d ", n->value);
    pre(n->left);
    pre(n->right);
}

static void in(const struct Node *n) {
    if (n == NULL) return;
    in(n->left);
    printf("%d ", n->value);
    in(n->right);
}

static void post(const struct Node *n) {
    if (n == NULL) return;
    post(n->left);
    post(n->right);
    printf("%d ", n->value);
}

int main(void) {
    const int a[] = {8, 3, 10, 1, 6, NIL, 14, NIL, NIL, 4, 7};
    int ok = 1;
    struct Node *root = build(a, 11, 0, &ok);

    if (ok) {
        printf("pre:  ");
        pre(root);
        printf("\nin:   ");
        in(root);
        printf("\npost: ");
        post(root);
        printf("\n");
    }
    destroy(root);
    return ok ? EXIT_SUCCESS : EXIT_FAILURE;
}
