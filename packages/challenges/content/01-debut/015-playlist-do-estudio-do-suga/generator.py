def generate(rng):
    cases = [
        {"args": {"durations": [], "session": 10}, "note": "vazia"},
        {"args": {"durations": [1], "session": 10}, "note": "uma faixa"},
        {"args": {"durations": [1, 1], "session": 2}, "note": "exato com repetidos"},
        {"args": {"durations": [1, 2], "session": 2}, "note": "não cabe por 1"},
        {"args": {"durations": [1000000, 1000000], "session": 2000000}, "note": "máximos"},
    ]
    for _ in range(10):
        d = sorted(rng.randint(1, 100) for _ in range(rng.randint(2, 50)))
        cases.append({"args": {"durations": d, "session": rng.randint(1, 210)}})
    big = sorted(rng.randint(1, 10 ** 6) for _ in range(30000))
    cases.append({"args": {"durations": big, "session": 1234567}, "note": "máximo", "skip_brute": True})
    return cases
