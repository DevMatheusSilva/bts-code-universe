from gentools import bst_from_keys, balanced_bst


def generate(rng):
    cases = [
        {"args": {"root": [5], "a": 5, "b": 5}, "note": "um nó"},
        {"args": {"root": bst_from_keys([10, 20, 30, 40]), "a": 30, "b": 40}, "note": "linha"},
        {"args": {"root": bst_from_keys([50, 30, 70]), "a": 70, "b": 70}, "note": "a == b"},
    ]
    for _ in range(12):
        keys = rng.sample(range(1, 1000), rng.randint(2, 60))
        a, b = rng.choice(keys), rng.choice(keys)
        cases.append({"args": {"root": bst_from_keys(keys), "a": a, "b": b}})
    keys = sorted(rng.sample(range(1, 10 ** 6), 20000))
    cases.append({"args": {"root": balanced_bst(keys), "a": keys[3], "b": keys[19000]}, "note": "grande", "skip_brute": True})
    return cases
