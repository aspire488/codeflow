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

/* Keeps the first occurrence of every value. The head is never removed, so no head pointer is passed by address. */
static void remove_duplicates(struct Node *head) {
    for (struct Node *cur = head; cur != NULL; cur = cur->next) {
        struct Node *run = cur;
        while (run->next != NULL) {
            if (run->next->value == cur->value) {
                struct Node *victim = run->next;
                run->next = victim->next; /* unlink first... */
                free(victim);             /* ...then free; run stays put to re-check the new run->next */
            } else {
                run = run->next;
            }
        }
    }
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
        remove_duplicates(list);
        printf("Result: ");
        print_list(list);
    }
    free_list(list);
    return ok;
}

int main(void) {
    static const int mixed[] = {10, 20, 10, 30, 20, 10};
    static const int same[] = {5, 5, 5};
    static const int distinct[] = {1, 2, 3};
    static const int one[] = {7};
    if (!demo(mixed, 6) || !demo(same, 3) || !demo(distinct, 3) || !demo(one, 1) || !demo(NULL, 0)) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
