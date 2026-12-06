#include <stdio.h>

#define MAX_ITEMS 8

/* Greedy fractional knapsack. Items may be split, so taking the best value per weight first is optimal.
   Order is chosen with integer cross-multiplication to avoid floating-point ties. */
static double fractional_knapsack(const int weight[], const int value[], int n, int capacity) {
    int order[MAX_ITEMS];
    for (int i = 0; i < n; i++) order[i] = i;
    /* Insertion sort by value/weight, best first; stable, so ties keep input order. */
    for (int i = 1; i < n; i++) {
        int cur = order[i];
        int j = i - 1;
        while (j >= 0 && value[order[j]] * weight[cur] < value[cur] * weight[order[j]]) {
            order[j + 1] = order[j];
            j--;
        }
        order[j + 1] = cur;
    }

    double total = 0.0;
    int room = capacity;
    for (int k = 0; k < n; k++) {
        int i = order[k];
        if (room == 0) {
            printf("  item %d skipped: no room\n", i + 1);
        } else if (weight[i] <= room) {
            room -= weight[i];
            total += value[i];
            printf("  item %d (weight %d): take all, value +%d, room left %d\n", i + 1, weight[i], value[i], room);
        } else {
            double part = (double)value[i] * room / weight[i];
            total += part;
            printf("  item %d (weight %d): take %d/%d, value +%.2f, now full\n", i + 1, weight[i], room, weight[i], part);
            room = 0;
        }
    }
    return total;
}

int main(void) {
    const int weight[] = {10, 20, 30};
    const int value[] = {60, 100, 120};
    printf("Capacity 50:\n");
    double best = fractional_knapsack(weight, value, 3, 50);
    printf("Result: %.2f\n", best);

    const int w2[] = {1, 2, 3};
    const int v2[] = {6, 10, 12};
    printf("Capacity 5:\n");
    double second = fractional_knapsack(w2, v2, 3, 5);
    printf("Result: %.2f\n", second);

    /* Boundary cases: zero capacity, and a knapsack bigger than everything. */
    printf("Capacity 0 gives %.2f\n", fractional_knapsack(weight, value, 3, 0));
    printf("Capacity 100 gives %.2f (everything fits)\n", fractional_knapsack(weight, value, 3, 100));
    return 0;
}
