from collections import deque


def longest_route(n: int, roads: list[list[int]]) -> int:
    adj = [[] for _ in range(n)]
    for a, b in roads:
        adj[a].append(b)
        adj[b].append(a)

    def farthest(src):
        dist = [-1] * n
        dist[src] = 0
        q = deque([src])
        last = src
        while q:
            u = q.popleft()
            last = u
            for v in adj[u]:
                if dist[v] == -1:
                    dist[v] = dist[u] + 1
                    q.append(v)
        return last, dist[last]

    u, _ = farthest(0)
    _, d = farthest(u)
    return d
