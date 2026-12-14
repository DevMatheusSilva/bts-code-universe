def team_sizes(boss: list[int]) -> list[int]:
    n = len(boss)
    children = [[] for _ in range(n)]
    for i in range(1, n):
        children[boss[i]].append(i)
    order = [0]
    for v in order:
        order.extend(children[v])
    size = [1] * n
    for v in reversed(order):
        if boss[v] != -1:
            size[boss[v]] += size[v]
    return size
