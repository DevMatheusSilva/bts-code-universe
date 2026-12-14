from collections import deque


def fewest_hops(n: int, tracks: list[list[int]], start: int, goal: int) -> int:
    adj = [[] for _ in range(n)]
    for a, b in tracks:
        adj[a].append(b)
        adj[b].append(a)
    dist = [-1] * n
    dist[start] = 0
    q = deque([start])
    while q:
        u = q.popleft()
        if u == goal:
            return dist[u]
        for v in adj[u]:
            if dist[v] == -1:
                dist[v] = dist[u] + 1
                q.append(v)
    return -1
