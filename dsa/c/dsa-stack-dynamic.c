#include <stdio.h>
#include <stdlib.h>

/* A stack whose array doubles when it fills up. */
struct Stack {
    int *data;
    int top;
    int capacity;
};

static int init(struct Stack *s, int capacity) {
    s->data = malloc((size_t)capacity * sizeof *s->data);
    if (s->data == NULL) return 0;
    s->top = -1;
    s->capacity = capacity;
    return 1;
}

/* Returns 1 on success, 0 if growing failed. On failure the old array is kept, so nothing leaks. */
static int push(struct Stack *s, int value) {
    if (s->top == s->capacity - 1) {
        int bigger_capacity = s->capacity * 2;
        /* Assign to a temporary: if realloc fails it returns NULL and the old block is still ours. */
        int *bigger = realloc(s->data, (size_t)bigger_capacity * sizeof *bigger);
        if (bigger == NULL) return 0;
        s->data = bigger;
        printf("  grew from %d to %d slots\n", s->capacity, bigger_capacity);
        s->capacity = bigger_capacity;
    }
    s->top++;
    s->data[s->top] = value;
    return 1;
}

static int pop(struct Stack *s, int *value) {
    if (s->top == -1) return 0;
    *value = s->data[s->top];
    s->top--;
    return 1;
}

static void print_stack(const struct Stack *s) {
    printf("[");
    for (int i = 0; i <= s->top; i++) printf("%s%d", i ? " " : "", s->data[i]);
    printf("]  top=%d capacity=%d\n", s->top, s->capacity);
}

int main(void) {
    struct Stack s;
    if (!init(&s, 2)) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }

    int ok = 1;
    for (int v = 1; ok && v <= 5; v++) {
        printf("push %d\n", v);
        ok = push(&s, v);
        if (ok) {
            printf("  ");
            print_stack(&s);
        }
    }
    if (ok) {
        printf("Result: stack:");
        for (int i = 0; i <= s.top; i++) printf(" %d", s.data[i]);
        printf(" | overflow: 0 | underflow: 0 | capacity: %d\n", s.capacity);
    }

    int value = 0;
    while (ok && pop(&s, &value)) printf("pop %d, capacity stays %d\n", value, s.capacity);

    free(s.data);
    if (!ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
