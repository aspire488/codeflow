#include <stdio.h>
#include <stdlib.h>

/* The ADT: what a stack of integers promises, with no hint of how it is stored.
   A user of this interface can call these four operations and nothing else.
   In a real project this block is the header file; the implementation hides below it. */
struct IntStack;
static struct IntStack *stack_create(size_t capacity);
static int stack_push(struct IntStack *s, int value);   /* 1 on success, 0 if full */
static int stack_pop(struct IntStack *s, int *out);     /* 1 on success, 0 if empty */
static void stack_destroy(struct IntStack *s);

/* ---- implementation: one possible way to store it (an array). Could be a list instead. ---- */
struct IntStack {
    int *items;
    size_t top;       /* number of items stored */
    size_t capacity;
};

static struct IntStack *stack_create(size_t capacity) {
    struct IntStack *s = malloc(sizeof *s);
    if (s == NULL) return NULL;
    s->items = malloc((capacity ? capacity : 1) * sizeof *s->items);
    if (s->items == NULL) {
        free(s);
        return NULL;
    }
    s->top = 0;
    s->capacity = capacity;
    return s;
}

static int stack_push(struct IntStack *s, int value) {
    if (s->top == s->capacity) return 0;
    s->items[s->top++] = value;
    return 1;
}

static int stack_pop(struct IntStack *s, int *out) {
    if (s->top == 0) return 0;
    *out = s->items[--s->top];
    return 1;
}

static void stack_destroy(struct IntStack *s) {
    if (s == NULL) return;
    free(s->items);
    free(s);
}

/* ---- client code: uses only the four operations above. ---- */
int main(void) {
    struct IntStack *s = stack_create(3);
    if (s == NULL) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    int value;

    for (int v = 1; v <= 3; v++) stack_push(s, v * 10);
    printf("Push on a full stack accepted: %s\n", stack_push(s, 99) ? "yes" : "no");

    printf("Result: pops");
    while (stack_pop(s, &value)) printf(" %d", value);
    printf("\n");
    printf("Pop on an empty stack accepted: %s\n", stack_pop(s, &value) ? "yes" : "no");

    stack_destroy(s);
    return EXIT_SUCCESS;
}
