from gentools import random_edges, random_tree_edges


def generate(rng):
    cases = [
        {"args": {"n": 1, "links": []}, "note": "uma torre"},
        {"args": {"n": 2, "links": []}, "note": "desconectado"},
        {"args": {"n": 2, "links": [[0, 1, 5], [0, 1, 3]]}, "note": "ligações paralelas"},
        {"args": {"n": 3, "links": [[0, 1, 0], [1, 2, 0], [0, 2, 0]]}, "note": "custos zero"},
    ]
    for _ in range(12):
        n = rng.randint(2, 40)
        edges = random_edges(rng, n, rng.randint(n - 1, 3 * n))
        if rng.random() < 0.7:
            edges += random_tree_edges(rng, n)
        cases.append({"args": {"n": n, "links": [[a, b, rng.randint(0, 50)] for a, b in edges]}})
    n = 10000
    edges = random_tree_edges(rng, n) + random_edges(rng, n, 18000)
    cases.append({"args": {"n": n, "links": [[a, b, rng.randint(0, 100000)] for a, b in edges]}, "note": "grande", "skip_brute": True})
    return cases
