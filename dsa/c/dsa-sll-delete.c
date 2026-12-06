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

/* Builds a list from an array; on failure the partial list is still freeable. */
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

/* Every delete returns 1 if it removed a node and 0 if there was nothing to remove. */
static int delete_head(struct Node **head) {
    if (*head == NULL) return 0;
    struct Node *victim = *head;
    *head = victim->next;
    free(victim);
    return 1;
}

static int delete_tail(struct Node **head) {
    if (*head == NULL) return 0;
    if ((*head)->next == NULL) {
        free(*head);
        *head = NULL;
        return 1;
    }
    struct Node *walk = *head;
    while (walk->next->next != NULL) walk = walk->next;
    free(walk->next);
    walk->next = NULL;
    return 1;
}

static int delete_at(struct Node **head, int pos) {
    if (*head == NULL || pos < 0) return 0;
    if (pos == 0) return delete_head(head);
    struct Node *walk = *head;
    for (int i = 0; i < pos - 1 && walk != NULL; i++) walk = walk->next;
    if (walk == NULL || walk->next == NULL) return 0;
    struct Node *victim = walk->next;
    walk->next = victim->next; /* read victim->next BEFORE the free below */
    free(victim);
    return 1;
}

/* Removes the first node holding value. prev trails cur so we can bypass it. */
static int delete_value(struct Node **head, int value) {
    struct Node *prev = NULL;
    struct Node *cur = *head;
    while (cur != NULL && cur->value != value) {
        prev = cur;
        cur = cur->next;
    }
    if (cur == NULL) return 0;
    if (prev == NULL) {
        *head = cur->next;
    } else {
        prev->next = cur->next;
    }
    free(cur);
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

static const int FOUR[] = {10, 20, 30, 40};
static const int THREE[] = {10, 20, 30};
static const int DUPS[] = {10, 20, 30, 20};

static int demo_head(void) {
    struct Node *list = NULL;
    int ok = build(&list, THREE, 3);
    if (ok) {
        delete_head(&list);
        printf("Result: ");
        print_list(list);
    }
    free_list(list);
    return ok;
}

static int demo_tail(void) {
    struct Node *list = NULL;
    int ok = build(&list, THREE, 3);
    if (ok) {
        delete_tail(&list);
        printf("Result: ");
        print_list(list);
    }
    free_list(list);
    return ok;
}

static int demo_position(void) {
    struct Node *list = NULL;
    int ok = build(&list, FOUR, 4);
    if (ok) {
        delete_at(&list, 2);
        printf("Result: ");
        print_list(list);
    }
    free_list(list);
    return ok;
}

static int demo_value(void) {
    struct Node *list = NULL;
    int ok = build(&list, DUPS, 4);
    if (ok) {
        delete_value(&list, 20);
        printf("Result: ");
        print_list(list);
    }
    free_list(list);
    return ok;
}

/* Boundary cases: empty list, a single node, a bad position, a missing value. */
static int demo_boundaries(void) {
    struct Node *empty = NULL;
    printf("Delete head of empty list: %s\n", delete_head(&empty) ? "removed" : "nothing to remove");
    printf("Delete tail of empty list: %s\n", delete_tail(&empty) ? "removed" : "nothing to remove");
    printf("Result: ");
    print_list(empty);

    static const int one[] = {7};
    struct Node *single = NULL;
    int ok = build(&single, one, 1);
    if (ok) {
        delete_tail(&single);
        printf("Result: ");
        print_list(single);
    }
    free_list(single);
    if (!ok) return 0;

    struct Node *list = NULL;
    ok = build(&list, THREE, 3);
    if (ok) {
        printf("Delete position 9: %s\n", delete_at(&list, 9) ? "removed" : "rejected");
        printf("Delete position 3: %s\n", delete_at(&list, 3) ? "removed" : "rejected");
        printf("Delete position -1: %s\n", delete_at(&list, -1) ? "removed" : "rejected");
        printf("Delete value 99: %s\n", delete_value(&list, 99) ? "removed" : "not found");
        printf("Result: ");
        print_list(list);
    }
    free_list(list);
    return ok;
}

int main(void) {
    if (!demo_head() || !demo_tail() || !demo_position() || !demo_value() || !demo_boundaries()) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
