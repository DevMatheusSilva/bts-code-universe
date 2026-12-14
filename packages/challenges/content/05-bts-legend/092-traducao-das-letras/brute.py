# Validação independente: recursão com memoização (top-down).
from functools import lru_cache
import sys


def revision_distance(draft, final):
    sys.setrecursionlimit(10000)

    @lru_cache(maxsize=None)
    def d(i, j):
        if i == 0:
            return j
        if j == 0:
            return i
        if draft[i - 1] == final[j - 1]:
            return d(i - 1, j - 1)
        return 1 + min(d(i - 1, j), d(i, j - 1), d(i - 1, j - 1))

    return d(len(draft), len(final))
