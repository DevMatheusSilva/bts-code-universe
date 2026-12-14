def generate(rng):
    cases = [
        {"args": {"arrivals": [5], "durations": [3]}, "note": "uma pessoa, chega depois"},
        {"args": {"arrivals": [0, 0, 0], "durations": [2, 2, 2]}, "note": "empate total"},
        {"args": {"arrivals": [0, 0, 1], "durations": [4, 4, 1]}, "note": "empate de duração"},
        {"args": {"arrivals": [3, 2, 1], "durations": [1, 1, 1]}, "note": "desempate por chegada"},
    ]
    for _ in range(10):
        n = rng.randint(1, 40)
        cases.append({"args": {"arrivals": [rng.randint(0, 60) for _ in range(n)], "durations": [rng.randint(1, 10) for _ in range(n)]}})
    n = 20000
    cases.append({"args": {"arrivals": [rng.randint(0, 10 ** 6) for _ in range(n)], "durations": [rng.randint(1, 1000) for _ in range(n)]}, "note": "máximo", "skip_brute": True})
    return cases
