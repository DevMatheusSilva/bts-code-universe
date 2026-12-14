from gentools import random_edges, dedupe


def generate(rng):
    cases = [
        {"args": {"n": 1, "conflicts": [], "openers": [0]}, "note": "uma pessoa"},
        {"args": {"n": 2, "conflicts": [[0, 1]], "openers": [0, 1]}, "note": "impossível"},
        {"args": {"n": 7, "conflicts": [], "openers": list(range(7))}, "note": "sem regras: 7!"},
    ]
    for _ in range(12):
        n = rng.randint(2, 8)
        m = rng.randint(0, n * (n - 1) // 2)
        openers = sorted(rng.sample(range(n), rng.randint(1, n)))
        cases.append({"args": {"n": n, "conflicts": random_edges(rng, n, m), "openers": openers}})
    cases = dedupe(cases)
    cases.append({"args": {"n": 9, "conflicts": random_edges(rng, 9, 6), "openers": list(range(9))}, "note": "máximo"})
    return cases
