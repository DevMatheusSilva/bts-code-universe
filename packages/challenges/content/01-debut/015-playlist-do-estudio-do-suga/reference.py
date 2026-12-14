def best_session_pair(durations: list[int], session: int) -> int:
    lo, hi = 0, len(durations) - 1
    best = -1
    while lo < hi:
        total = durations[lo] + durations[hi]
        if total > session:
            hi -= 1
        else:
            if total > best:
                best = total
            lo += 1
    return best
