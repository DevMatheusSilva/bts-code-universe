# Validação independente: DP sobre subconjuntos (bitmask) de caminhos hamiltonianos.
def full_stage_walks(stage):
    R, C = len(stage), len(stage[0])
    cells = [(r, c) for r in range(R) for c in range(C) if stage[r][c] != "#"]
    idx = {p: i for i, p in enumerate(cells)}
    n = len(cells)
    s = idx[next(p for p in cells if stage[p[0]][p[1]] == "S")]
    e = idx[next(p for p in cells if stage[p[0]][p[1]] == "E")]
    adj = [[] for _ in range(n)]
    for (r, c), i in idx.items():
        for q in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if q in idx:
                adj[i].append(idx[q])
    dp = {}
    dp[(1 << s, s)] = 1
    for mask in range(1 << n):
        if not (mask >> s) & 1:
            continue
        for v in range(n):
            cnt = dp.get((mask, v))
            if not cnt or v == e and mask != (1 << n) - 1:
                continue
            if v == e:
                continue
            for u in adj[v]:
                if not (mask >> u) & 1:
                    key = (mask | (1 << u), u)
                    dp[key] = dp.get(key, 0) + cnt
    return dp.get(((1 << n) - 1, e), 0)
