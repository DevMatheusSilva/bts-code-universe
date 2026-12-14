def revision_distance(draft: str, final: str) -> int:
    m = len(final)
    prev = list(range(m + 1))
    for i in range(1, len(draft) + 1):
        cur = [i] + [0] * m
        a = draft[i - 1]
        for j in range(1, m + 1):
            if a == final[j - 1]:
                cur[j] = prev[j - 1]
            else:
                x = prev[j]
                y = cur[j - 1]
                z = prev[j - 1]
                cur[j] = 1 + (x if x < y and x < z else y if y < z else z)
        prev = cur
    return prev[m]
