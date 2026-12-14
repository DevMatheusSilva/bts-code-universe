def min_jumps(reach: list[int]) -> int:
    n = len(reach)
    jumps, layer_end, farthest = 0, 0, 0
    for i in range(n - 1):
        if i > layer_end:
            return -1
        farthest = max(farthest, i + reach[i])
        if i == layer_end:
            if farthest <= i:
                return -1
            jumps += 1
            layer_end = farthest
            if layer_end >= n - 1:
                break
    return jumps
