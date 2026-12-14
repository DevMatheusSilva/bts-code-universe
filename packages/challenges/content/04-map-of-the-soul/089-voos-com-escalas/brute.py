# Validação independente: Dijkstra sobre estados (cidade, voos usados).
import heapq


def cheapest_with_stops(n, flights, src, dst, k):
    adj = [[] for _ in range(n)]
    for a, b, p in flights:
        adj[a].append((b, p))
    best = {}
    heap = [(0, src, 0)]
    while heap:
        cost, u, used = heapq.heappop(heap)
        if u == dst:
            return cost
        if (u, used) in best:
            continue
        best[(u, used)] = cost
        if used == k + 1:
            continue
        for v, p in adj[u]:
            if (v, used + 1) not in best:
                heapq.heappush(heap, (cost + p, v, used + 1))
    return -1
