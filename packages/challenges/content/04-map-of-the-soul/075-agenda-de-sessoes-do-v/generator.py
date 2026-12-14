def iv(rng, hi, maxlen):
    a = rng.randint(0, hi - 1)
    return [a, min(hi, a + rng.randint(1, maxlen))]


def generate(rng):
    cases = [
        {"args": {"sessions": []}, "note": "nenhuma"},
        {"args": {"sessions": [[1, 2]]}, "note": "uma"},
        {"args": {"sessions": [[1, 5], [1, 5], [1, 5]]}, "note": "idênticas"},
        {"args": {"sessions": [[1, 2], [2, 3], [3, 4]]}, "note": "encostadas"},
    ]
    for _ in range(12):
        cases.append({"args": {"sessions": [iv(rng, 50, rng.choice([3, 10, 25])) for _ in range(rng.randint(1, 40))]}})
    cases.append({"args": {"sessions": [iv(rng, 10 ** 9, 10 ** 6) for _ in range(20000)]}, "note": "máximo", "skip_brute": True})
    return cases
