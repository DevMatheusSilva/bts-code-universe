def generate(rng):
    cases = [
        {"args": {"head": [1], "left": 1, "right": 1}, "note": "um nó"},
        {"args": {"head": [1, 2, 3], "left": 1, "right": 3}, "note": "lista toda"},
        {"args": {"head": [1, 2, 3], "left": 1, "right": 2}, "note": "começa na cabeça"},
        {"args": {"head": [1, 2, 3], "left": 2, "right": 3}, "note": "termina no fim"},
    ]
    for _ in range(10):
        n = rng.randint(1, 60)
        l = rng.randint(1, n)
        r = rng.randint(l, n)
        cases.append({"args": {"head": [rng.randint(1, 100000) for _ in range(n)], "left": l, "right": r}})
    n = 30000
    cases.append({"args": {"head": [rng.randint(1, 100000) for _ in range(n)], "left": 2, "right": n - 1}, "note": "máximo", "skip_brute": True})
    return cases
