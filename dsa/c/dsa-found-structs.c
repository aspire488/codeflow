#include <stdio.h>
#include <stddef.h>
#include <string.h>

struct Point {
    int x;
    int y;
};

/* A struct groups different types under one name. Structs can contain structs. */
struct Student {
    int id;
    struct Point seat;
    int marks[3];
};

/* Passing a struct by value copies all of it; the original cannot change. */
static void move_by_value(struct Point p) {
    p.x += 100;
}

/* Passing its address lets the function change the original. -> means (*p).member. */
static void move_by_pointer(struct Point *p) {
    p->x += 100;
}

static int total_marks(const struct Student *s) {
    int total = 0;
    for (int i = 0; i < 3; i++) total += s->marks[i];
    return total;
}

/* Same members, different order: padding bytes depend on the order. */
struct Wasteful { char tag; int id; char flag; };
struct Packed { int id; char tag; char flag; };

int main(void) {
    struct Student s = {7, {2, 5}, {80, 90, 70}};
    printf("Student %d sits at (%d, %d), total marks %d\n", s.id, s.seat.x, s.seat.y, total_marks(&s));

    struct Point p = {1, 2};
    move_by_value(p);
    printf("After move_by_value: x = %d (unchanged)\n", p.x);
    move_by_pointer(&p);
    printf("After move_by_pointer: x = %d\n", p.x);

    struct Point copy = p;      /* assignment copies every member */
    copy.y = 99;
    printf("copy.y = %d, original p.y = %d (independent copies)\n", copy.y, p.y);

    /* An array of structs: records stored one after another in memory. */
    struct Student cls[3] = {{1, {0, 0}, {50, 60, 70}}, {2, {0, 1}, {90, 80, 85}}, {3, {0, 2}, {40, 45, 50}}};
    int best = 0;
    for (int i = 1; i < 3; i++)
        if (total_marks(&cls[i]) > total_marks(&cls[best])) best = i;
    printf("Result: best student id %d with total %d\n", cls[best].id, total_marks(&cls[best]));

    printf("Member offsets in struct Student: id %zu, seat %zu, marks %zu, size %zu\n",
           offsetof(struct Student, id), offsetof(struct Student, seat), offsetof(struct Student, marks), sizeof(struct Student));
    printf("struct Wasteful {char; int; char}: offsets %zu %zu %zu, size %zu\n",
           offsetof(struct Wasteful, tag), offsetof(struct Wasteful, id), offsetof(struct Wasteful, flag), sizeof(struct Wasteful));
    printf("struct Packed {int; char; char}: offsets %zu %zu %zu, size %zu\n",
           offsetof(struct Packed, id), offsetof(struct Packed, tag), offsetof(struct Packed, flag), sizeof(struct Packed));

    struct Student blank;
    memset(&blank, 0, sizeof blank);
    printf("Zeroed student: id %d, marks[2] %d\n", blank.id, blank.marks[2]);
    return 0;
}
