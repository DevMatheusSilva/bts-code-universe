def generate(rng):
    cases = [
        {"args": {"time": [[0]]}, "note": "zero"},
        {"args": {"time": [[1, 2], [2, 1]]}, "note": "diagonal"},
        {"args": {"time": [[5] * 4 for _ in range(4)]}, "note": "tudo igual"},
    ]
    for _ in range(12):
        n = rng.randint(2, 8)
        hi = rng.choice([5, 100, 10000])
        cases.append({"args": {"time": [[rng.randint(0, hi) for _ in range(n)] for _ in range(n)]}})
    cases.append({"args": {"time": [[rng.randint(0, 10000) for _ in range(16)] for _ in range(16)]}, "note": "máximo", "skip_brute": True})
    return cases
