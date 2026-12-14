def perfect_tour(cost: list[list[int]]) -> int:
    n = len(cost)
    if n == 1:
        return 0
    INF = float("inf")
    full = (1 << n) - 1
    dp = [[INF] * n for _ in range(1 << n)]
    dp[1][0] = 0
    rng_k = range(1, n)
    for mask in range(1, 1 << n, 2):
        row = dp[mask]
        for j in range(n):
            cur = row[j]
            if cur == INF:
                continue
            cj = cost[j]
            for k in rng_k:
                if not (mask >> k) & 1:
                    nm = mask | (1 << k)
                    v = cur + cj[k]
                    if v < dp[nm][k]:
                        dp[nm][k] = v
    return min(dp[full][j] + cost[j][0] for j in range(1, n))
