# Validação independente: Bellman-Ford.
def fastest_route(n, roads, src, dst):
    INF = float("inf")
    d = [INF] * n
    d[src] = 0
    for _ in range(n - 1):
        changed = False
        for a, b, t in roads:
            if d[a] + t < d[b]:
                d[b] = d[a] + t
                changed = True
        if not changed:
            break
    return -1 if d[dst] == INF else d[dst]
