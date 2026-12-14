def generate(rng):
    cases = [
        {"args": {"prices": [], "budget": 100}, "note": "sem presentes"},
        {"args": {"prices": [5, 5, 5], "budget": 0}, "note": "orçamento zero"},
        {"args": {"prices": [5, 5, 5], "budget": 15}, "note": "exato"},
        {"args": {"prices": [1, 2, 3], "budget": 10 ** 9}, "note": "orçamento enorme"},
    ]
    for _ in range(12):
        n = rng.randint(1, 14)
        prices = [rng.randint(1, 60) for _ in range(n)]
        cases.append({"args": {"prices": prices, "budget": rng.randint(0, sum(prices))}})
    big = [rng.randint(1, 100000) for _ in range(30000)]
    cases.append({"args": {"prices": big, "budget": 10 ** 8}, "note": "máximo", "skip_brute": True})
    return cases
