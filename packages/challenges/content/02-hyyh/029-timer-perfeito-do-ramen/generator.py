def generate(rng):
    cases = [
        {"args": {"pots": [1], "minutes": 1}, "note": "mínimo"},
        {"args": {"pots": [10], "minutes": 10}, "note": "potência 1"},
        {"args": {"pots": [10], "minutes": 3}, "note": "uma panela"},
        {"args": {"pots": [5, 5, 5], "minutes": 3}, "note": "minutes = n"},
    ]
    for _ in range(10):
        n = rng.randint(1, 20)
        pots = [rng.randint(1, 300) for _ in range(n)]
        cases.append({"args": {"pots": pots, "minutes": rng.randint(n, n + 400)}})
    big = [rng.randint(1, 10 ** 9) for _ in range(10000)]
    cases.append({"args": {"pots": big, "minutes": 10 ** 6}, "note": "máximo", "skip_brute": True})
    cases.append({"args": {"pots": big, "minutes": 10000}, "note": "minutes = n, potência máxima", "skip_brute": True})
    return cases
