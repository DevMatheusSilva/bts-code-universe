def mystery_producer(n: int, follows: list[list[int]]) -> int:
    indeg = [0] * n
    outdeg = [0] * n
    for a, b in follows:
        outdeg[a] += 1
        indeg[b] += 1
    for v in range(n):
        if indeg[v] == n - 1 and outdeg[v] == 0:
            return v
    return -1
