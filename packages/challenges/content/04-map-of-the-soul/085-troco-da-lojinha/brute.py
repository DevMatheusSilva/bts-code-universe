# Validação independente: BFS sobre os valores (cada aresta = uma ficha).
from collections import deque


def fewest_tokens(coins, amount):
    dist = {0: 0}
    q = deque([0])
    while q:
        v = q.popleft()
        if v == amount:
            return dist[v]
        for c in coins:
            w = v + c
            if w <= amount and w not in dist:
                dist[w] = dist[v] + 1
                q.append(w)
    return -1
