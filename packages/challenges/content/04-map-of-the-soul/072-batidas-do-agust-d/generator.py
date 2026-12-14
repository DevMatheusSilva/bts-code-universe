def count(loops, target):
    ways = [0] * (target + 1)
    ways[0] = 1
    for x in loops:
        for t in range(x, target + 1):
            ways[t] += ways[t - x]
    return ways[target]


def generate(rng):
    cases = [
        {"args": {"loops": [2], "target": 1}, "note": "impossível"},
        {"args": {"loops": [2], "target": 40}, "note": "um loop repetido"},
        {"args": {"loops": [40], "target": 40}, "note": "loop exato"},
        {"args": {"loops": [3, 5], "target": 1}, "note": "alvo menor que todos"},
    ]
    while len(cases) < 18:
        k = rng.randint(1, 12)
        loops = rng.sample(range(2, 41), k)
        target = rng.randint(1, 40)
        if count(loops, target) <= 500:
            rng.shuffle(loops)
            cases.append({"args": {"loops": loops, "target": target}})
    return cases
