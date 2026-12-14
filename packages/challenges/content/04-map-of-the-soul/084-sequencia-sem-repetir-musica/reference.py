def longest_fresh_streak(history: str) -> int:
    last = {}
    left = best = 0
    for right, ch in enumerate(history):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        if right - left + 1 > best:
            best = right - left + 1
    return best
