#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define ALPHABET 26

/* One node per letter position. children[c] is the next node for letter 'a' + c,
   and is_end marks that a stored word finishes here. */
struct Trie {
    struct Trie *children[ALPHABET];
    int is_end;
};

static struct Trie *trie_new(void) {
    return calloc(1, sizeof(struct Trie));
}

/* Inserts a lowercase word. If memory runs out part-way, the nodes already added
   stay attached to the trie (they are valid prefixes), so freeing the trie frees them. */
static int trie_insert(struct Trie *root, const char *word) {
    struct Trie *node = root;
    for (const char *p = word; *p != '\0'; p++) {
        int c = *p - 'a';
        if (node->children[c] == NULL) {
            node->children[c] = trie_new();
            if (node->children[c] == NULL) return 0;
        }
        node = node->children[c];
    }
    node->is_end = 1;
    return 1;
}

/* Follows the letters of s. Returns the node reached, or NULL if the path breaks. */
static const struct Trie *walk(const struct Trie *root, const char *s) {
    const struct Trie *node = root;
    for (const char *p = s; *p != '\0' && node != NULL; p++) node = node->children[*p - 'a'];
    return node;
}

/* A whole word: the path must exist AND end on a marked node. */
static int trie_search(const struct Trie *root, const char *word) {
    const struct Trie *node = walk(root, word);
    return node != NULL && node->is_end;
}

/* A prefix: the path only has to exist. */
static int trie_starts_with(const struct Trie *root, const char *prefix) {
    return walk(root, prefix) != NULL;
}

/* Prints every stored word below node, in alphabetical order. buf holds the letters so far. */
static void collect(const struct Trie *node, char *buf, int len, int *first) {
    if (node->is_end) {
        buf[len] = '\0';
        printf("%s%s", *first ? "" : " ", buf);
        *first = 0;
    }
    for (int c = 0; c < ALPHABET; c++) {
        if (node->children[c] != NULL) {
            buf[len] = (char)('a' + c);
            collect(node->children[c], buf, len + 1, first);
        }
    }
}

/* Children first, then the node itself. */
static void trie_free(struct Trie *node) {
    if (node == NULL) return;
    for (int c = 0; c < ALPHABET; c++) trie_free(node->children[c]);
    free(node);
}

static void report(const struct Trie *root, const char *word, const char *prefix) {
    printf("Result: search %s: %s, prefix %s: %s\n", word, trie_search(root, word) ? "yes" : "no", prefix,
           trie_starts_with(root, prefix) ? "yes" : "no");
}

int main(void) {
    static const char *words[] = {"car", "cart", "cat", "do", "dot"};
    struct Trie *root = trie_new();
    int ok = root != NULL;

    for (int i = 0; i < 5 && ok; i++) ok = trie_insert(root, words[i]);
    if (ok) {
        report(root, "ca", "ca");     /* a prefix that is not a stored word */
        report(root, "car", "car");   /* a word that is also a prefix of cart */
        report(root, "cart", "cars"); /* the longest word; no word continues past it */
        report(root, "dog", "d");
        report(root, "x", "x");

        char buf[32];
        int first = 1;
        printf("Words starting with ca: ");
        const struct Trie *node = walk(root, "ca");
        if (node != NULL) {
            memcpy(buf, "ca", 3);
            collect(node, buf, 2, &first);
        }
        printf("\n");
        printf("Empty prefix matches: %s\n", trie_starts_with(root, "") ? "yes" : "no");
        printf("Empty word stored: %s\n", trie_search(root, "") ? "yes" : "no");
    }
    trie_free(root);

    if (!ok) {
        fprintf(stderr, "out of memory\n");
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
