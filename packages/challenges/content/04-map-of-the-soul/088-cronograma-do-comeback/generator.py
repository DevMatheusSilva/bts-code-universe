from gentools import random_edges


def dag(rng, n, m):
    order = list(range(n))
    rng.shuffle(order)
    pos = {v: i for i, v in enumerate(order)}
    return [[a, b] if pos[a] < pos[b] else [b, a] for a, b in random_edges(rng, n, m)]


def generate(rng):
    cases = [
        {"args": {"n": 1, "deps": []}, "note": "uma tarefa"},
        {"args": {"n": 5, "deps": []}, "note": "sem dependências"},
        {"args": {"n": 3, "deps": [[2, 1], [1, 0]]}, "note": "ordem forçada invertida"},
        {"args": {"n": 3, "deps": [[0, 0]]}, "note": "auto-dependência"},
    ]
    for _ in range(12):
        n = rng.randint(2, 40)
        edges = dag(rng, n, rng.randint(0, 2 * n))
        if rng.random() < 0.25 and edges:
            a, b = rng.choice(edges)
            edges.append([b, a])
        cases.append({"args": {"n": n, "deps": edges}})
    n = 12000
    cases.append({"args": {"n": n, "deps": dag(rng, n, 16000)}, "note": "grande", "skip_brute": True})
    return cases
