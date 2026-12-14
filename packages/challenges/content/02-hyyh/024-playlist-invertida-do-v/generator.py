def generate(rng):
    cases = [
        {"args": {"head": []}, "note": "vazia"},
        {"args": {"head": [1]}, "note": "um nó"},
        {"args": {"head": [1, 2]}, "note": "dois nós"},
        {"args": {"head": [5, 5, 5]}, "note": "valores iguais"},
    ]
    for _ in range(10):
        cases.append({"args": {"head": [rng.randint(1, 100000) for _ in range(rng.randint(1, 60))]}})
    cases.append({"args": {"head": [rng.randint(1, 100000) for _ in range(30000)]}, "note": "máximo", "skip_brute": True})
    return cases
