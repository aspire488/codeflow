#include <stdio.h>
#include <stdlib.h>

struct Node {
    int value;
    struct Node *left;
    struct Node *right;
};

static int insert(struct Node **root, int value) {
    struct Node **link = root;
    while (*link != NULL) link = value < (*link)->value ? &(*link)->left : &(*link)->right;
    struct Node *node = malloc(sizeof *node);
    if (node == NULL) return 0;
    node->value = value;
    node->left = NULL;
    node->right = NULL;
    *link = node;
    return 1;
}

static void erase(struct Node **root, int value) {
    struct Node **link = root;
    while (*link != NULL && (*link)->value != value) link = value < (*link)->value ? &(*link)->left : &(*link)->right;
    if (*link == NULL) return;
    struct Node *dead = *link;
    if (dead->left != NULL && dead->right != NULL) {
        struct Node **succ = &dead->right;
        while ((*succ)->left != NULL) succ = &(*succ)->left;
        dead->value = (*succ)->value;
        link = succ;
        dead = *link;
    }
    *link = dead->left != NULL ? dead->left : dead->right;
    free(dead);
}

static void pre(const struct Node *n) {
    if (n == NULL) return;
    printf("%d ", n->value);
    pre(n->left);
    pre(n->right);
}

static void destroy(struct Node *node) {
    if (node == NULL) return;
    destroy(node->left);
    destroy(node->right);
    free(node);
}

int main(void) {
    const int values[] = {8, 3, 10, 1, 6, 14, 4, 7, 13};
    struct Node *root = NULL;
    int ok = 1;

    for (int i = 0; i < 9 && ok; i++) ok = insert(&root, values[i]);
    if (ok) {
        printf("before: ");
        pre(root);
        erase(&root, 3);
        printf("\nafter deleting 3: ");
        pre(root);
        erase(&root, 8);
        printf("\nafter deleting 8: ");
        pre(root);
        printf("\n");
    }
    destroy(root);
    return ok ? EXIT_SUCCESS : EXIT_FAILURE;
}
