def generate(rng):
    cases = [
        {"args": {"needs": [], "quantum": 3}, "note": "vazio"},
        {"args": {"needs": [1], "quantum": 1}, "note": "um"},
        {"args": {"needs": [3, 3, 3], "quantum": 3}, "note": "exato"},
        {"args": {"needs": [10, 1, 10], "quantum": 1}, "note": "quantum 1"},
    ]
    for _ in range(10):
        cases.append({"args": {"needs": [rng.randint(1, 40) for _ in range(rng.randint(1, 30))], "quantum": rng.randint(1, 15)}})
    cases.append({"args": {"needs": [rng.randint(1, 10000) for _ in range(2000)], "quantum": 50}, "note": "máximo", "skip_brute": True})
    return cases
