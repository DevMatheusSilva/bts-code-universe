# Validação independente: DP sobre intervalos ordenados por início (O(n²)).
def max_sessions(sessions):
    s = sorted(sessions)
    n = len(s)
    best = [1] * n
    for i in range(n):
        for j in range(i):
            if s[j][1] <= s[i][0]:
                best[i] = max(best[i], best[j] + 1)
    return max(best) if best else 0
