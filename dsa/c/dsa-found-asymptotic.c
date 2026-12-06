#include <stdio.h>

/* The step count of an imagined algorithm: f(n) = 3n + 2. */
static long f(long n) { return 3 * n + 2; }

/* Counts how many times n can be halved before reaching 1: floor(log2 n). */
static int halvings(long n) {
    int count = 0;
    while (n > 1) {
        n /= 2;
        count++;
    }
    return count;
}

int main(void) {
    /* Big O: f(n) <= c * g(n) for all n >= n0. Claim: f is O(n) with c = 4, n0 = 2. */
    int upper_ok = 1;
    for (long n = 2; n <= 100000; n++)
        if (f(n) > 4 * n) upper_ok = 0;
    printf("f(n) <= 4n for every n from 2 to 100000: %s\n", upper_ok ? "yes" : "no");
    printf("f(1) = %ld but 4 * 1 = 4: the bound fails below n0, which is allowed\n", f(1));

    /* Omega: f(n) >= c * g(n). With c = 3 it holds from n = 1. */
    int lower_ok = 1;
    for (long n = 1; n <= 100000; n++)
        if (f(n) < 3 * n) lower_ok = 0;
    printf("f(n) >= 3n for every n from 1 to 100000: %s\n", lower_ok ? "yes" : "no");

    /* Theta: both at once, so f is squeezed between 3n and 4n and grows exactly like n. */
    printf("Result: f(n) is Theta(n), squeezed between 3n and 4n for n >= 2\n");

    /* A function that is NOT O(n): n * n eventually beats any constant times n. */
    long c = 100;
    long n = 1;
    while (n * n <= c * n) n++;
    printf("n*n first exceeds %ld*n at n = %ld; a bigger c only moves that point later\n", c, n);

    /* Asymptotic analysis: compare how the counts grow, ignoring constants. */
    printf("   n  log2n     n  n*log2n       n*n\n");
    for (long size = 1; size <= 1024; size *= 4) {
        int lg = halvings(size);
        printf("%4ld  %5d %5ld  %7ld  %8ld\n", size, lg, size, size * lg, size * size);
    }

    /* Doubling test: what happens to the count when n doubles? */
    printf("Doubling n from 1000 to 2000: f grows x%.3f, n*n grows x%.1f\n",
           (double)f(2000) / (double)f(1000), (double)(2000L * 2000L) / (double)(1000L * 1000L));
    return 0;
}
