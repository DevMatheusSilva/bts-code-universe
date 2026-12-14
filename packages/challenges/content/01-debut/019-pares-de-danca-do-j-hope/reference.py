def min_platforms(weights: list[int], limit: int) -> int:
    w = sorted(weights)
    lo, hi = 0, len(w) - 1
    platforms = 0
    while lo <= hi:
        if w[lo] + w[hi] <= limit:
            lo += 1
        hi -= 1
        platforms += 1
    return platforms
