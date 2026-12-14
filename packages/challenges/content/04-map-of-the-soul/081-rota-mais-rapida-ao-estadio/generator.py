from gentools import random_edges


def weighted(rng, n, m, wmax):
    return [[a, b, rng.randint(0, wmax)] for a, b in random_edges(rng, n, m, directed=True)]


def generate(rng):
    cases = [
        {"args": {"n": 1, "roads": [], "src": 0, "dst": 0}, "note": "mesmo ponto"},
        {"args": {"n": 3, "roads": [[0, 1, 0], [1, 2, 0]], "src": 0, "dst": 2}, "note": "pesos zero"},
        {"args": {"n": 3, "roads": [[0, 2, 100], [0, 1, 1], [1, 2, 1]], "src": 0, "dst": 2}, "note": "mais ruas, mais rápido"},
    ]
    for _ in range(12):
        n = rng.randint(2, 40)
        cases.append({"args": {"n": n, "roads": weighted(rng, n, rng.randint(0, 4 * n), rng.choice([5, 100])), "src": rng.randrange(n), "dst": rng.randrange(n)}})
    n = 10000
    cases.append({"args": {"n": n, "roads": weighted(rng, n, 30000, 10000), "src": 0, "dst": n - 1}, "note": "máximo", "skip_brute": True})
    return cases
