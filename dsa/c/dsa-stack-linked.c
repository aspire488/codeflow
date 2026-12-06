#include <stdio.h>
#include <stdlib.h>

/* A linked stack: the head of the list is the top, so push and pop work at the head in O(1). */
struct Node {
    int value;
    struct Node *next;
};

/* Returns 1 on success, 0 if malloc failed. The stack is unchanged on failure. */
static int push(struct Node **top, int value) {
    struct Node *node = malloc(sizeof *node);
    if (node == NULL) return 0;
    node->value = value;
    node->next = *top;
    *top = node;
    return 1;
}

/* Returns 1 and stores the value, or 0 on underflow. The removed node is freed. */
static int pop(struct Node **top, int *value) {
    if (*top == NULL) return 0;
    struct Node *old = *top;
    *value = old->value;
    *top = old->next;
    free(old);
    return 1;
}

static void free_all(struct Node *top) {
    while (top != NULL) {
        struct Node *next = top->next;
        free(top);
        top = next;
    }
}

/* Prints bottom to top. The list runs top to bottom, so print recursively. */
static void print_from_bottom(const struct Node *node) {
    if (node == NULL) return;
    print_from_bottom(node->next);
    printf(" %d", node->value);
}

static void print_stack(const char *what, const struct Node *top) {
    printf("%-8s -> [", what);
    print_from_bottom(top);
    printf(" ]\n");
}

int main(void) {
    struct Node *top = NULL;
    int underflow = 0;
    int value = 0;
    int ok = 1;

    ok = ok && push(&top, 1);
    print_stack("push 1", top);
    ok = ok && push(&top, 2);
    print_stack("push 2", top);
    ok = ok && push(&top, 3);
    print_stack("push 3", top);
    if (ok) {
        printf("Result: stack:");
        print_from_bottom(top);
        printf(" | overflow: 0 | underflow: 0\n");
    }

    if (ok && pop(&top, &value)) printf("pop returned %d\n", value);
    if (ok) print_stack("pop", top);
    if (ok) printf("peek: top is %d\n", top->value);
    while (ok && pop(&top, &value)) printf("pop returned %d\n", value);
    if (ok && !pop(&top, &value)) underflow++;
    if (ok) {
        printf("Result: stack: (empty) | overflow: 0 | underflow: %d\n", underflow);
    }

    free_all(top);
    if (!ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
