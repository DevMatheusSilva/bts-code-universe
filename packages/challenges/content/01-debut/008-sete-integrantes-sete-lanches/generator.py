def generate(rng):
    cases = [
        {"args": {"prices": []}, "note": "vazio"},
        {"args": {"prices": [5] * 7}, "note": "exatamente 7"},
        {"args": {"prices": [100000] * 14}, "note": "duas voltas completas, preço máximo"},
        {"args": {"prices": [1]}, "note": "um lanche"},
    ]
    for _ in range(10):
        cases.append({"args": {"prices": [rng.randint(1, 5000) for _ in range(rng.randint(1, 50))]}})
    cases.append({"args": {"prices": [rng.randint(1, 100000) for _ in range(30000)]}, "note": "máximo", "skip_brute": True})
    return cases
