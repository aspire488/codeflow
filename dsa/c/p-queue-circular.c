#include <stdio.h>
#include <stdlib.h>

#define CAP 3

static int data[CAP];
static int front = 0;
static int rear = CAP - 1;
static int count = 0;

static int enqueue(int value) {
    if (count == CAP) return 0;
    rear = (rear + 1) % CAP;
    data[rear] = value;
    count++;
    return 1;
}

static int dequeue(void) {
    int value = data[front];
    front = (front + 1) % CAP;
    count--;
    return value;
}

int main(void) {
    enqueue(10);
    enqueue(20);
    enqueue(30);
    printf("full: enqueue(40) gives %d\n", enqueue(40));
    printf("dequeue %d\n", dequeue());
    printf("dequeue %d\n", dequeue());
    enqueue(50);
    enqueue(60);
    printf("front=%d rear=%d count=%d\n", front, rear, count);
    while (count > 0) printf("dequeue %d\n", dequeue());
    printf("front=%d rear=%d count=%d\n", front, rear, count);
    return EXIT_SUCCESS;
}
