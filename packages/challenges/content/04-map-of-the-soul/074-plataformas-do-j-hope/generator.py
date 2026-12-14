def generate(rng):
    cases = [
        {"args": {"reach": [0]}, "note": "uma plataforma"},
        {"args": {"reach": [0, 1]}, "note": "preso no início"},
        {"args": {"reach": [1, 1, 1, 1]}, "note": "passo a passo"},
        {"args": {"reach": [10, 0, 0, 0]}, "note": "um pulo grande"},
    ]
    for _ in range(12):
        n = rng.randint(2, 60)
        cases.append({"args": {"reach": [rng.choice([0, rng.randint(0, 4), rng.randint(0, 10)]) for _ in range(n)]}})
    cases.append({"args": {"reach": [rng.randint(1, 5) for _ in range(30000)]}, "note": "máximo", "skip_brute": True})
    big = [rng.randint(1, 1000) for _ in range(30000)]
    cases.append({"args": {"reach": big}, "note": "alcances grandes", "skip_brute": True})
    return cases
