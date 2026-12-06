#include <stdio.h>
#include <stdlib.h>

struct Node {
    int value;
    struct Node *next;
};

static struct Node *make_node(int value) {
    struct Node *node = malloc(sizeof *node);
    if (node != NULL) {
        node->value = value;
        node->next = NULL;
    }
    return node;
}

static int build(struct Node **head, const int *values, int count) {
    struct Node *tail = NULL;
    for (int i = 0; i < count; i++) {
        struct Node *node = make_node(values[i]);
        if (node == NULL) return 0;
        if (tail == NULL) {
            *head = node;
        } else {
            tail->next = node;
        }
        tail = node;
    }
    return 1;
}

/* Joins b onto the end of a without copying. After this call b's nodes belong to the result. */
static struct Node *concat(struct Node *a, struct Node *b) {
    if (a == NULL) return b;
    struct Node *walk = a;
    while (walk->next != NULL) walk = walk->next;
    walk->next = b;
    return a;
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

static int demo(const int *first, int first_count, const int *second, int second_count) {
    struct Node *a = NULL;
    struct Node *b = NULL;
    int ok = build(&a, first, first_count) && build(&b, second, second_count);
    if (ok) {
        a = concat(a, b);
        b = NULL; /* b's nodes are owned by a now: freeing both would free them twice */
        printf("Result: ");
        print_list(a);
    }
    free_list(a);
    free_list(b);
    return ok;
}

int main(void) {
    static const int low[] = {10, 20, 30};
    static const int high[] = {40, 50};
    if (!demo(low, 3, high, 2) || !demo(NULL, 0, high, 2) || !demo(low, 3, NULL, 0) || !demo(NULL, 0, NULL, 0)) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
