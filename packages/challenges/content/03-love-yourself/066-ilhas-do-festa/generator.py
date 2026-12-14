from gentools import random_grid


def generate(rng):
    cases = [
        {"args": {"photo": ["."]}, "note": "vazio"},
        {"args": {"photo": ["A"]}, "note": "uma célula"},
        {"args": {"photo": ["AAA", "AAA"]}, "note": "uma ilha cheia"},
    ]
    for _ in range(10):
        cases.append({"args": {"photo": random_grid(rng, rng.randint(1, 15), rng.randint(1, 15), rng.choice([0.3, 0.5, 0.7]), ".", "A")}})
    cases.append({"args": {"photo": random_grid(rng, 200, 200, 0.45, ".", "A")}, "note": "grande", "skip_brute": True})
    cases.append({"args": {"photo": ["A" * 200] * 200}, "note": "ilha gigante", "skip_brute": True})
    return cases
