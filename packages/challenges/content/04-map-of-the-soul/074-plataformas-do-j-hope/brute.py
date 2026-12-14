# Força-bruta: DP quadrática.
def min_jumps(reach):
    n = len(reach)
    INF = float("inf")
    best = [INF] * n
    best[0] = 0
    for i in range(n):
        if best[i] == INF:
            continue
        for j in range(i + 1, min(n, i + reach[i] + 1)):
            best[j] = min(best[j], best[i] + 1)
    return -1 if best[-1] == INF else best[-1]
