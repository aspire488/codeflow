#include <stdio.h>
#include <stdlib.h>

#define CAP 4

static int data[CAP];
static int front = 0;
static int rear = -1;

/* A linear queue: front and rear only ever move right. */
static int enqueue(int value) {
    if (rear == CAP - 1) return 0;
    data[++rear] = value;
    return 1;
}

static int dequeue(void) { return data[front++]; }

int main(void) {
    for (int v = 1; v <= 5; v++) printf("enqueue %d: %d\n", v, enqueue(v));
    printf("dequeue %d\n", dequeue());
    printf("dequeue %d\n", dequeue());
    printf("enqueue 6: %d\n", enqueue(6));
    printf("empty: %d\n", front > rear);
    printf("front=%d rear=%d\n", front, rear);
    return EXIT_SUCCESS;
}
