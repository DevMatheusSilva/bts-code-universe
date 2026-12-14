from gentools import bst_from_keys, balanced_bst


def generate(rng):
    cases = [
        {"args": {"root": [], "target": 5}, "note": "vazia"},
        {"args": {"root": [50], "target": 50}, "note": "raiz é o alvo"},
        {"args": {"root": [50], "target": 10}, "note": "raiz sem filhos"},
        {"args": {"root": bst_from_keys([10, 20, 30, 40]), "target": 40}, "note": "linha"},
    ]
    for _ in range(10):
        keys = rng.sample(range(1, 500), rng.randint(1, 60))
        target = rng.choice(keys) if rng.random() < 0.6 else rng.randint(1, 510)
        cases.append({"args": {"root": bst_from_keys(keys), "target": target}})
    keys = sorted(rng.sample(range(1, 10 ** 6), 20000))
    cases.append({"args": {"root": balanced_bst(keys), "target": keys[777]}, "note": "grande balanceada", "skip_brute": True})
    return cases
