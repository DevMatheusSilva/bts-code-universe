from gentools import random_edges


def dag(rng, n, m):
    order = list(range(n))
    rng.shuffle(order)
    pos = {v: i for i, v in enumerate(order)}
    return [[a, b] if pos[a] < pos[b] else [b, a] for a, b in random_edges(rng, n, m)]


def generate(rng):
    cases = [
        {"args": {"duration": [7], "deps": []}, "note": "uma tarefa"},
        {"args": {"duration": [1, 1, 1, 1], "deps": [[0, 1], [1, 2], [2, 3]]}, "note": "corrente"},
        {"args": {"duration": [1, 10, 1], "deps": [[0, 2], [1, 2]]}, "note": "espera a mais lenta"},
    ]
    for _ in range(12):
        n = rng.randint(2, 40)
        cases.append({"args": {"duration": [rng.randint(1, 20) for _ in range(n)], "deps": dag(rng, n, rng.randint(0, 2 * n))}})
    n = 12000
    cases.append({"args": {"duration": [rng.randint(1, 1000) for _ in range(n)], "deps": dag(rng, n, 16000)}, "note": "grande", "skip_brute": True})
    return cases
