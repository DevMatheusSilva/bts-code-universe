def generate(rng):
    cases = [
        {"args": {"base": 0, "days": 0, "mod": 5}, "note": "0^0 = 1"},
        {"args": {"base": 0, "days": 5, "mod": 5}, "note": "base zero"},
        {"args": {"base": 12345, "days": 678, "mod": 1}, "note": "mod 1"},
        {"args": {"base": 10 ** 9, "days": 10 ** 18, "mod": 10 ** 9 + 7}, "note": "máximos"},
        {"args": {"base": 2, "days": 1, "mod": 2}, "note": "resultado zero"},
    ]
    for _ in range(12):
        cases.append({"args": {"base": rng.randint(0, 10 ** 9), "days": rng.choice([rng.randint(0, 50), rng.randint(0, 10 ** 18)]), "mod": rng.randint(1, 10 ** 9 + 7)}})
    return cases
