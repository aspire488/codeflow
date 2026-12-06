#include <limits.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX 32

enum Outcome { VALUE, DIV_ZERO, TOO_FEW, INCOMPLETE, OVERFLOWED };

static int is_operator(const char *token) {
    return strlen(token) == 1 && strchr("+-*/", token[0]) != NULL;
}

/* Evaluates postfix (scan left to right) or prefix (scan right to left) with an operand stack.
   tokens holds count strings. On VALUE the answer is stored in *answer. */
static enum Outcome evaluate(const char *const *tokens, int count, int prefix, int trace, int *answer) {
    long long stack[MAX];
    int top = -1;
    for (int step = 0; step < count; step++) {
        const char *token = tokens[prefix ? count - 1 - step : step];
        if (!is_operator(token)) {
            stack[++top] = atoi(token);
        } else {
            if (top < 1) return TOO_FEW;
            long long first = stack[top--];
            long long second = stack[top--];
            /* Postfix: the value pushed first is the left operand. Prefix, read backwards: the first pop is the left operand. */
            long long left = prefix ? first : second;
            long long right = prefix ? second : first;
            long long result = 0;
            switch (token[0]) {
                case '+': result = left + right; break;
                case '-': result = left - right; break;
                case '*': result = left * right; break;
                default:
                    if (right == 0) return DIV_ZERO;
                    result = left / right;
            }
            if (result > INT_MAX || result < INT_MIN) return OVERFLOWED;
            stack[++top] = result;
        }
        if (trace) {
            printf("  read %-3s stack: [", token);
            for (int i = 0; i <= top; i++) printf("%s%lld", i ? " " : "", stack[i]);
            printf("]\n");
        }
    }
    if (top != 0) return INCOMPLETE;
    *answer = (int)stack[0];
    return VALUE;
}

static void run(const char *label, const char *const *tokens, int count, int prefix, int trace) {
    int answer = 0;
    printf("%s:", label);
    for (int i = 0; i < count; i++) printf(" %s", tokens[i]);
    printf("\n");
    enum Outcome outcome = evaluate(tokens, count, prefix, trace, &answer);
    switch (outcome) {
        case VALUE: printf("Result: %d\n", answer); break;
        case DIV_ZERO: printf("Result: error: division by zero\n"); break;
        case TOO_FEW: printf("Result: error: not enough operands\n"); break;
        case INCOMPLETE: printf("Result: error: expression is incomplete\n"); break;
        default: printf("Result: error: overflow\n");
    }
}

int main(void) {
    const char *const post1[] = { "2", "3", "4", "*", "+" };
    const char *const post2[] = { "8", "3", "-" };
    const char *const post3[] = { "5", "0", "/" };
    const char *const post4[] = { "1", "+" };
    const char *const post5[] = { "9999", "9999", "*", "9999", "*" };
    const char *const pre1[] = { "+", "2", "*", "3", "4" };
    const char *const pre2[] = { "-", "8", "3" };
    const char *const pre3[] = { "/", "5", "0" };
    const char *const pre4[] = { "+", "1", "2", "3" };

    run("Postfix", post1, 5, 0, 1);
    run("Postfix", post2, 3, 0, 0);
    run("Postfix", post3, 3, 0, 0);
    run("Postfix", post4, 2, 0, 0);
    run("Postfix", post5, 5, 0, 0);
    run("Prefix", pre1, 5, 1, 1);
    run("Prefix", pre2, 3, 1, 0);
    run("Prefix", pre3, 3, 1, 0);
    run("Prefix", pre4, 4, 1, 0);
    return EXIT_SUCCESS;
}
