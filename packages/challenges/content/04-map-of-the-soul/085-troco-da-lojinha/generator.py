def generate(rng):
    cases = [
        {"args": {"coins": [1], "amount": 0}, "note": "troco zero"},
        {"args": {"coins": [5], "amount": 3}, "note": "impossível"},
        {"args": {"coins": [1, 3, 4], "amount": 6}, "note": "guloso falha"},
        {"args": {"coins": [10000], "amount": 10000}, "note": "uma ficha grande"},
    ]
    for _ in range(12):
        k = rng.randint(1, 6)
        coins = rng.sample(range(1, 40), k)
        cases.append({"args": {"coins": coins, "amount": rng.randint(0, 300)}})
    cases.append({"args": {"coins": [rng.randint(2, 500) * 3 for _ in range(12)], "amount": 9998}, "note": "grande, possivelmente impossível"})
    cases.append({"args": {"coins": sorted(set(rng.randint(1, 10000) for _ in range(12))), "amount": 10000}, "note": "máximo"})
    return cases
