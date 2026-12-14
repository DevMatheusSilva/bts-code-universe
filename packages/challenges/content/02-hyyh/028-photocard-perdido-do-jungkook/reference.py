def missing_photocard(cards: list[int]) -> int:
    lo, hi = 0, len(cards)
    while lo < hi:
        mid = (lo + hi) // 2
        if cards[mid] == mid + 1:
            lo = mid + 1
        else:
            hi = mid
    return lo + 1
