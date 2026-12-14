def generate(rng):
    cases = [
        {"args": {"heights": []}, "note": "vazia"},
        {"args": {"heights": [180]}, "note": "uma pessoa"},
        {"args": {"heights": [200, 190, 180, 170, 160]}, "note": "ordem inversa"},
        {"args": {"heights": [175] * 6}, "note": "todos iguais"},
    ]
    for _ in range(10):
        cases.append({"args": {"heights": [rng.randint(150, 200) for _ in range(rng.randint(1, 60))]}})
    cases.append({"args": {"heights": [rng.randint(150, 200) for _ in range(30000)]}, "note": "máximo", "skip_brute": True})
    return cases
