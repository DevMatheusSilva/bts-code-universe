def iv(rng, hi, maxlen):
    a = rng.randint(0, hi)
    return [a, min(hi, a + rng.randint(0, maxlen))]


def generate(rng):
    cases = [
        {"args": {"slots": []}, "note": "vazia"},
        {"args": {"slots": [[5, 5]]}, "note": "ponto"},
        {"args": {"slots": [[1, 10], [2, 3], [4, 5]]}, "note": "contidos"},
        {"args": {"slots": [[3, 4], [1, 2], [5, 6]]}, "note": "separados"},
    ]
    for _ in range(12):
        cases.append({"args": {"slots": [iv(rng, 60, rng.choice([2, 6, 15])) for _ in range(rng.randint(1, 30))]}})
    cases.append({"args": {"slots": [iv(rng, 10 ** 9, 10 ** 5) for _ in range(20000)]}, "note": "máximo", "skip_brute": True})
    return cases
