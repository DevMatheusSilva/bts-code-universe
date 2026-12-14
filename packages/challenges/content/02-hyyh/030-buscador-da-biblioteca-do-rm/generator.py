def generate(rng):
    cases = [
        {"args": {"years": [], "target": 2000}, "note": "vazia"},
        {"args": {"years": [1922] * 10, "target": 1922}, "note": "tudo igual"},
        {"args": {"years": [1500, 2100], "target": 1500}, "note": "primeiro"},
        {"args": {"years": [1500, 2100], "target": 2100}, "note": "último"},
        {"args": {"years": [1600, 1700], "target": 1650}, "note": "entre valores"},
        {"args": {"years": [1600, 1700], "target": 2000}, "note": "maior que todos"},
    ]
    for _ in range(10):
        ys = sorted(rng.randint(1900, 1960) for _ in range(rng.randint(1, 80)))
        cases.append({"args": {"years": ys, "target": rng.choice(ys + [rng.randint(1890, 1970)])}})
    big = sorted(rng.randint(1500, 2100) for _ in range(30000))
    cases.append({"args": {"years": big, "target": big[12345]}, "note": "máximo", "skip_brute": True})
    return cases
