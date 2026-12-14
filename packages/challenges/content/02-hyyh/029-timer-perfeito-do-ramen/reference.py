def min_stove_power(pots: list[int], minutes: int) -> int:
    def fits(p):
        return sum((x + p - 1) // p for x in pots) <= minutes

    lo, hi = 1, max(pots)
    while lo < hi:
        mid = (lo + hi) // 2
        if fits(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo
