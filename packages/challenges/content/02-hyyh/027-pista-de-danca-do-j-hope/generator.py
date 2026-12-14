def increasing(rng, n, max_gap):
    t = rng.randint(1, 5000)
    out = []
    for _ in range(n):
        out.append(t)
        t += rng.randint(1, max_gap)
    return out


def generate(rng):
    cases = [
        {"args": {"times": []}, "note": "vazio"},
        {"args": {"times": [1, 3001, 3002]}, "note": "borda exata (fechado)"},
        {"args": {"times": [10 ** 9]}, "note": "instante máximo"},
    ]
    for _ in range(10):
        cases.append({"args": {"times": increasing(rng, rng.randint(1, 60), rng.choice([50, 500, 2000, 5000]))}})
    cases.append({"args": {"times": increasing(rng, 30000, 300)}, "note": "máximo", "skip_brute": True})
    return cases
