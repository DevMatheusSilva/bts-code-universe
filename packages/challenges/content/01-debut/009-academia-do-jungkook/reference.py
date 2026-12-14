from collections import Counter


def favorite_exercise(exercises: list[str]) -> str:
    counts = Counter(exercises)
    return min(counts, key=lambda e: (-counts[e], e))
