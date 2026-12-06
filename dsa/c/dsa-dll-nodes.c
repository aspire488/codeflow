#include <stdio.h>
#include <stdlib.h>

/* A doubly linked node knows its neighbour on both sides. */
struct DNode {
    int value;
    struct DNode *prev;
    struct DNode *next;
};

/* The list keeps both ends, so work at either end is O(1). */
struct DList {
    struct DNode *head;
    struct DNode *tail;
};

static struct DNode *make_node(int value) {
    struct DNode *node = malloc(sizeof *node);
    if (node != NULL) {
        node->value = value;
        node->prev = NULL;
        node->next = NULL;
    }
    return node;
}

/* Appends at the tail: four links must agree afterwards. */
static int append(struct DList *list, int value) {
    struct DNode *node = make_node(value);
    if (node == NULL) return 0;
    node->prev = list->tail;
    if (list->tail != NULL) {
        list->tail->next = node;
    } else {
        list->head = node;
    }
    list->tail = node;
    return 1;
}

static void print_forward(const struct DList *list) {
    if (list->head == NULL) {
        printf("(empty)");
        return;
    }
    for (const struct DNode *walk = list->head; walk != NULL; walk = walk->next) {
        printf("%d%s", walk->value, walk->next != NULL ? " " : "");
    }
}

/* Backward traversal starts at tail and follows prev. */
static void print_backward(const struct DList *list) {
    if (list->tail == NULL) {
        printf("(empty)");
        return;
    }
    for (const struct DNode *walk = list->tail; walk != NULL; walk = walk->prev) {
        printf("%d%s", walk->value, walk->prev != NULL ? " " : "");
    }
}

static void free_list(struct DList *list) {
    struct DNode *walk = list->head;
    while (walk != NULL) {
        struct DNode *next = walk->next;
        free(walk);
        walk = next;
    }
    list->head = NULL;
    list->tail = NULL;
}

static int demo(const int *values, int count) {
    struct DList list = {NULL, NULL};
    int ok = 1;
    for (int i = 0; i < count && ok; i++) ok = append(&list, values[i]);
    if (ok) {
        printf("Result: ");
        print_forward(&list);
        printf(" | ");
        print_backward(&list);
        printf("\n");
        if (list.head != NULL) {
            printf("head->prev is %s, tail->next is %s\n", list.head->prev == NULL ? "NULL" : "set", list.tail->next == NULL ? "NULL" : "set");
        }
    }
    free_list(&list);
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
