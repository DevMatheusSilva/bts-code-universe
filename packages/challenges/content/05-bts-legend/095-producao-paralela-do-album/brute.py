# Validação independente: recursão memoizada pelo término mais cedo de cada tarefa.
from functools import lru_cache
import sys


def release_day(duration, deps):
    sys.setrecursionlimit(20000)
    pre = [[] for _ in duration]
    for a, b in deps:
        pre[b].append(a)

    @lru_cache(maxsize=None)
    def end(v):
        return duration[v] + max((end(p) for p in pre[v]), default=0)

    return max(end(v) for v in range(len(duration)))
