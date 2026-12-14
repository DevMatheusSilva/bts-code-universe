def generate(rng):
    cases = [
        {"args": {"k": 1, "scores": [0]}, "note": "uma nota"},
        {"args": {"k": 3, "scores": [5, 5]}, "note": "menos que k"},
        {"args": {"k": 2, "scores": [7, 7, 7, 7]}, "note": "repetidas"},
        {"args": {"k": 3, "scores": [9, 8, 7, 6, 5]}, "note": "decrescente"},
    ]
    for _ in range(10):
        n = rng.randint(1, 60)
        cases.append({"args": {"k": rng.randint(1, max(1, n)), "scores": [rng.randint(0, 50) for _ in range(n)]}})
    cases.append({"args": {"k": 1000, "scores": [rng.randint(0, 10 ** 6) for _ in range(30000)]}, "note": "máximo", "skip_brute": True})
    return cases
