#include <stdio.h>

#define MAX_ACTIVITIES 12

/* Greedy rule: always take the compatible activity that finishes first.
   Sorting by finish time is a stable insertion sort. Returns how many were chosen. */
static int select_activities(const int start[], const int finish[], int n, int chosen[]) {
    int order[MAX_ACTIVITIES];
    for (int i = 0; i < n; i++) order[i] = i;
    for (int i = 1; i < n; i++) {
        int cur = order[i];
        int j = i - 1;
        while (j >= 0 && finish[order[j]] > finish[cur]) {
            order[j + 1] = order[j];
            j--;
        }
        order[j + 1] = cur;
    }

    int count = 0;
    int last_finish = -1;
    int have_last = 0;
    for (int k = 0; k < n; k++) {
        int i = order[k];
        if (!have_last || start[i] >= last_finish) {
            chosen[count++] = i + 1;
            last_finish = finish[i];
            have_last = 1;
            printf("  take activity %d [%d, %d)\n", i + 1, start[i], finish[i]);
        } else {
            printf("  skip activity %d [%d, %d): starts before %d\n", i + 1, start[i], finish[i], last_finish);
        }
    }
    return count;
}

static void print_result(const int chosen[], int count) {
    printf("Result: %d (", count);
    for (int i = 0; i < count; i++) printf("%s%d", i ? " " : "", chosen[i]);
    printf(")\n");
}

int main(void) {
    const int start[] = {1, 3, 0, 5, 3, 5, 6, 8, 8, 2, 12};
    const int finish[] = {4, 5, 6, 7, 9, 9, 10, 11, 12, 14, 16};
    int chosen[MAX_ACTIVITIES];
    int count = select_activities(start, finish, 11, chosen);
    print_result(chosen, count);

    /* Boundary cases: all overlap, a single activity, none. */
    const int s2[] = {1, 1, 1};
    const int f2[] = {5, 5, 5};
    count = select_activities(s2, f2, 3, chosen);
    print_result(chosen, count);
    count = select_activities(s2, f2, 1, chosen);
    print_result(chosen, count);
    count = select_activities(s2, f2, 0, chosen);
    printf("no activities: %d chosen\n", count);
    return 0;
}
