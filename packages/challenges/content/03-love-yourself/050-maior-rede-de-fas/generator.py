from gentools import random_edges


def generate(rng):
    cases = [
        {"args": {"n": 1, "rails": []}, "note": "uma cidade"},
        {"args": {"n": 5, "rails": []}, "note": "todas isoladas: empate"},
        {"args": {"n": 6, "rails": [[4, 5], [3, 4], [0, 1]]}, "note": "maior no fim"},
    ]
    for _ in range(10):
        n = rng.randint(1, 40)
        cases.append({"args": {"n": n, "rails": random_edges(rng, n, rng.randint(0, n))}})
    n = 20000
    cases.append({"args": {"n": n, "rails": random_edges(rng, n, 11000)}, "note": "grande", "skip_brute": True})
    return cases
