# Validação independente: Bellman-Ford com pesos 1.
def fewest_hops(n, tracks, start, goal):
    INF = float("inf")
    d = [INF] * n
    d[start] = 0
    for _ in range(n):
        changed = False
        for a, b in tracks:
            if d[a] + 1 < d[b]:
                d[b] = d[a] + 1
                changed = True
            if d[b] + 1 < d[a]:
                d[a] = d[b] + 1
                changed = True
        if not changed:
            break
    return -1 if d[goal] == INF else d[goal]
