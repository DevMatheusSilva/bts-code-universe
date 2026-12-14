def generate(rng):
    cases = [
        {"args": {"tracks": [7]}, "note": "uma trilha"},
        {"args": {"tracks": [1, 1, 1, 1, 1]}, "note": "iguais"},
        {"args": {"tracks": [100, 1, 1, 100]}, "note": "pequenas no meio"},
        {"args": {"tracks": [1, 100, 100, 1]}, "note": "grandes no meio"},
    ]
    for _ in range(12):
        cases.append({"args": {"tracks": [rng.randint(1, 50) for _ in range(rng.randint(2, 8))]}})
    cases.append({"args": {"tracks": [rng.randint(1, 10000) for _ in range(150)]}, "note": "máximo", "skip_brute": True})
    return cases
