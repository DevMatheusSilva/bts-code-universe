def generate(rng):
    cases = [
        {"args": {"crowd": [[42]]}, "note": "uma célula"},
        {"args": {"crowd": [[1, 2, 3]]}, "note": "uma linha"},
        {"args": {"crowd": [[0, 0], [0, 0]]}, "note": "tudo zero"},
        {"args": {"crowd": [[1, 100, 1, 1, 1], [1, 100, 1, 100, 1], [1, 1, 1, 100, 1]]}, "note": "zigue-zague"},
    ]
    for _ in range(12):
        R, C = rng.randint(1, 15), rng.randint(1, 15)
        hi = rng.choice([5, 50, 10 ** 6])
        cases.append({"args": {"crowd": [[rng.randint(0, hi) for _ in range(C)] for _ in range(R)]}})
    cases.append({"args": {"crowd": [[rng.randint(0, 10 ** 6) for _ in range(120)] for _ in range(120)]}, "note": "máximo", "skip_brute": True})
    return cases
