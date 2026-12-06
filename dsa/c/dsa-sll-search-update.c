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

/* Returns the node holding value, or NULL. The index is reported through *index. */
static struct Node *search(struct Node *head, int value, int *index) {
    int i = 0;
    for (struct Node *walk = head; walk != NULL; walk = walk->next) {
        if (walk->value == value) {
            *index = i;
            return walk;
        }
        i++;
    }
    *index = -1;
    return NULL;
}

/* Overwrites the first match. Updating changes data, never links. */
static int update(struct Node *head, int old_value, int new_value) {
    int index;
    struct Node *node = search(head, old_value, &index);
    if (node == NULL) return 0;
    node->value = new_value;
    return 1;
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

static void report_search(struct Node *head, int target) {
    int index;
    if (search(head, target, &index) != NULL) {
        printf("Result: found at index %d\n", index);
    } else {
        printf("Result: not found\n");
    }
}

int main(void) {
    static const int values[] = {10, 20, 30, 20};
    struct Node *list = NULL;
    if (!build(&list, values, 4)) {
        free_list(list);
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }

    report_search(list, 30);
    report_search(list, 20); /* duplicates: the first one wins */
    report_search(list, 99);
    report_search(NULL, 5);  /* empty list */

    printf("Update 20 to 99: %s\n", update(list, 20, 99) ? "done" : "not found");
    printf("Result: ");
    print_list(list);
    printf("Update 7 to 1: %s\n", update(list, 7, 1) ? "done" : "not found");
    printf("Result: ");
    print_list(list);

    free_list(list);
    return EXIT_SUCCESS;
}
