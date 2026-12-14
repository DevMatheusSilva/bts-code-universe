from gentools import random_tree


def generate(rng):
    val = lambda i: rng.randint(1, 1000)
    cases = [
        {"args": {"root": []}, "note": "vazia"},
        {"args": {"root": [7]}, "note": "só a raiz"},
        {"args": {"root": random_tree(rng, 6, val, "left")}, "note": "linha à esquerda"},
        {"args": {"root": random_tree(rng, 15, val, "balanced")}, "note": "cheia"},
    ]
    for _ in range(10):
        cases.append({"args": {"root": random_tree(rng, rng.randint(1, 60), val)}})
    cases.append({"args": {"root": random_tree(rng, 20000, val)}, "note": "grande aleatória", "skip_brute": True})
    cases.append({"args": {"root": random_tree(rng, 5000, val, "right")}, "note": "linha profunda", "skip_brute": True})
    return cases
