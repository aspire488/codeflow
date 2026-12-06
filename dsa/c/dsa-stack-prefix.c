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

/* The expression is scanned backwards, so the associativity test flips:
   only ^ pops an equal operator here. That gives left-to-right grouping for a-b-c in the final prefix form. */
static int must_pop(char top, char current) {
    int a = precedence(top);
    int b = precedence(current);
    return a > b || (a == b && current == '^');
}

static void reverse(char *text, size_t length) {
    for (size_t i = 0; i < length / 2; i++) {
        char swap = text[i];
        text[i] = text[length - 1 - i];
        text[length - 1 - i] = swap;
    }
}

/* Returns 1 on success, 0 if the parentheses do not match or the input is too long. */
static int to_prefix(const char *infix, char *out) {
    char reversed[MAX];
    char stack[MAX];
    int top = -1;
    size_t n = 0;
    size_t length = strlen(infix);
    if (length >= MAX) return 0;

    /* Step 1: reverse the infix text and swap each bracket. */
    memcpy(reversed, infix, length + 1);
    reverse(reversed, length);
    for (size_t i = 0; i < length; i++) {
        if (reversed[i] == '(') reversed[i] = ')';
        else if (reversed[i] == ')') reversed[i] = '(';
    }
    printf("Reversed and swapped: %s\n", reversed);

    /* Step 2: the usual stack conversion. */
    for (size_t i = 0; i < length; i++) {
        char c = reversed[i];
        if (isalnum((unsigned char)c)) {
            out[n++] = c;
        } else if (c == '(') {
            stack[++top] = c;
        } else if (c == ')') {
            while (top >= 0 && stack[top] != '(') out[n++] = stack[top--];
            if (top < 0) return 0;
            top--;
        } else {
            while (top >= 0 && stack[top] != '(' && must_pop(stack[top], c)) out[n++] = stack[top--];
            stack[++top] = c;
        }
    }
    while (top >= 0) {
        if (stack[top] == '(') return 0;
        out[n++] = stack[top--];
    }
    out[n] = '\0';
    printf("Before the final reverse: %s\n", out);

    /* Step 3: reverse the output. */
    reverse(out, n);
    return 1;
}

static void convert(const char *infix) {
    char out[MAX];
    printf("Infix: %s\n", infix);
    if (to_prefix(infix, out)) printf("Result: %s\n", out);
    else printf("Result: invalid\n");
}

int main(void) {
    convert("a+b*c");
    convert("(a+b)*c");
    convert("a-b-c");
    convert("a^b^c");
    convert("a*(b+c)/d");
    convert("(a+b");
    return EXIT_SUCCESS;
}
