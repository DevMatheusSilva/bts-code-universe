from gentools import random_tree


def generate(rng):
    val = lambda i: rng.randint(1, 999)
    cases = [
        {"args": {"root": []}, "note": "vazia"},
        {"args": {"root": random_tree(rng, 5, val, "right")}, "note": "linha"},
        {"args": {"root": random_tree(rng, 31, val, "balanced")}, "note": "cheia"},
    ]
    for _ in range(10):
        cases.append({"args": {"root": random_tree(rng, rng.randint(1, 60), val)}})
    cases.append({"args": {"root": random_tree(rng, 20000, val)}, "note": "grande", "skip_brute": True})
    return cases
