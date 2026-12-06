#include <stdio.h>
#include <stdlib.h>

/* Evaluates a postfix expression made of single digits and + - * / with an int stack. */
static int evaluate_postfix(const char *postfix) {
    int stack[16];
    int top = -1;
    for (const char *p = postfix; *p != '\0'; p++) {
        if (*p >= '0' && *p <= '9') {
            stack[++top] = *p - '0';
        } else {
            int right = stack[top--];
            int left = stack[top--];
            int value = 0;
            if (*p == '+') value = left + right;
            else if (*p == '-') value = left - right;
            else if (*p == '*') value = left * right;
            else value = left / right;
            stack[++top] = value;
        }
    }
    return stack[top];
}

int main(void) {
    printf("%d\n", evaluate_postfix("82/3-"));
    printf("%d\n", evaluate_postfix("28/3-"));
    printf("%d\n", evaluate_postfix("93-2/"));
    printf("%d\n", evaluate_postfix("123*+4-"));
    return EXIT_SUCCESS;
}
