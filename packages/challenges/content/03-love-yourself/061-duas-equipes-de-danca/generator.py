from gentools import random_edges, dedupe


def bipartite(rng, n, m):
    side = [rng.randrange(2) for _ in range(n)]
    edges, seen, tries = [], set(), 0
    while len(edges) < m and tries < 20 * m + 50:
        tries += 1
        a, b = rng.randrange(n), rng.randrange(n)
        if side[a] == side[b] or (min(a, b), max(a, b)) in seen:
            continue
        seen.add((min(a, b), max(a, b)))
        edges.append([a, b])
    return edges


def generate(rng):
    cases = [
        {"args": {"n": 1, "rivals": []}, "note": "um dançarino"},
        {"args": {"n": 5, "rivals": [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]]}, "note": "ciclo ímpar"},
        {"args": {"n": 6, "rivals": [[0, 1], [2, 3], [3, 4], [4, 2]]}, "note": "conflito no segundo componente"},
    ]
    for _ in range(12):
        n = rng.randint(2, 40)
        if rng.random() < 0.6:
            cases.append({"args": {"n": n, "rivals": bipartite(rng, n, rng.randint(0, 2 * n))}})
        else:
            cases.append({"args": {"n": n, "rivals": random_edges(rng, n, rng.randint(1, n))}})
    cases = dedupe(cases)
    n = 20000
    cases.append({"args": {"n": n, "rivals": bipartite(rng, n, 15000)}, "note": "grande bipartido", "skip_brute": True})
    return cases
