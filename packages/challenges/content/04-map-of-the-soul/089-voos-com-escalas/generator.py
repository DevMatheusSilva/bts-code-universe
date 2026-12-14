from gentools import random_edges


def generate(rng):
    cases = [
        {"args": {"n": 2, "flights": [], "src": 0, "dst": 1, "k": 1}, "note": "sem voos"},
        {"args": {"n": 3, "flights": [[0, 1, 1], [1, 2, 1]], "src": 0, "dst": 2, "k": 0}, "note": "precisa de escala, não pode"},
        {"args": {"n": 3, "flights": [[0, 1, 1], [1, 2, 1]], "src": 0, "dst": 2, "k": 1}, "note": "uma escala"},
    ]
    for _ in range(12):
        n = rng.randint(2, 25)
        flights = [[a, b, rng.randint(1, 100)] for a, b in random_edges(rng, n, rng.randint(0, 4 * n), directed=True)]
        src, dst = rng.sample(range(n), 2)
        cases.append({"args": {"n": n, "flights": flights, "src": src, "dst": dst, "k": rng.randint(0, n - 1)}})
    n = 300
    flights = [[a, b, rng.randint(1, 10000)] for a, b in random_edges(rng, n, 5000, directed=True)]
    cases.append({"args": {"n": n, "flights": flights, "src": 0, "dst": n - 1, "k": 5}, "note": "grande", "skip_brute": True})
    cases.append({"args": {"n": n, "flights": flights, "src": 3, "dst": 7, "k": 299}, "note": "k máximo", "skip_brute": True})
    return cases
