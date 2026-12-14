from gentools import random_edges


def dag(rng, n, m):
    order = list(range(n))
    rng.shuffle(order)
    pos = {v: i for i, v in enumerate(order)}
    edges = []
    for a, b in random_edges(rng, n, m):
        if pos[a] < pos[b]:
            edges.append([a, b])
        else:
            edges.append([b, a])
    return edges


def generate(rng):
    cases = [
        {"args": {"n": 1, "rules": []}, "note": "sem regras"},
        {"args": {"n": 1, "rules": [[0, 0]]}, "note": "auto-dependência"},
        {"args": {"n": 2, "rules": [[0, 1], [1, 0]]}, "note": "ciclo de 2"},
        {"args": {"n": 3, "rules": [[0, 1], [1, 2], [0, 2]]}, "note": "sem ciclo, caminhos convergentes"},
    ]
    for _ in range(12):
        n = rng.randint(2, 40)
        edges = dag(rng, n, rng.randint(0, 2 * n))
        if rng.random() < 0.5 and edges:
            a, b = rng.choice(edges)
            edges.append([b, a]) if [b, a] not in edges else None
            rng.shuffle(edges)
        cases.append({"args": {"n": n, "rules": edges}})
    n = 12000
    big = dag(rng, n, 16000)
    cases.append({"args": {"n": n, "rules": big}, "note": "grande sem ciclo", "skip_brute": True})
    chain = [[i, i + 1] for i in range(n - 1)] + [[n - 1, 0]]
    cases.append({"args": {"n": n, "rules": chain}, "note": "ciclo gigante", "skip_brute": True})
    return cases
