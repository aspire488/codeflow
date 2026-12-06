#include <stdio.h>
#include <stddef.h>

/* An algorithm: Euclid's gcd. It has input (a, b), output (the gcd), is definite
   (every step is exact), effective (only % and comparison) and finite: the second
   number strictly shrinks every round, so it must reach 0. */
static unsigned gcd(unsigned a, unsigned b, unsigned *rounds) {
    *rounds = 0;
    while (b != 0) {
        unsigned r = a % b;
        a = b;
        b = r;
        (*rounds)++;
    }
    return a;
}

/* Time complexity is measured by COUNTING a chosen basic operation, not seconds.
   Here the basic operation is one comparison of an element with the target. */
static size_t search_cost(const int *a, size_t n, int target) {
    size_t comparisons = 0;
    for (size_t i = 0; i < n; i++) {
        comparisons++;
        if (a[i] == target) break;
    }
    return comparisons;
}

/* Space complexity counts EXTRA memory beyond the input.
   This sum needs a handful of variables, however long the array is: O(1). */
static long sum_in_place(const int *a, size_t n) {
    long total = 0;
    for (size_t i = 0; i < n; i++) total += a[i];
    return total;
}

/* This one stores a running prefix sum for every element: n extra slots, O(n). */
static long sum_with_prefix(const int *a, size_t n, long *prefix) {
    long total = 0;
    for (size_t i = 0; i < n; i++) {
        total += a[i];
        prefix[i] = total;
    }
    return n ? prefix[n - 1] : 0;
}

/* Counts how many times the inner statement runs for two nested loops. */
static unsigned long nested_count(unsigned n) {
    unsigned long count = 0;
    for (unsigned i = 0; i < n; i++)
        for (unsigned j = 0; j < n; j++) count++;
    return count;
}

int main(void) {
    unsigned rounds;
    printf("Result: gcd(48, 18) = %u\n", gcd(48, 18, &rounds));
    printf("  rounds: %u\n", rounds);
    unsigned trivial = gcd(7, 0, &rounds);   /* separate statement: argument evaluation order is unspecified */
    printf("gcd(7, 0) = %u after %u rounds (b is already 0, so it stops at once)\n", trivial, rounds);

    const int a[] = {7, 3, 9, 3, 5};
    const size_t n = sizeof a / sizeof a[0];
    printf("Search for 7: %zu comparison (best case)\n", search_cost(a, n, 7));
    printf("Search for 5: %zu comparisons (worst case, last element)\n", search_cost(a, n, 5));
    printf("Search for 4: %zu comparisons (worst case, absent)\n", search_cost(a, n, 4));
    size_t total = 0;
    const int distinct[] = {4, 8, 15, 16, 23};
    for (size_t i = 0; i < 5; i++) total += search_cost(distinct, 5, distinct[i]);
    printf("Average over 5 equally likely hits: %zu / 5 = %.1f comparisons\n", total, (double)total / 5.0);

    long prefix[5];
    printf("sum_in_place = %ld (extra space: constant)\n", sum_in_place(a, n));
    printf("sum_with_prefix = %ld (extra space: %zu longs)\n", sum_with_prefix(a, n, prefix), n);

    printf("Nested loops, operation count as n grows\n");
    for (unsigned size = 1; size <= 16; size *= 2) printf("  n = %2u -> %3lu\n", size, nested_count(size));
    return 0;
}
