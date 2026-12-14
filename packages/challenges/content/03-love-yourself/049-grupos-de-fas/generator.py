from gentools import random_edges, random_tree_edges


def generate(rng):
    cases = [
        {"args": {"n": 1, "links": []}, "note": "uma fanbase"},
        {"args": {"n": 3, "links": [[0, 1], [1, 2], [0, 2]]}, "note": "triângulo"},
        {"args": {"n": 6, "links": [[0, 1], [2, 3], [4, 5]]}, "note": "pares"},
    ]
    for _ in range(10):
        n = rng.randint(1, 40)
        cases.append({"args": {"n": n, "links": random_edges(rng, n, rng.randint(0, n + 5))}})
    n = 20000
    cases.append({"args": {"n": n, "links": random_edges(rng, n, 15000)}, "note": "grande esparso", "skip_brute": True})
    cases.append({"args": {"n": n, "links": random_tree_edges(rng, n)}, "note": "um grupo gigante", "skip_brute": True})
    return cases
