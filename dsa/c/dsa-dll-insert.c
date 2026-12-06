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

static int insert_head(struct DList *list, int value) {
    struct DNode *node = make_node(value);
    if (node == NULL) return 0;
    node->next = list->head;
    if (list->head != NULL) {
        list->head->prev = node;
    } else {
        list->tail = node; /* first node: it is both ends */
    }
    list->head = node;
    return 1;
}

/* O(1) because tail already points at the end: no walk. */
static int insert_tail(struct DList *list, int value) {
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

static int length_of(const struct DList *list) {
    int length = 0;
    for (const struct DNode *walk = list->head; walk != NULL; walk = walk->next) length++;
    return length;
}

/* Valid positions are 0..length. Both ends reuse the functions above. */
static int insert_at(struct DList *list, int pos, int value) {
    int length = length_of(list);
    if (pos < 0 || pos > length) return 0;
    if (pos == 0) return insert_head(list, value);
    if (pos == length) return insert_tail(list, value);
    struct DNode *walk = list->head;
    for (int i = 0; i < pos - 1; i++) walk = walk->next;
    struct DNode *node = make_node(value);
    if (node == NULL) return 0;
    node->prev = walk; /* the new node's own links first... */
    node->next = walk->next;
    walk->next->prev = node; /* ...then the neighbours learn about it */
    walk->next = node;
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
        if (!insert_tail(list, values[i])) return 0;
    }
    return 1;
}

/* Prints the forward order as the cross-checked result, then the backward order as proof that prev agrees. */
static void show(const struct DList *list) {
    printf("Result: ");
    print_forward(list);
    printf("\nBackward: ");
    print_backward(list);
    printf("\n");
}

static const int SAMPLE[] = {10, 20, 30};

static int demo_head(void) {
    struct DList list = {NULL, NULL};
    int ok = build(&list, SAMPLE, 3) && insert_head(&list, 5);
    if (ok) show(&list);
    free_list(&list);
    return ok;
}

static int demo_tail(void) {
    struct DList list = {NULL, NULL};
    int ok = build(&list, SAMPLE, 3) && insert_tail(&list, 40);
    if (ok) show(&list);
    free_list(&list);
    return ok;
}

static int demo_position(int pos, int value) {
    struct DList list = {NULL, NULL};
    int ok = build(&list, SAMPLE, 3);
    if (ok) {
        int placed = insert_at(&list, pos, value);
        printf("Position %d accepted: %s\n", pos, placed ? "yes" : "no");
        if (!placed && pos >= 0 && pos <= 3) ok = 0; /* a valid position failing means malloc failed */
        show(&list);
    }
    free_list(&list);
    return ok;
}

static int demo_empty(void) {
    struct DList list = {NULL, NULL};
    int ok = insert_at(&list, 0, 1);
    if (ok) show(&list);
    printf("One node, position 5 accepted: %s\n", insert_at(&list, 5, 2) ? "yes" : "no");
    free_list(&list);
    return ok;
}

int main(void) {
    if (!demo_head() || !demo_tail() || !demo_position(1, 15) || !demo_position(3, 40) || !demo_position(0, 5) || !demo_position(9, 99) || !demo_position(-1, 99) || !demo_empty()) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
