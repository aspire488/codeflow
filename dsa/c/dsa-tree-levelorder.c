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

static int count_nodes(const struct Node *node) {
    return node == NULL ? 0 : 1 + count_nodes(node->left) + count_nodes(node->right);
}

/* Visits level by level using a queue. Every node is enqueued exactly once,
   so a queue with one slot per node can never overflow.
   Prints one line per level, then Result: with the flat order.
   Returns 0 if the queue could not be allocated. */
static int level_order(const struct Node *root) {
    int n = count_nodes(root);
    if (n == 0) {
        printf("Result: \n");
        return 1;
    }
    const struct Node **queue = malloc((size_t)n * sizeof *queue);
    if (queue == NULL) return 0;
    int front = 0;
    int rear = 0;
    int level = 0;
    int widest = 0;
    queue[rear++] = root;
    printf("Levels:\n");
    while (front < rear) {
        int width = rear - front; /* nodes currently waiting are exactly one level */
        if (width > widest) widest = width;
        printf("  level %d:", level++);
        for (int i = 0; i < width; i++) {
            const struct Node *node = queue[front++];
            printf(" %d", node->value);
            if (node->left != NULL) queue[rear++] = node->left;
            if (node->right != NULL) queue[rear++] = node->right;
        }
        printf("\n");
    }
    printf("Widest level: %d nodes\n", widest);
    printf("Result: ");
    for (int i = 0; i < n; i++) printf("%d%s", queue[i]->value, i + 1 < n ? " " : "");
    printf("\n");
    free(queue);
    return 1;
}

int main(void) {
    const int a[] = {1, 2, 3, 4, 5, NIL, 6};
    int ok = 1;
    struct Node *root = build_level(a, 7, 0, &ok);

    if (ok) ok = level_order(root);
    free_tree(root);

    /* Boundary cases: empty tree and a single node. */
    int empty_ok = level_order(NULL);
    int one[] = {42};
    struct Node *single = build_level(one, 1, 0, &ok);
    int single_ok = ok && level_order(single);
    free_tree(single);

    if (!ok || !empty_ok || !single_ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
