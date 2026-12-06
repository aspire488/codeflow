#include <stdio.h>

struct Rec {
    int key;
    char name;
};

/* Selection sort on the key only. */
int main(void) {
    struct Rec r[] = {{3, 'x'}, {3, 'y'}, {1, 'z'}};
    int n = 3;
    for (int i = 0; i < n - 1; i++) {
        int min = i;
        for (int j = i + 1; j < n; j++) {
            if (r[j].key < r[min].key) min = j;
        }
        struct Rec t = r[i];
        r[i] = r[min];
        r[min] = t;
    }
    for (int i = 0; i < n; i++) printf("%d%c ", r[i].key, r[i].name);
    printf("\n");
    return 0;
}
