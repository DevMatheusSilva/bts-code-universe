from gentools import random_tree_edges


def generate(rng):
    cases = [
        {"args": {"n": 1, "roads": []}, "note": "uma cidade"},
        {"args": {"n": 5, "roads": [[0, 1], [0, 2], [0, 3], [0, 4]]}, "note": "estrela"},
        {"args": {"n": 5, "roads": [[3, 1], [1, 4], [4, 0], [0, 2]]}, "note": "linha embaralhada"},
    ]
    for _ in range(10):
        n = rng.randint(2, 80)
        cases.append({"args": {"n": n, "roads": random_tree_edges(rng, n)}})
    n = 14000
    cases.append({"args": {"n": n, "roads": random_tree_edges(rng, n)}, "note": "grande", "skip_brute": True})
    perm = list(range(n))
    rng.shuffle(perm)
    cases.append({"args": {"n": n, "roads": [[perm[i], perm[i + 1]] for i in range(n - 1)]}, "note": "linha gigante", "skip_brute": True})
    return cases
