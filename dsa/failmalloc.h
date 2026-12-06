/* Force-included by scripts/dsa-verify.cjs for allocation-failure builds.
   CF_FAIL_AT=n makes the n-th allocation return NULL, so a program's error path
   really runs under the sanitizers instead of being assumed correct. */
#include <stdlib.h>

static long cf_alloc_count = 0;

__attribute__((unused)) static int cf_should_fail(void) {
    const char *at = getenv("CF_FAIL_AT");
    return at != NULL && cf_alloc_count++ == atol(at);
}
__attribute__((unused)) static void *cf_malloc(size_t n) { return cf_should_fail() ? NULL : malloc(n); }
__attribute__((unused)) static void *cf_calloc(size_t c, size_t n) { return cf_should_fail() ? NULL : calloc(c, n); }
__attribute__((unused)) static void *cf_realloc(void *p, size_t n) { return cf_should_fail() ? NULL : realloc(p, n); }

#define malloc(n) cf_malloc(n)
#define calloc(c, n) cf_calloc(c, n)
#define realloc(p, n) cf_realloc(p, n)
