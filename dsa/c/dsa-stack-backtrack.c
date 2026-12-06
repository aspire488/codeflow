#include <stdio.h>
#include <stdlib.h>

#define ROWS 5
#define COLS 5

/* '#' is a wall, '.' is open. The walk goes from (0,0) to (4,4). */
static const char MAZE[ROWS][COLS + 1] = {
    ".....",
    ".###.",
    "...#.",
    "##.#.",
    "..#.."
};

struct Frame {
    int row;
    int col;
    int next_dir; /* which direction to try next from this cell: 0 down, 1 right, 2 up, 3 left */
};

static const int DR[4] = { 1, 0, -1, 0 };
static const int DC[4] = { 0, 1, 0, -1 };

int main(void) {
    struct Frame stack[ROWS * COLS];
    int seen[ROWS][COLS] = {{0}};
    int top = -1;
    int backtracks = 0;

    stack[++top] = (struct Frame){ 0, 0, 0 };
    seen[0][0] = 1;

    while (top >= 0) {
        struct Frame *cell = &stack[top];
        if (cell->row == ROWS - 1 && cell->col == COLS - 1) break; /* reached the exit */

        int moved = 0;
        while (cell->next_dir < 4 && !moved) {
            int d = cell->next_dir++;
            int r = cell->row + DR[d];
            int c = cell->col + DC[d];
            if (r >= 0 && r < ROWS && c >= 0 && c < COLS && MAZE[r][c] == '.' && !seen[r][c]) {
                seen[r][c] = 1;
                stack[++top] = (struct Frame){ r, c, 0 }; /* cell is stale after this push */
                moved = 1;
            }
        }
        if (!moved) {
            /* Dead end: every direction was tried. Pop and let the cell below try its next direction. */
            printf("dead end at (%d,%d), backtrack\n", cell->row, cell->col);
            top--;
            backtracks++;
        }
    }

    if (top < 0) {
        printf("Result: no path\n");
        return EXIT_SUCCESS;
    }

    char drawn[ROWS][COLS + 1];
    for (int r = 0; r < ROWS; r++)
        for (int c = 0; c <= COLS; c++) drawn[r][c] = MAZE[r][c];
    for (int i = 0; i <= top; i++) drawn[stack[i].row][stack[i].col] = '*';

    printf("Path found, drawn with *:\n");
    for (int r = 0; r < ROWS; r++) printf("%s\n", drawn[r]);
    printf("Result: path length %d, backtracks %d\n", top + 1, backtracks);
    return EXIT_SUCCESS;
}
