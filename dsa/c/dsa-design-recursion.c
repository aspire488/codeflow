#include <stdio.h>

static int depth_reached = 0;

/* Every recursive function needs a base case that stops, and a call on a smaller input. */
static long factorial(int n, int depth) {
    if (depth > depth_reached) depth_reached = depth;
    if (n <= 1) return 1; /* base case */
    return n * factorial(n - 1, depth + 1);
}

/* Recursion on an array: the sum is the first element plus the sum of the rest. */
static int sum_array(const int a[], int n) {
    if (n == 0) return 0; /* empty array: nothing to add */
    return a[0] + sum_array(a + 1, n - 1);
}

static int moves = 0;

/* Tower of Hanoi: to move n discs from `from` to `to`, move n-1 out of the way,
   move the biggest, then move the n-1 on top of it. */
static void hanoi(int n, char from, char to, char spare, int print) {
    if (n == 0) return;
    hanoi(n - 1, from, spare, to, print);
    moves++;
    if (print) printf("  move disc %d from %c to %c\n", n, from, to);
    hanoi(n - 1, spare, to, from, print);
}

int main(void) {
    long five = factorial(5, 1); /* a separate statement: printf arguments have no guaranteed order */
    printf("5! = %ld (deepest call: %d)\n", five, depth_reached);
    long zero = factorial(0, 1);
    printf("0! = %ld\n", zero);

    const int a[] = {4, 8, 15, 16};
    printf("sum of 4 numbers = %d, sum of none = %d\n", sum_array(a, 4), sum_array(a, 0));

    printf("Hanoi with 3 discs:\n");
    hanoi(3, 'A', 'C', 'B', 1);
    printf("moves for 3 discs: %d\n", moves);
    moves = 0;
    hanoi(10, 'A', 'C', 'B', 0);
    printf("moves for 10 discs: %d (2^10 - 1)\n", moves);
    printf("Result: %d\n", moves);
    return 0;
}
