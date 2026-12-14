def make(n, missing):
    return [x for x in range(1, n + 2) if x != missing]


def generate(rng):
    cases = [
        {"args": {"cards": []}, "note": "n = 0, falta o 1"},
        {"args": {"cards": [1]}, "note": "falta o 2"},
        {"args": {"cards": [2]}, "note": "falta o 1"},
        {"args": {"cards": make(10, 11)}, "note": "falta o último"},
    ]
    for _ in range(10):
        n = rng.randint(1, 200)
        cases.append({"args": {"cards": make(n, rng.randint(1, n + 1))}})
    for missing in (1, 30001):
        cases.append({"args": {"cards": make(30000, missing)}, "note": "máximo", "skip_brute": True})
    return cases
