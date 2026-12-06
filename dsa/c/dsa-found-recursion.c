#include <stdio.h>

static int calls;        /* how many times fib_slow was entered */
static int max_depth;    /* deepest nesting reached */

/* Recursion needs a base case (stops) and a recursive case that moves toward it. */
static long factorial(int n) {
    if (n <= 1) return 1;                 /* base case */
    return n * factorial(n - 1);          /* smaller problem: n - 1 */
}

/* Each call gets its own n on the call stack; the stack unwinds on the way back. */
static void show_descent(int n, int depth) {
    printf("%*senter n=%d\n", depth * 2, "", n);
    if (n > 1) show_descent(n - 1, depth + 1);
    printf("%*sleave n=%d\n", depth * 2, "", n);
}

static long fib_slow(int n, int depth) {
    calls++;
    if (depth > max_depth) max_depth = depth;
    if (n < 2) return n;
    return fib_slow(n - 1, depth + 1) + fib_slow(n - 2, depth + 1);
}

/* Same answer with a loop: O(n) time, O(1) space, no call stack. */
static long fib_loop(int n) {
    long a = 0, b = 1;
    for (int i = 0; i < n; i++) {
        long next = a + b;
        a = b;
        b = next;
    }
    return a;
}

static long sum_to(int n) {
    if (n == 0) return 0;
    return n + sum_to(n - 1);
}

int main(void) {
    printf("Result: factorial(5) = %ld\n", factorial(5));
    printf("factorial(0) = %ld, factorial(1) = %ld (base cases)\n", factorial(0), factorial(1));
    printf("Call stack for show_descent(3)\n");
    show_descent(3, 0);
    printf("sum_to(100) = %ld, using 101 stacked calls\n", sum_to(100));

    for (int n = 5; n <= 20; n += 5) {
        calls = 0;
        max_depth = 0;
        long value = fib_slow(n, 0);
        printf("fib(%2d) = %4ld  calls: %5d  max depth: %2d  loop agrees: %s\n",
               n, value, calls, max_depth, value == fib_loop(n) ? "yes" : "no");
    }
    return 0;
}
