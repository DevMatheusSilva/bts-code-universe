def entrance_orders(n: int, conflicts: list[list[int]], openers: list[int]) -> int:
    bad = [[False] * n for _ in range(n)]
    for a, b in conflicts:
        bad[a][b] = bad[b][a] = True
    used = [False] * n

    def place(pos, last):
        if pos == n:
            return 1
        total = 0
        candidates = openers if pos == 0 else range(n)
        for p in candidates:
            if used[p] or (last != -1 and bad[last][p]):
                continue
            used[p] = True
            total += place(pos + 1, p)
            used[p] = False
        return total

    return place(0, -1)
