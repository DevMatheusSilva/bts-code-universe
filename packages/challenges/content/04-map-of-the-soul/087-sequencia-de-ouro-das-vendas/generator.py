def generate(rng):
    cases = [
        {"args": {"changes": [5]}, "note": "um"},
        {"args": {"changes": [-7]}, "note": "um negativo"},
        {"args": {"changes": [-1, -1, -1]}, "note": "todos iguais negativos"},
        {"args": {"changes": [3, -10, 3, 3]}, "note": "recomeço"},
        {"args": {"changes": [0, 0, 0]}, "note": "zeros"},
    ]
    for _ in range(12):
        cases.append({"args": {"changes": [rng.randint(-20, 20) for _ in range(rng.randint(1, 150))]}})
    cases.append({"args": {"changes": [rng.randint(-10000, 10000) for _ in range(30000)]}, "note": "máximo", "skip_brute": True})
    return cases
