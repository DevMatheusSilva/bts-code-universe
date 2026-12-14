def q(rng, hi):
    a, b = rng.randint(1, hi), rng.randint(1, hi)
    return [min(a, b), max(a, b)]


def generate(rng):
    cases = [
        {"args": {"pages": [], "queries": [[1, 100000]]}, "note": "sem livros"},
        {"args": {"pages": [5, 5, 5], "queries": [[5, 5], [1, 4], [6, 9]]}, "note": "bordas exatas"},
        {"args": {"pages": [1, 100000], "queries": [[1, 100000]]}, "note": "extremos"},
    ]
    for _ in range(10):
        pages = [rng.randint(1, 300) for _ in range(rng.randint(0, 50))]
        cases.append({"args": {"pages": pages, "queries": [q(rng, 320) for _ in range(rng.randint(1, 15))]}})
    cases.append({"args": {"pages": [rng.randint(1, 100000) for _ in range(20000)], "queries": [q(rng, 100000) for _ in range(10000)]}, "note": "máximo", "skip_brute": True})
    return cases
