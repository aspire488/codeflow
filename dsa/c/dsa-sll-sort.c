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

/* Insertion sort that relinks nodes instead of copying values. Stable: equal values keep their order. */
static struct Node *sort_list(struct Node *head) {
    struct Node *sorted = NULL;
    while (head != NULL) {
        struct Node *node = head; /* detach the first unsorted node */
        head = head->next;
        if (sorted == NULL || sorted->value > node->value) {
            node->next = sorted;
            sorted = node;
        } else {
            struct Node *cur = sorted;
            while (cur->next != NULL && cur->next->value <= node->value) cur = cur->next;
            node->next = cur->next;
            cur->next = node;
        }
    }
    return sorted;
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

static int demo(const int *values, int count) {
    struct Node *list = NULL;
    int ok = build(&list, values, count);
    if (ok) {
        list = sort_list(list);
        printf("Result: ");
        print_list(list);
    }
    free_list(list);
    return ok;
}

int main(void) {
    static const int mixed[] = {30, 10, 40, 20};
    static const int dups[] = {3, 1, 3, 2};
    static const int sorted[] = {1, 2, 3};
    static const int backwards[] = {9, 5, 1};
    static const int one[] = {7};
    if (!demo(mixed, 4) || !demo(dups, 4) || !demo(sorted, 3) || !demo(backwards, 3) || !demo(one, 1) || !demo(NULL, 0)) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
