def matrix(rng, n, hi, symmetric):
    m = [[0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            if i == j:
                continue
            if symmetric and j < i:
                m[i][j] = m[j][i]
            else:
                m[i][j] = rng.randint(0, hi)
    return m


def generate(rng):
    cases = [
        {"args": {"cost": [[0]]}, "note": "só Seul"},
        {"args": {"cost": [[0, 5], [5, 0]]}, "note": "duas cidades"},
        {"args": {"cost": matrix(rng, 5, 0, True)}, "note": "tudo grátis"},
    ]
    for _ in range(12):
        n = rng.randint(2, 8)
        cases.append({"args": {"cost": matrix(rng, n, rng.choice([10, 100, 10000]), rng.random() < 0.5)}})
    cases.append({"args": {"cost": matrix(rng, 15, 10000, False)}, "note": "máximo", "skip_brute": True})
    return cases
