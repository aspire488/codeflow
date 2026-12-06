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

/* The one routine every delete uses. A node can unlink itself because it knows both neighbours. */
static void delete_node(struct DList *list, struct DNode *node) {
    if (node->prev != NULL) {
        node->prev->next = node->next;
    } else {
        list->head = node->next; /* no prev: it was the head */
    }
    if (node->next != NULL) {
        node->next->prev = node->prev;
    } else {
        list->tail = node->prev; /* no next: it was the tail */
    }
    free(node);
}

static int delete_head(struct DList *list) {
    if (list->head == NULL) return 0;
    delete_node(list, list->head);
    return 1;
}

static int delete_tail(struct DList *list) {
    if (list->tail == NULL) return 0;
    delete_node(list, list->tail);
    return 1;
}

static struct DNode *find_value(struct DList *list, int value) {
    struct DNode *walk = list->head;
    while (walk != NULL && walk->value != value) walk = walk->next;
    return walk;
}

static int delete_value(struct DList *list, int value) {
    struct DNode *node = find_value(list, value);
    if (node == NULL) return 0;
    delete_node(list, node);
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

static void show(const struct DList *list) {
    printf("Result: ");
    print_forward(list);
    printf("\nBackward: ");
    print_backward(list);
    printf("\n");
}

static const int THREE[] = {10, 20, 30};
static const int FOUR[] = {10, 20, 30, 40};

static int demo_head(void) {
    struct DList list = {NULL, NULL};
    int ok = build(&list, THREE, 3);
    if (ok) {
        delete_head(&list);
        show(&list);
    }
    free_list(&list);
    return ok;
}

static int demo_tail(void) {
    struct DList list = {NULL, NULL};
    int ok = build(&list, THREE, 3);
    if (ok) {
        delete_tail(&list);
        show(&list);
    }
    free_list(&list);
    return ok;
}

static int demo_node(void) {
    struct DList list = {NULL, NULL};
    int ok = build(&list, FOUR, 4);
    if (ok) {
        delete_value(&list, 20);
        show(&list);
    }
    free_list(&list);
    return ok;
}

/* Boundary cases: an empty list, a single node (head and tail change together), a missing value. */
static int demo_boundaries(void) {
    struct DList empty = {NULL, NULL};
    printf("Delete head of empty list: %s\n", delete_head(&empty) ? "removed" : "nothing to remove");
    printf("Delete tail of empty list: %s\n", delete_tail(&empty) ? "removed" : "nothing to remove");

    static const int one[] = {7};
    struct DList single = {NULL, NULL};
    int ok = build(&single, one, 1);
    if (ok) {
        delete_head(&single);
        show(&single);
        printf("head and tail are both NULL: %s\n", single.head == NULL && single.tail == NULL ? "yes" : "no");
    }
    free_list(&single);
    if (!ok) return 0;

    struct DList list = {NULL, NULL};
    ok = build(&list, THREE, 3);
    if (ok) {
        printf("Delete value 99: %s\n", delete_value(&list, 99) ? "removed" : "not found");
        show(&list);
    }
    free_list(&list);
    return ok;
}

int main(void) {
    if (!demo_head() || !demo_tail() || !demo_node() || !demo_boundaries()) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
