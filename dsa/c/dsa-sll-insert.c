#include <stdio.h>
#include <stdlib.h>

struct Node {
    int value;
    struct Node *next;
};

/* Returns a new node, or NULL if memory ran out. The caller must check. */
static struct Node *make_node(int value) {
    struct Node *node = malloc(sizeof *node);
    if (node != NULL) {
        node->value = value;
        node->next = NULL;
    }
    return node;
}

/* The head can change, so the function takes the address of the head pointer. */
static int insert_head(struct Node **head, int value) {
    struct Node *node = make_node(value);
    if (node == NULL) return 0;
    node->next = *head;
    *head = node;
    return 1;
}

static int insert_tail(struct Node **head, int value) {
    struct Node *node = make_node(value);
    if (node == NULL) return 0;
    if (*head == NULL) {
        *head = node;
        return 1;
    }
    struct Node *walk = *head;
    while (walk->next != NULL) walk = walk->next;
    walk->next = node;
    return 1;
}

static int insert_after(struct Node *target, int value) {
    if (target == NULL) return 0;
    struct Node *node = make_node(value);
    if (node == NULL) return 0;
    node->next = target->next;
    target->next = node;
    return 1;
}

/* Position 0 is the head. Returns 0 if pos is out of range or allocation fails. */
static int insert_at(struct Node **head, int pos, int value) {
    if (pos < 0) return 0;
    if (pos == 0) return insert_head(head, value);
    struct Node *walk = *head;
    for (int i = 0; i < pos - 1 && walk != NULL; i++) walk = walk->next;
    return insert_after(walk, value);
}

static struct Node *find_value(struct Node *head, int value) {
    while (head != NULL && head->value != value) head = head->next;
    return head;
}

/* Prints "10 20 30", or "(empty)" for an empty list. */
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

static int build(struct Node **head, const int *values, int count) {
    for (int i = 0; i < count; i++) {
        if (!insert_tail(head, values[i])) return 0;
    }
    return 1;
}

static const int SAMPLE[] = {10, 20, 30};

static int demo_head(void) {
    struct Node *list = NULL;
    int ok = build(&list, SAMPLE, 3) && insert_head(&list, 5);
    if (ok) {
        printf("Result: ");
        print_list(list);
    }
    free_list(list);
    return ok;
}

static int demo_tail(void) {
    struct Node *list = NULL;
    int ok = build(&list, SAMPLE, 3) && insert_tail(&list, 40);
    if (ok) {
        printf("Result: ");
        print_list(list);
    }
    free_list(list);
    return ok;
}

static int demo_position(void) {
    struct Node *list = NULL;
    int ok = build(&list, SAMPLE, 3) && insert_at(&list, 2, 15);
    if (ok) {
        printf("Result: ");
        print_list(list);
    }
    free_list(list);
    return ok;
}

static int demo_after(void) {
    struct Node *list = NULL;
    int ok = build(&list, SAMPLE, 3) && insert_after(find_value(list, 20), 25);
    if (ok) {
        printf("Result: ");
        print_list(list);
    }
    free_list(list);
    return ok;
}

/* Boundary cases: an empty list, a position past the end, a missing target. */
static int demo_boundaries(void) {
    struct Node *empty = NULL;
    int first = insert_at(&empty, 0, 1);
    int rejected = insert_at(&empty, 9, 2);
    if (first) {
        printf("Empty list, position 0: ");
        print_list(empty);
    }
    printf("Position 9 accepted: %s\n", rejected ? "yes" : "no");
    free_list(empty);

    struct Node *list = NULL;
    int ok = build(&list, SAMPLE, 3);
    int missing = ok && insert_after(find_value(list, 99), 1);
    if (ok) {
        printf("After a missing target accepted: %s\n", missing ? "yes" : "no");
        printf("Result: ");
        print_list(list);
    }
    free_list(list);
    return first && ok;
}

int main(void) {
    if (!demo_head() || !demo_tail() || !demo_position() || !demo_after() || !demo_boundaries()) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
