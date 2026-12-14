def rank_naps(naps: list[list[int]]) -> list[list[int]]:
    return sorted(naps, key=lambda nap: (-nap[1], nap[0]))
