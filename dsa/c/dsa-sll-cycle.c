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

/* Floyd's tortoise and hare. Returns a node inside the cycle, or NULL if the list ends. */
static struct Node *meeting_node(struct Node *head) {
    struct Node *slow = head;
    struct Node *fast = head;
    while (fast != NULL && fast->next != NULL) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return slow;
    }
    return NULL;
}

/* Finds the node where the cycle starts, then cuts the cycle so the list ends at NULL again. */
static struct Node *break_cycle(struct Node *head, struct Node *meet) {
    struct Node *slow = head;
    struct Node *fast = meet;
    while (slow != fast) {
        slow = slow->next;
        fast = fast->next;
    }
    struct Node *entry = slow;
    while (fast->next != entry) fast = fast->next; /* fast ends on the last node of the cycle */
    fast->next = NULL;
    return entry;
}

static struct Node *node_at(struct Node *head, int index) {
    while (index > 0 && head != NULL) {
        head = head->next;
        index--;
    }
    return head;
}

static void free_list(struct Node *head) {
    while (head != NULL) {
        struct Node *next = head->next;
        free(head);
        head = next;
    }
}

/* Builds the list, optionally links the last node back to index `at`, detects, breaks, frees. */
static int demo(const int *values, int count, int at) {
    struct Node *list = NULL;
    int ok = build(&list, values, count);
    if (ok) {
        struct Node *last = node_at(list, count - 1);
        if (at >= 0 && at < count) last->next = node_at(list, at);
        struct Node *meet = meeting_node(list);
        if (meet == NULL) {
            printf("Result: no cycle\n");
        } else {
            struct Node *entry = break_cycle(list, meet);
            printf("Result: cycle starts at %d\n", entry->value);
        }
    }
    /* Only safe because the cycle was broken above: free_list would never reach NULL otherwise. */
    free_list(list);
    return ok;
}

int main(void) {
    static const int five[] = {10, 20, 30, 40, 50};
    static const int one[] = {7};
    if (!demo(five, 5, 2) || !demo(five, 5, -1) || !demo(five, 5, 4) || !demo(five, 5, 0) || !demo(one, 1, 0) || !demo(one, 1, -1)) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
