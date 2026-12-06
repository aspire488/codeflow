#include <stdio.h>
#include <stdlib.h>

/* One node: a value and the address of the next node. */
struct Node {
    int value;
    struct Node *next;
};

/* malloc can fail, so the result must be checked before the node is used. */
static struct Node *make_node(int value) {
    struct Node *node = malloc(sizeof *node);
    if (node != NULL) {
        node->value = value;
        node->next = NULL;
    }
    return node;
}

/* A tail pointer kept by the caller makes each append O(1). */
static int append(struct Node **head, struct Node **tail, int value) {
    struct Node *node = make_node(value);
    if (node == NULL) return 0;
    if (*tail == NULL) {
        *head = node;
    } else {
        (*tail)->next = node;
    }
    *tail = node;
    return 1;
}

/* Traversal: walk is a copy, so head is never disturbed. */
static int count_nodes(const struct Node *head) {
    int count = 0;
    for (const struct Node *walk = head; walk != NULL; walk = walk->next) count++;
    return count;
}

static void print_list(const struct Node *head) {
    if (head == NULL) {
        printf("(empty)\n");
        return;
    }
    for (const struct Node *walk = head; walk != NULL; walk = walk->next) {
        printf("%d%s", walk->value, walk->next != NULL ? " " : "\n");
    }
}

static void free_list(struct Node *head) {
    while (head != NULL) {
        struct Node *next = head->next;
        free(head);
        head = next;
    }
}

static int build_and_count(const int *values, int n) {
    struct Node *head = NULL;
    struct Node *tail = NULL;
    int ok = 1;
    for (int i = 0; i < n && ok; i++) ok = append(&head, &tail, values[i]);
    if (ok) {
        printf("List: ");
        print_list(head);
        printf("Result: %d\n", count_nodes(head));
        if (head != NULL) printf("First %d, last %d\n", head->value, tail->value);
    }
    free_list(head);
    return ok;
}

int main(void) {
    /* Nodes do not have to live on the heap. This chain is on the stack: no malloc, no free. */
    struct Node c = {3, NULL};
    struct Node b = {2, &c};
    struct Node a = {1, &b};
    printf("Manual chain: ");
    print_list(&a);

    static const int values[] = {10, 20, 30, 40};
    static const int one[] = {7};
    int ok = build_and_count(values, 4) && build_and_count(one, 1) && build_and_count(NULL, 0);
    printf("Empty list count: %d\n", count_nodes(NULL));
    if (!ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
