# Validação independente: algoritmo de Prim O(n²).
def cable_budget(n, links):
    INF = float("inf")
    w = [dict() for _ in range(n)]
    for a, b, c in links:
        if a == b:
            continue
        if c < w[a].get(b, INF):
            w[a][b] = c
            w[b][a] = c
    in_tree = [False] * n
    best = [INF] * n
    best[0] = 0
    total = 0
    for _ in range(n):
        u = -1
        for v in range(n):
            if not in_tree[v] and (u == -1 or best[v] < best[u]):
                u = v
        if best[u] == INF:
            return -1
        in_tree[u] = True
        total += best[u]
        for v, c in w[u].items():
            if not in_tree[v] and c < best[v]:
                best[v] = c
    return total
