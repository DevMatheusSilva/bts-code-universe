def generate(rng):
    cases = [
        {"args": {"grams": []}, "note": "vazio"},
        {"args": {"grams": [7]}, "note": "um dia"},
        {"args": {"grams": [5, 5, 5, 5]}, "note": "iguais"},
        {"args": {"grams": list(range(50))}, "note": "sempre crescente"},
        {"args": {"grams": [1, 2, 3, 1, 2, 3, 4]}, "note": "a melhor no fim"},
    ]
    for _ in range(10):
        cases.append({"args": {"grams": [rng.randint(0, 30) for _ in range(rng.randint(1, 60))]}})
    big = []
    while len(big) < 30000:
        start = rng.randint(0, 200)
        big.extend(range(start, start + rng.randint(1, 300)))
    cases.append({"args": {"grams": [min(500, x) for x in big[:30000]]}, "note": "máximo", "skip_brute": True})
    return cases
