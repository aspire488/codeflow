#include <stdio.h>
#include <stdlib.h>

struct DNode {
    int value;
    struct DNode *prev;
    struct DNode *next;
};

/* The list owns every node reachable from head. Only the list code may free them. */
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

/* Cuts a node out of the list but does NOT free it: ownership passes to the caller. */
static void detach(struct DList *list, struct DNode *node) {
    if (node->prev != NULL) {
        node->prev->next = node->next;
    } else {
        list->head = node->next;
    }
    if (node->next != NULL) {
        node->next->prev = node->prev;
    } else {
        list->tail = node->prev;
    }
    node->prev = NULL;
    node->next = NULL;
}

/* Re-attaches a detached node at the front. No malloc and no free: the same memory is reused. */
static void attach_front(struct DList *list, struct DNode *node) {
    node->next = list->head;
    if (list->head != NULL) {
        list->head->prev = node;
    } else {
        list->tail = node;
    }
    list->head = node;
}

/* Frees every node and returns how many. Resetting the list makes a second call harmless. */
static int destroy(struct DList *list) {
    int freed = 0;
    struct DNode *walk = list->head;
    while (walk != NULL) {
        struct DNode *next = walk->next; /* read next BEFORE free: after free the node is gone */
        free(walk);
        walk = next;
        freed++;
    }
    list->head = NULL;
    list->tail = NULL;
    return freed;
}

static void print_forward(const struct DList *list) {
    if (list->head == NULL) {
        printf("(empty)\n");
        return;
    }
    for (const struct DNode *walk = list->head; walk != NULL; walk = walk->next) {
        printf("%d%s", walk->value, walk->next != NULL ? " " : "\n");
    }
}

static void print_backward(const struct DList *list) {
    if (list->tail == NULL) {
        printf("(empty)\n");
        return;
    }
    for (const struct DNode *walk = list->tail; walk != NULL; walk = walk->prev) {
        printf("%d%s", walk->value, walk->prev != NULL ? " " : "\n");
    }
}

int main(void) {
    static const int values[] = {10, 20, 30, 40};
    struct DList list = {NULL, NULL};
    for (int i = 0; i < 4; i++) {
        if (!append(&list, values[i])) {
            destroy(&list);
            fprintf(stderr, "out of memory\n");
            return EXIT_FAILURE;
        }
    }
    printf("Start: ");
    print_forward(&list);

    /* Move 30 to the front without allocating: detach, then attach. */
    struct DNode *moved = list.tail->prev;
    printf("Moving node %d to the front\n", moved->value);
    detach(&list, moved);
    attach_front(&list, moved);
    moved = NULL; /* the list owns the node again; do not keep a second owner around */
    printf("Forward:  ");
    print_forward(&list);
    printf("Backward: ");
    print_backward(&list);

    /* Delete the head the safe way: copy what you need, unlink, free, then forget the pointer. */
    struct DNode *victim = list.head;
    int gone = victim->value;
    detach(&list, victim);
    free(victim);
    victim = NULL; /* a NULL pointer fails loudly; a dangling one fails silently */
    printf("Freed %d. Now: ", gone);
    print_forward(&list);

    printf("Nodes freed by destroy: %d\n", destroy(&list));
    printf("Nodes freed by a second destroy: %d\n", destroy(&list));
    return EXIT_SUCCESS;
}
