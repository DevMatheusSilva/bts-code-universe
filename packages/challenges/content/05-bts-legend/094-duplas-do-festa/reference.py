def mission_assignment(time: list[list[int]]) -> int:
    n = len(time)
    INF = float("inf")
    full = (1 << n) - 1
    dp = [INF] * (1 << n)
    dp[0] = 0
    for mask in range(full):
        cur = dp[mask]
        if cur == INF:
            continue
        row = time[bin(mask).count("1")]
        for j in range(n):
            bit = 1 << j
            if not mask & bit:
                nm = mask | bit
                v = cur + row[j]
                if v < dp[nm]:
                    dp[nm] = v
    return dp[full]
