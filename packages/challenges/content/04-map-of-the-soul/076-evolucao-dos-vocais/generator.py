def generate(rng):
    cases = [
        {"args": {"notes": []}, "note": "vazia"},
        {"args": {"notes": [5]}, "note": "uma"},
        {"args": {"notes": list(range(20, 0, -1))}, "note": "decrescente"},
        {"args": {"notes": list(range(-10, 10))}, "note": "crescente"},
        {"args": {"notes": [1, 3, 3, 3, 2, 4]}, "note": "repetidos"},
    ]
    for _ in range(12):
        cases.append({"args": {"notes": [rng.randint(-30, 30) for _ in range(rng.randint(1, 200))]}})
    cases.append({"args": {"notes": [rng.randint(-10 ** 6, 10 ** 6) for _ in range(30000)]}, "note": "máximo", "skip_brute": True})
    return cases
