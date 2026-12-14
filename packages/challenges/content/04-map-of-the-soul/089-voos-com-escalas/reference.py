def cheapest_with_stops(n: int, flights: list[list[int]], src: int, dst: int, k: int) -> int:
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    for _ in range(k + 1):
        nxt = dist[:]
        changed = False
        for a, b, p in flights:
            if dist[a] + p < nxt[b]:
                nxt[b] = dist[a] + p
                changed = True
        dist = nxt
        if not changed:
            break
    return dist[dst] if dist[dst] != INF else -1
