from gentools import random_edges, dedupe


def with_producer(rng, n, extra, break_it=None):
    c = rng.randrange(n)
    edges = [[o, c] for o in range(n) if o != c]
    others = [e for e in random_edges(rng, n, extra, directed=True) if e[0] != c and e[1] != c]
    edges += others
    if break_it == "follow" and n > 1:
        o = rng.choice([v for v in range(n) if v != c])
        edges.append([c, o])
    elif break_it == "missing" and n > 1:
        edges.pop(rng.randrange(n - 1))
    rng.shuffle(edges)
    return edges


def generate(rng):
    cases = [
        {"args": {"n": 1, "follows": []}, "note": "uma pessoa"},
        {"args": {"n": 2, "follows": []}, "note": "ninguém segue ninguém"},
        {"args": {"n": 2, "follows": [[0, 1], [1, 0]]}, "note": "seguem um ao outro"},
    ]
    for _ in range(12):
        n = rng.randint(2, 30)
        mode = rng.choice([None, None, "follow", "missing"])
        cases.append({"args": {"n": n, "follows": with_producer(rng, n, rng.randint(0, 2 * n), mode)}})
    cases = dedupe(cases)
    n = 15000
    cases.append({"args": {"n": n, "follows": with_producer(rng, n, 12000)}, "note": "grande com produtor", "skip_brute": True})
    return cases
