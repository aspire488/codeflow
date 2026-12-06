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

/* slow moves one node per step, fast moves two. When fast runs out, slow is halfway.
   For an even length this returns the second of the two middle nodes. */
static struct Node *middle(struct Node *head) {
    struct Node *slow = head;
    struct Node *fast = head;
    while (fast != NULL && fast->next != NULL) {
        slow = slow->next;
        fast = fast->next->next;
    }
    return slow;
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
        struct Node *mid = middle(list);
        if (mid == NULL) {
            printf("Result: (none)\n");
        } else {
            printf("Result: %d\n", mid->value);
        }
    }
    free_list(list);
    return ok;
}

int main(void) {
    static const int odd[] = {10, 20, 30, 40, 50};
    static const int even[] = {10, 20, 30, 40};
    static const int two[] = {1, 2};
    static const int one[] = {7};
    if (!demo(odd, 5) || !demo(even, 4) || !demo(two, 2) || !demo(one, 1) || !demo(NULL, 0)) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
