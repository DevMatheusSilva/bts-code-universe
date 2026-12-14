# Validação independente: DFS de três cores (recursiva; só para grafos pequenos).
import sys


def has_deadlock(n, rules):
    sys.setrecursionlimit(10000)
    adj = [[] for _ in range(n)]
    for a, b in rules:
        adj[a].append(b)
    state = [0] * n

    def dfs(u):
        state[u] = 1
        for v in adj[u]:
            if state[v] == 1:
                return True
            if state[v] == 0 and dfs(v):
                return True
        state[u] = 2
        return False

    return any(state[v] == 0 and dfs(v) for v in range(n))
