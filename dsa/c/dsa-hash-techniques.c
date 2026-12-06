#include <stdio.h>
#include <stdint.h>

/* Division method: remainder after dividing by the table size. Pick a prime size. */
static unsigned hash_division(unsigned key, unsigned size) {
    return key % size;
}

/* Multiplication method for a table of 2^bits slots.
   Multiply by 2654435769 (about 2^32 divided by the golden ratio), keep the low 32 bits,
   then take the top `bits` bits. unsigned overflow wraps, which is defined behaviour. */
static unsigned hash_multiplication(uint32_t key, unsigned bits) {
    uint32_t product = key * 2654435769u;
    return product >> (32 - bits);
}

/* Folding: cut the key into two-digit pieces, add the pieces, then reduce. */
static unsigned hash_folding(unsigned key, unsigned size) {
    unsigned sum = 0;
    while (key > 0) {
        sum += key % 100;
        key /= 100;
    }
    return sum % size;
}

/* String hashing (djb2): h = h * 33 + c. Use unsigned arithmetic so overflow wraps
   instead of being undefined, and so the result is never negative. */
static unsigned hash_string(const char *text, unsigned size) {
    uint32_t h = 5381u;
    for (const char *p = text; *p != '\0'; p++) {
        h = h * 33u + (unsigned char)*p;
    }
    return h % size;
}

int main(void) {
    const unsigned keys[] = {123, 456, 789, 1000};
    printf("Division, size 11:\n");
    for (int i = 0; i < 4; i++) printf("  %u -> %u\n", keys[i], hash_division(keys[i], 11));

    printf("Multiplication, size 16 (4 bits):\n");
    for (int i = 0; i < 4; i++) printf("  %u -> %u\n", keys[i], hash_multiplication(keys[i], 4));

    printf("Folding 123456 in pairs: 12 + 34 + 56 = 102, size 11 -> %u\n", hash_folding(123456, 11));
    printf("Folding 7 (a single piece) -> %u\n", hash_folding(7, 11));

    const char *words[] = {"cat", "dog", "tac", "hash"};
    printf("String hash (djb2), size 11:\n");
    for (int i = 0; i < 4; i++) printf("  %s -> %u\n", words[i], hash_string(words[i], 11));
    printf("Empty string -> %u\n", hash_string("", 11));

    /* A character-sum hash cannot tell anagrams apart; djb2 can. */
    unsigned sum_cat = 'c' + 'a' + 't';
    unsigned sum_tac = 't' + 'a' + 'c';
    printf("Character sum: cat = %u, tac = %u, equal: %s\n", sum_cat, sum_tac, sum_cat == sum_tac ? "yes" : "no");
    printf("Result: %u %u %u\n", hash_division(789, 11), hash_folding(123456, 11), hash_string("cat", 11));
    return 0;
}
