#include <stdio.h>
#include <stdlib.h>

#define MAX_NODES 64

struct Node {
    int value;
    struct Node *left;
    struct Node *right;
};

static void free_tree(struct Node *node) {
    if (node == NULL) return;
    free_tree(node->left);
    free_tree(node->right);
    free(node);
}

/* Inserts at the first free slot in level order, which keeps the tree complete.
   Returns 1 on success, 0 if allocation fails or the tree is too big for the queue. */
static int tree_insert(struct Node **root, int value) {
    struct Node *node = malloc(sizeof *node);
    if (node == NULL) return 0;
    node->value = value;
    node->left = NULL;
    node->right = NULL;
    if (*root == NULL) {
        *root = node;
        return 1;
    }
    struct Node *queue[MAX_NODES];
    int front = 0;
    int rear = 0;
    queue[rear++] = *root;
    while (front < rear && rear + 2 <= MAX_NODES) {
        struct Node *cur = queue[front++];
        if (cur->left == NULL) {
            cur->left = node;
            return 1;
        }
        if (cur->right == NULL) {
            cur->right = node;
            return 1;
        }
        queue[rear++] = cur->left;
        queue[rear++] = cur->right;
    }
    free(node);
    return 0;
}

/* Deletes the first node holding value. Its slot cannot just be removed, because
   that would cut off its subtrees. Instead copy the deepest, rightmost node's value
   into it and remove that node, which is always a leaf. Returns 1 if found. */
static int tree_delete(struct Node **root, int value) {
    if (*root == NULL) return 0;
    struct Node *queue[MAX_NODES];
    struct Node *parent_of[MAX_NODES];
    int front = 0;
    int rear = 0;
    struct Node *target = NULL;
    queue[rear] = *root;
    parent_of[rear++] = NULL;
    struct Node *last = NULL;
    struct Node *last_parent = NULL;
    while (front < rear) {
        struct Node *cur = queue[front];
        struct Node *par = parent_of[front++];
        if (cur->value == value && target == NULL) target = cur;
        last = cur;
        last_parent = par;
        if (cur->left != NULL && rear < MAX_NODES) {
            queue[rear] = cur->left;
            parent_of[rear++] = cur;
        }
        if (cur->right != NULL && rear < MAX_NODES) {
            queue[rear] = cur->right;
            parent_of[rear++] = cur;
        }
    }
    if (target == NULL) return 0;
    target->value = last->value;
    if (last_parent == NULL) {
        *root = NULL;
    } else if (last_parent->right == last) {
        last_parent->right = NULL;
    } else {
        last_parent->left = NULL;
    }
    free(last);
    return 1;
}

static void print_level_order(struct Node *root) {
    struct Node *queue[MAX_NODES];
    int front = 0;
    int rear = 0;
    if (root == NULL) {
        printf("(empty)\n");
        return;
    }
    queue[rear++] = root;
    while (front < rear) {
        struct Node *cur = queue[front++];
        printf("%d%s", cur->value, front < rear || cur->left || cur->right ? " " : "");
        if (cur->left != NULL) queue[rear++] = cur->left;
        if (cur->right != NULL) queue[rear++] = cur->right;
    }
    printf("\n");
}

int main(void) {
    struct Node *root = NULL;
    int ok = 1;

    for (int v = 1; v <= 6 && ok; v++) ok = tree_insert(&root, v);
    if (ok) {
        printf("After inserting 1..6: ");
        print_level_order(root);
        printf("Delete 2 (has two children): found=%d\n", tree_delete(&root, 2));
        printf("  ");
        print_level_order(root);
        printf("Delete 1 (the root): found=%d\n", tree_delete(&root, 1));
        printf("  ");
        print_level_order(root);
        printf("Delete 99 (missing): found=%d\n", tree_delete(&root, 99));
        printf("  ");
        print_level_order(root);
    }
    free_tree(root);

    /* Boundary cases: deleting from an empty tree, and deleting the only node. */
    struct Node *single = NULL;
    printf("Delete from empty tree: found=%d\n", tree_delete(&single, 7));
    int made = tree_insert(&single, 7);
    if (made) {
        printf("Delete the only node: found=%d\n", tree_delete(&single, 7));
        printf("  ");
        print_level_order(single);
    }
    free_tree(single);

    if (!ok || !made) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
