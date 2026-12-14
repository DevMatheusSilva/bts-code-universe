import heapq


def fastest_route(n: int, roads: list[list[int]], src: int, dst: int) -> int:
    adj = [[] for _ in range(n)]
    for a, b, t in roads:
        adj[a].append((b, t))
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    heap = [(0, src)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist[u]:
            continue
        if u == dst:
            return d
        for v, t in adj[u]:
            nd = d + t
            if nd < dist[v]:
                dist[v] = nd
                heapq.heappush(heap, (nd, v))
    return -1
