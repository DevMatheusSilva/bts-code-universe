from collections import deque


def release_day(duration: list[int], deps: list[list[int]]) -> int:
    n = len(duration)
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for a, b in deps:
        adj[a].append(b)
        indeg[b] += 1
    start = [0] * n
    q = deque(v for v in range(n) if indeg[v] == 0)
    finish = 0
    while q:
        u = q.popleft()
        end = start[u] + duration[u]
        if end > finish:
            finish = end
        for v in adj[u]:
            if end > start[v]:
                start[v] = end
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return finish
