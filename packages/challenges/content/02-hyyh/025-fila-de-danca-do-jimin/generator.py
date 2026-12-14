def generate(rng):
    cases = [
        {"args": {"head": [1]}, "note": "um"},
        {"args": {"head": [1, 2]}, "note": "dois"},
        {"args": {"head": [1, 2, 3]}, "note": "três"},
    ]
    for _ in range(10):
        cases.append({"args": {"head": [rng.randint(1, 100000) for _ in range(rng.randint(1, 80))]}})
    cases.append({"args": {"head": [rng.randint(1, 100000) for _ in range(30000)]}, "note": "máximo par", "skip_brute": True})
    cases.append({"args": {"head": [rng.randint(1, 100000) for _ in range(29999)]}, "note": "grande ímpar", "skip_brute": True})
    return cases
