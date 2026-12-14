from collections import deque


def has_deadlock(n: int, rules: list[list[int]]) -> bool:
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for a, b in rules:
        adj[a].append(b)
        indeg[b] += 1
    q = deque(v for v in range(n) if indeg[v] == 0)
    done = 0
    while q:
        u = q.popleft()
        done += 1
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return done < n
