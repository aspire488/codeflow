#include <stdio.h>
#include <stddef.h>

#define CAPACITY 6

/* A fixed-capacity array plus a counter. data[0..n-1] is the array;
   the slots after n are spare room, not elements. */
struct IntArray {
    int data[CAPACITY];
    size_t n;
};

enum Status { OK, OVERFLOW_ERR, BAD_POSITION, UNDERFLOW_ERR };

static void load(struct IntArray *arr, const int *values, size_t count) {
    arr->n = 0;
    for (size_t i = 0; i < count && i < CAPACITY; i++) arr->data[arr->n++] = values[i];
}

/* Insert at pos (0..n). Shifts the tail right, starting from the last element. */
static enum Status insert_at(struct IntArray *arr, long pos, int value, size_t *shifts) {
    *shifts = 0;
    if (arr->n == CAPACITY) return OVERFLOW_ERR;
    if (pos < 0 || (size_t)pos > arr->n) return BAD_POSITION;
    for (size_t i = arr->n; i > (size_t)pos; i--) {
        arr->data[i] = arr->data[i - 1];
        (*shifts)++;
    }
    arr->data[pos] = value;
    arr->n++;
    return OK;
}

/* Delete at pos (0..n-1). Shifts the tail left, starting from pos. */
static enum Status delete_at(struct IntArray *arr, long pos, size_t *shifts) {
    *shifts = 0;
    if (arr->n == 0) return UNDERFLOW_ERR;
    if (pos < 0 || (size_t)pos >= arr->n) return BAD_POSITION;
    for (size_t i = (size_t)pos; i + 1 < arr->n; i++) {
        arr->data[i] = arr->data[i + 1];
        (*shifts)++;
    }
    arr->n--;
    return OK;
}

static void report(const struct IntArray *arr, enum Status status, size_t shifts) {
    printf("Result: ");
    if (arr->n == 0) printf("(empty)");
    for (size_t i = 0; i < arr->n; i++) printf("%d%s", arr->data[i], i + 1 < arr->n ? " " : "");
    if (status == OVERFLOW_ERR) printf(" (overflow)");
    if (status == BAD_POSITION) printf(" (invalid position)");
    if (status == UNDERFLOW_ERR) printf(" (underflow)");
    printf("\n  shifts: %zu\n", shifts);
}

int main(void) {
    const int base[] = {10, 20, 30};
    struct IntArray arr;
    size_t shifts;
    enum Status status;

    printf("Insert 99 at position 1 of 10 20 30\n");
    load(&arr, base, 3);
    status = insert_at(&arr, 1, 99, &shifts);
    report(&arr, status, shifts);

    printf("Insert 99 at the end (position 3)\n");
    load(&arr, base, 3);
    status = insert_at(&arr, 3, 99, &shifts);
    report(&arr, status, shifts);

    printf("Insert 99 at the front (position 0)\n");
    load(&arr, base, 3);
    status = insert_at(&arr, 0, 99, &shifts);
    report(&arr, status, shifts);

    printf("Insert at position 7 (invalid)\n");
    load(&arr, base, 3);
    status = insert_at(&arr, 7, 99, &shifts);
    report(&arr, status, shifts);

    printf("Insert into a full array\n");
    const int full[CAPACITY] = {1, 2, 3, 4, 5, 6};
    load(&arr, full, CAPACITY);
    status = insert_at(&arr, 0, 99, &shifts);
    report(&arr, status, shifts);

    printf("Delete position 1 of 10 20 30 40\n");
    const int four[] = {10, 20, 30, 40};
    load(&arr, four, 4);
    status = delete_at(&arr, 1, &shifts);
    report(&arr, status, shifts);

    printf("Delete the last element\n");
    load(&arr, four, 4);
    status = delete_at(&arr, 3, &shifts);
    report(&arr, status, shifts);

    printf("Delete the only element\n");
    load(&arr, four, 1);
    status = delete_at(&arr, 0, &shifts);
    report(&arr, status, shifts);

    printf("Delete from an empty array\n");
    status = delete_at(&arr, 0, &shifts);
    report(&arr, status, shifts);

    printf("Delete position 9 (invalid)\n");
    load(&arr, four, 4);
    status = delete_at(&arr, 9, &shifts);
    report(&arr, status, shifts);
    return 0;
}
