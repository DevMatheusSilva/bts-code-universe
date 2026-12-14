def generate(rng):
    cases = [
        {"args": {"weights": [], "values": [], "capacity": 10}, "note": "sem itens"},
        {"args": {"weights": [5], "values": [10], "capacity": 4}, "note": "não cabe"},
        {"args": {"weights": [5], "values": [10], "capacity": 5}, "note": "cabe exato"},
        {"args": {"weights": [1, 1, 1], "values": [0, 0, 0], "capacity": 3}, "note": "valores zero"},
    ]
    for _ in range(12):
        n = rng.randint(1, 15)
        w = [rng.randint(1, 30) for _ in range(n)]
        v = [rng.randint(0, 100) for _ in range(n)]
        cases.append({"args": {"weights": w, "values": v, "capacity": rng.randint(0, sum(w))}})
    n = 200
    cases.append({"args": {"weights": [rng.randint(1, 1000) for _ in range(n)], "values": [rng.randint(0, 10000) for _ in range(n)], "capacity": 10000}, "note": "máximo", "skip_brute": True})
    return cases
