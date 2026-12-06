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

/* Flips every link in place. No node is allocated, copied or freed. */
static struct Node *reverse(struct Node *head) {
    struct Node *prev = NULL;
    struct Node *curr = head;
    while (curr != NULL) {
        struct Node *next = curr->next; /* save it: the next line destroys the only copy */
        curr->next = prev;
        prev = curr;
        curr = next;
    }
    return prev; /* the old last node is the new head */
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
        printf("Before: ");
        print_list(list);
        list = reverse(list); /* reassign: the old head variable is stale now */
        printf("Result: ");
        print_list(list);
    }
    free_list(list);
    return ok;
}

int main(void) {
    static const int four[] = {10, 20, 30, 40};
    static const int one[] = {7};
    if (!demo(four, 4) || !demo(one, 1) || !demo(NULL, 0)) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
