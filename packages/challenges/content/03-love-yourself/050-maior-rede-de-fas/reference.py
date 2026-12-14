from collections import deque


def biggest_relay(n: int, rails: list[list[int]]) -> list[int]:
    adj = [[] for _ in range(n)]
    for a, b in rails:
        adj[a].append(b)
        adj[b].append(a)
    seen = [False] * n
    best = [0, -1]
    for s in range(n):
        if seen[s]:
            continue
        seen[s] = True
        q, size = deque([s]), 0
        while q:
            u = q.popleft()
            size += 1
            for v in adj[u]:
                if not seen[v]:
                    seen[v] = True
                    q.append(v)
        if size > best[0]:
            best = [size, s]
    return best
