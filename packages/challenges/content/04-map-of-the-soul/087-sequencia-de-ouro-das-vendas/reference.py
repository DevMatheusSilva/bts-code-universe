def golden_era(changes: list[int]) -> int:
    ending_here = best = changes[0]
    for x in changes[1:]:
        ending_here = x if ending_here < 0 else ending_here + x
        if ending_here > best:
            best = ending_here
    return best
