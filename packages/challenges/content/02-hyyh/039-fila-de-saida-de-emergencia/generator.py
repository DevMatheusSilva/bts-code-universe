def generate(rng):
    cases = [
        {"args": {"boxes": [1], "k": 0}, "note": "uma pessoa"},
        {"args": {"boxes": [3, 3, 3], "k": 0}, "note": "primeiro, empate"},
        {"args": {"boxes": [3, 3, 3], "k": 2}, "note": "último, empate"},
        {"args": {"boxes": [1, 10, 1], "k": 1}, "note": "o do meio demora"},
    ]
    for _ in range(10):
        n = rng.randint(1, 40)
        boxes = [rng.randint(1, 30) for _ in range(n)]
        cases.append({"args": {"boxes": boxes, "k": rng.randrange(n)}})
    n = 30000
    cases.append({"args": {"boxes": [rng.randint(1, 10000) for _ in range(n)], "k": 12345}, "note": "máximo", "skip_brute": True})
    return cases
