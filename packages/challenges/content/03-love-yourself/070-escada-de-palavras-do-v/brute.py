# Força-bruta: BFS comparando com todas as palavras do dicionário (O(n² · L)).
from collections import deque


def _adj(a, b):
    return sum(x != y for x, y in zip(a, b)) == 1


def ladder_length(begin, end, words):
    if end not in words:
        return 0
    dist = {begin: 1}
    q = deque([begin])
    while q:
        w = q.popleft()
        if w == end:
            return dist[w]
        for v in words:
            if v not in dist and _adj(w, v):
                dist[v] = dist[w] + 1
                q.append(v)
    return 0
