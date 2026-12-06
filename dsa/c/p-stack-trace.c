#include <stdio.h>
#include <stdlib.h>

static int stack[8];
static int top = -1;

static void push(int value) { stack[++top] = value; }
static int pop(void) { return stack[top--]; }
static int peek(void) { return stack[top]; }

int main(void) {
    push(5);
    push(2);
    push(8);
    int a = pop();
    int b = pop();
    printf("a=%d b=%d\n", a, b);
    push(b - a);
    push(a / b);
    printf("top=%d size=%d\n", peek(), top + 1);
    int first = pop();
    int second = pop();
    int third = pop();
    printf("%d %d %d\n", first, second, third);
    printf("empty=%d\n", top == -1);
    return EXIT_SUCCESS;
}
