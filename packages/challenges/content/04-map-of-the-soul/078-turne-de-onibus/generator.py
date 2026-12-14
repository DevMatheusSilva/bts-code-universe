def generate(rng):
    cases = [
        {"args": {"fuel": [0], "cost": [0]}, "note": "zero"},
        {"args": {"fuel": [5], "cost": [6]}, "note": "uma cidade, falta"},
        {"args": {"fuel": [3, 3, 3], "cost": [3, 3, 3]}, "note": "exato"},
        {"args": {"fuel": [0, 0, 10], "cost": [1, 1, 8]}, "note": "só a última"},
    ]
    for _ in range(12):
        n = rng.randint(1, 50)
        fuel = [rng.randint(0, 10) for _ in range(n)]
        cost = [rng.randint(0, 10) for _ in range(n)]
        if rng.random() < 0.6:
            diff = sum(cost) - sum(fuel)
            if diff > 0:
                fuel[rng.randrange(n)] += diff + rng.randint(0, 2)
        cases.append({"args": {"fuel": fuel, "cost": cost}})
    n = 30000
    fuel = [rng.randint(0, 10000) for _ in range(n)]
    cost = [rng.randint(0, 10000) for _ in range(n)]
    diff = sum(cost) - sum(fuel)
    if diff > 0:
        fuel[n - 1] = min(10000, fuel[n - 1] + diff)
        cost[n - 1] = max(0, cost[n - 1] - max(0, sum(cost) - sum(fuel)))
    cases.append({"args": {"fuel": fuel, "cost": cost}, "note": "máximo", "skip_brute": True})
    return cases
