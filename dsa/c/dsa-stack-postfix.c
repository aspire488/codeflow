#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX 64

static int precedence(char op) {
    if (op == '^') return 3;
    if (op == '*' || op == '/') return 2;
    if (op == '+' || op == '-') return 1;
    return 0;
}

/* Left-associative operators pop an equal operator; ^ is right-associative, so it does not. */
static int must_pop(char top, char current) {
    int a = precedence(top);
    int b = precedence(current);
    return a > b || (a == b && current != '^');
}

static void print_stack(const char *stack, int top) {
    printf("  stack: [");
    for (int i = 0; i <= top; i++) printf("%s%c", i ? " " : "", stack[i]);
    printf("]\n");
}

/* Converts infix to postfix. Returns 1 on success, 0 if the parentheses do not match or the input is too long. */
static int to_postfix(const char *infix, char *out, int trace) {
    char stack[MAX];
    int top = -1;
    size_t n = 0;
    if (strlen(infix) >= MAX) return 0;

    for (size_t i = 0; infix[i] != '\0'; i++) {
        char c = infix[i];
        if (isalnum((unsigned char)c)) {
            out[n++] = c;
        } else if (c == '(') {
            stack[++top] = c;
        } else if (c == ')') {
            while (top >= 0 && stack[top] != '(') out[n++] = stack[top--];
            if (top < 0) return 0; /* no matching "(" */
            top--;                 /* discard the "(" */
        } else {
            while (top >= 0 && stack[top] != '(' && must_pop(stack[top], c)) out[n++] = stack[top--];
            stack[++top] = c;
        }
        if (trace) {
            out[n] = '\0';
            printf("read '%c' -> output \"%s\"\n", c, out);
            print_stack(stack, top);
        }
    }
    while (top >= 0) {
        if (stack[top] == '(') return 0; /* "(" never closed */
        out[n++] = stack[top--];
    }
    out[n] = '\0';
    return 1;
}

static void convert(const char *infix, int trace) {
    char out[MAX];
    printf("Infix: %s\n", infix);
    if (to_postfix(infix, out, trace)) printf("Result: %s\n", out);
    else printf("Result: invalid\n");
}

int main(void) {
    convert("a+b*c", 1);
    convert("(a+b)*c", 0);
    convert("a-b-c", 0);
    convert("a^b^c", 0);
    convert("a+b*(c^d-e)", 0);
    convert("(a+b", 0);
    convert("a+b)", 0);
    return EXIT_SUCCESS;
}
