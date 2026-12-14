def generate(rng):
    cases = [
        {"args": {"flavor": []}, "note": "rua vazia"},
        {"args": {"flavor": [4]}, "note": "uma barraca"},
        {"args": {"flavor": [0, 0, 0]}, "note": "tudo zero"},
        {"args": {"flavor": [1, 100, 1, 1, 100]}, "note": "pula duas"},
    ]
    for _ in range(12):
        cases.append({"args": {"flavor": [rng.randint(0, 50) for _ in range(rng.randint(1, 16))]}})
    cases.append({"args": {"flavor": [rng.randint(0, 10000) for _ in range(30000)]}, "note": "máximo", "skip_brute": True})
    return cases
