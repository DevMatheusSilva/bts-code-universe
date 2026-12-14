def best_clip_start(volume: list[int], k: int) -> int:
    window = sum(volume[:k])
    best, best_start = window, 0
    for i in range(k, len(volume)):
        window += volume[i] - volume[i - k]
        if window > best:
            best, best_start = window, i - k + 1
    return best_start
