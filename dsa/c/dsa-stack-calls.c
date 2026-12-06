#include <stdio.h>
#include <stdlib.h>

static int deepest = 0;

/* Each call to fact gets its own frame on the call stack, holding its own copy of k.
   depth counts how many frames are active, so the program can show what the call stack looks like. */
static int fact(int k, int depth) {
    if (depth > deepest) deepest = depth;
    printf("%*scall   fact(%d)   frames now: %d\n", (depth - 1) * 2, "", k, depth);
    int value;
    if (k <= 1) {
        value = 1; /* base case: no further call, so the recursion stops */
    } else {
        int inner = fact(k - 1, depth + 1);
        value = k * inner;
    }
    printf("%*sreturn fact(%d) = %d\n", (depth - 1) * 2, "", k, value);
    return value;
}

/* The same job with an explicit stack of pending values, no recursion. */
static int fact_with_own_stack(int n) {
    int pending[16];
    int top = -1;
    for (int k = n; k > 1; k--) pending[++top] = k; /* "calls" waiting for the result below them */
    int value = 1;
    while (top >= 0) value *= pending[top--];
    return value;
}

int main(void) {
    int n = 4;
    int result = fact(n, 1);
    printf("Result: fact(%d) = %d | max depth: %d\n", n, result, deepest);

    deepest = 0;
    result = fact(0, 1);
    printf("Result: fact(0) = %d | max depth: %d\n", result, deepest);

    printf("Same answer with an explicit stack: %d\n", fact_with_own_stack(n));
    return EXIT_SUCCESS;
}
