#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX 64

/* Returns -1 if the brackets in text are balanced, otherwise the index where the problem was found. */
static int check(const char *text) {
    char stack[MAX];
    int where[MAX];
    int top = -1;
    size_t length = strlen(text);
    if (length >= MAX) return 0;

    for (size_t i = 0; i < length; i++) {
        char c = text[i];
        if (c == '(' || c == '[' || c == '{') {
            top++;
            stack[top] = c;
            where[top] = (int)i;
        } else if (c == ')' || c == ']' || c == '}') {
            if (top == -1) return (int)i; /* a closer with nothing open */
            char open = stack[top];
            int matches = (c == ')' && open == '(') || (c == ']' && open == '[') || (c == '}' && open == '{');
            if (!matches) return (int)i; /* the groups cross */
            top--;
        }
    }
    return top == -1 ? -1 : where[top]; /* leftover opener: report the nearest one */
}

static void report(const char *text) {
    int problem = check(text);
    printf("Text: %s\n", text);
    if (problem == -1) printf("Result: balanced\n");
    else printf("Result: unbalanced at %d\n", problem);
}

int main(void) {
    report("{a+(b*c)}[d]");
    report("abc");
    report("(a+b))");
    report("((a+b)");
    report("(a]");
    report(")(");
    report("");
    return EXIT_SUCCESS;
}
