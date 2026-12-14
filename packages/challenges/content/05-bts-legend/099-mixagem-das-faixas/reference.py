def min_mix_cost(tracks: list[int]) -> int:
    n = len(tracks)
    pre = [0]
    for t in tracks:
        pre.append(pre[-1] + t)
    dp = [[0] * n for _ in range(n)]
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length - 1
            row_i = dp[i]
            best = min(row_i[k] + dp[k + 1][j] for k in range(i, j))
            row_i[j] = best + pre[j + 1] - pre[i]
    return dp[0][n - 1]
