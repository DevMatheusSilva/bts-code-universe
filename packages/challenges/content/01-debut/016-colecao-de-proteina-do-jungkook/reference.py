def longest_growth_streak(grams: list[int]) -> int:
    if not grams:
        return 0
    best = current = 1
    for i in range(1, len(grams)):
        current = current + 1 if grams[i] > grams[i - 1] else 1
        if current > best:
            best = current
    return best
