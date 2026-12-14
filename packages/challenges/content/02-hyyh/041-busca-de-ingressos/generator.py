def rotated(rng, n, hi):
    vals = sorted(rng.sample(range(1, hi + 1), n))
    k = rng.randint(0, n - 1) if n else 0
    return vals[k:] + vals[:k]


def generate(rng):
    cases = [
        {"args": {"seats": [], "seat": 5}, "note": "vazia"},
        {"args": {"seats": [7], "seat": 7}, "note": "um, achou"},
        {"args": {"seats": [7], "seat": 8}, "note": "um, não achou"},
        {"args": {"seats": [2, 1], "seat": 1}, "note": "dois girados"},
        {"args": {"seats": [5, 6, 7, 1, 2], "seat": 2}, "note": "último"},
        {"args": {"seats": [5, 6, 7, 1, 2], "seat": 5}, "note": "primeiro"},
    ]
    for _ in range(12):
        s = rotated(rng, rng.randint(1, 60), 200)
        target = rng.choice(s) if rng.random() < 0.7 else rng.randint(1, 210)
        cases.append({"args": {"seats": s, "seat": target}})
    big = rotated(rng, 30000, 10 ** 6)
    cases.append({"args": {"seats": big, "seat": big[rng.randrange(30000)]}, "note": "máximo", "skip_brute": True})
    return cases
