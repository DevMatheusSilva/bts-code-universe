def shelf_range(years: list[int], target: int) -> list[int]:
    def lower(x):
        lo, hi = 0, len(years)
        while lo < hi:
            mid = (lo + hi) // 2
            if years[mid] < x:
                lo = mid + 1
            else:
                hi = mid
        return lo

    first = lower(target)
    if first == len(years) or years[first] != target:
        return [-1, -1]
    return [first, lower(target + 1) - 1]
