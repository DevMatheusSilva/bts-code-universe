def generate(rng):
    cases = [
        {"args": {"weights": [], "limit": 10}, "note": "ninguém"},
        {"args": {"weights": [5], "limit": 5}, "note": "uma pessoa"},
        {"args": {"weights": [1, 1, 1, 1], "limit": 2}, "note": "todos pareados"},
        {"args": {"weights": [3, 3, 3], "limit": 5}, "note": "ninguém pareia"},
        {"args": {"weights": [1, 2, 3, 4, 5], "limit": 5}, "note": "limite apertado"},
    ]
    for _ in range(10):
        limit = rng.randint(5, 60)
        n = rng.randint(1, 14)
        cases.append({"args": {"weights": [rng.randint(1, limit) for _ in range(n)], "limit": limit}})
    limit = 30000
    cases.append({"args": {"weights": [rng.randint(1, limit) for _ in range(30000)], "limit": limit}, "note": "máximo", "skip_brute": True})
    return cases
