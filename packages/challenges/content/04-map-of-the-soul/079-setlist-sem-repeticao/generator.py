from collections import Counter


def count(clips, target):
    ways = [0] * (target + 1)
    ways[0] = 1
    for v, c in Counter(clips).items():
        new = [0] * (target + 1)
        for t in range(target + 1):
            if ways[t]:
                for u in range(c + 1):
                    if t + u * v > target:
                        break
                    new[t + u * v] += ways[t]
        ways = new
    return ways[target]


def generate(rng):
    cases = [
        {"args": {"clips": [1], "target": 1}, "note": "um trecho exato"},
        {"args": {"clips": [2, 2, 2], "target": 5}, "note": "impossível"},
        {"args": {"clips": [1] * 30, "target": 7}, "note": "tudo igual"},
        {"args": {"clips": [30] * 3, "target": 30}, "note": "repetidos grandes"},
    ]
    while len(cases) < 18:
        n = rng.randint(1, 30)
        clips = [rng.randint(1, rng.choice([5, 12, 30])) for _ in range(n)]
        target = rng.randint(1, 40)
        if count(clips, target) <= 500:
            cases.append({"args": {"clips": clips, "target": target}})
    return cases
