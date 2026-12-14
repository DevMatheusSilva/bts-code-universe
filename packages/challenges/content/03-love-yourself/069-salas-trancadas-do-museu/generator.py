from gentools import dedupe


def rooms(rng, n, extra, connected):
    keys = [[] for _ in range(n)]
    order = list(range(1, n))
    rng.shuffle(order)
    order = [0] + order
    hidden = None
    if not connected and n > 1:
        hidden = order[rng.randrange(1, n)]
    for i in range(1, n):
        v = order[i]
        if v == hidden:
            continue
        p = order[rng.randrange(i)]
        while p == hidden:
            p = order[rng.randrange(i)]
        keys[p].append(v)
    for _ in range(extra):
        a, b = rng.randrange(n), rng.randrange(n)
        if b == hidden and a != hidden:
            continue
        keys[a].append(b)
    return keys


def generate(rng):
    cases = [
        {"args": {"keys": [[]]}, "note": "uma sala"},
        {"args": {"keys": [[], [0]]}, "note": "chave na sala trancada"},
        {"args": {"keys": [[0, 0], [1]]}, "note": "chaves repetidas"},
    ]
    for _ in range(12):
        n = rng.randint(2, 40)
        cases.append({"args": {"keys": rooms(rng, n, rng.randint(0, n), rng.random() < 0.5)}})
    cases = dedupe(cases)
    cases.append({"args": {"keys": rooms(rng, 20000, 9000, True)}, "note": "grande conectado", "skip_brute": True})
    cases.append({"args": {"keys": rooms(rng, 20000, 9000, False)}, "note": "grande com sala escondida", "skip_brute": True})
    return cases
