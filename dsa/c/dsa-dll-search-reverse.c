#include <stdio.h>
#include <stdlib.h>

struct DNode {
    int value;
    struct DNode *prev;
    struct DNode *next;
};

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

/* Returns the first node holding value, or NULL. The caller can then use node->prev and node->next. */
static struct DNode *search(const struct DList *list, int value, int *index) {
    int i = 0;
    for (struct DNode *walk = list->head; walk != NULL; walk = walk->next) {
        if (walk->value == value) {
            *index = i;
            return walk;
        }
        i++;
    }
    *index = -1;
    return NULL;
}

/* Swaps prev and next in every node, then swaps head and tail. */
static void reverse(struct DList *list) {
    struct DNode *walk = list->head;
    while (walk != NULL) {
        struct DNode *old_next = walk->next;
        walk->next = walk->prev;
        walk->prev = old_next;
        walk = old_next; /* after the swap, the old next is reachable only through the saved copy */
    }
    struct DNode *old_head = list->head;
    list->head = list->tail;
    list->tail = old_head;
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

static int build(struct DList *list, const int *values, int count) {
    for (int i = 0; i < count; i++) {
        if (!append(list, values[i])) return 0;
    }
    return 1;
}

static void report_search(const struct DList *list, int target) {
    int index;
    struct DNode *node = search(list, target, &index);
    if (node == NULL) {
        printf("Result: not found\n");
        return;
    }
    printf("Result: found at index %d\n", index);
    printf("  neighbours: prev %s, next %s\n", node->prev == NULL ? "none" : "present", node->next == NULL ? "none" : "present");
}

static int demo_reverse(const int *values, int count) {
    struct DList list = {NULL, NULL};
    int ok = build(&list, values, count);
    if (ok) {
        reverse(&list);
        printf("Result: ");
        print_forward(&list);
        printf("\nBackward: ");
        print_backward(&list);
        printf("\n");
    }
    free_list(&list);
    return ok;
}

int main(void) {
    static const int dups[] = {10, 20, 30, 20};
    struct DList list = {NULL, NULL};
    if (!build(&list, dups, 4)) {
        free_list(&list);
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    report_search(&list, 30);
    report_search(&list, 20);
    report_search(&list, 10);
    report_search(&list, 99);
    free_list(&list);

    static const int four[] = {10, 20, 30, 40};
    static const int one[] = {7};
    if (!demo_reverse(four, 4) || !demo_reverse(one, 1) || !demo_reverse(NULL, 0)) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
