from gentools import random_tree


def leaf_sums(level):
    # calcula as somas raiz→folha a partir da representação em ordem de nível
    if not level:
        return []
    nodes = [[level[0], None, None]]
    queue = [0]
    i, qi = 1, 0
    while i < len(level) and qi < len(queue):
        cur = queue[qi]
        qi += 1
        for side in (1, 2):
            if i < len(level) and level[i] is not None:
                nodes.append([level[i], None, None])
                nodes[cur][side] = len(nodes) - 1
                queue.append(len(nodes) - 1)
            i += 1
    sums = []
    stack = [(0, nodes[0][0])]
    while stack:
        v, s = stack.pop()
        _, l, r = nodes[v]
        if l is None and r is None:
            sums.append(s)
        for c in (l, r):
            if c is not None:
                stack.append((c, s + nodes[c][0]))
    return sums


def generate(rng):
    cases = [
        {"args": {"root": [], "target": 0}, "note": "vazia"},
        {"args": {"root": [-3], "target": -3}, "note": "folha única negativa"},
        {"args": {"root": [1, -1, -1, 1, 1, 1, 1], "target": 1}, "note": "todos os caminhos vencem"},
    ]
    for _ in range(12):
        small = rng.random() < 0.6
        val = (lambda i: rng.randint(-3, 3)) if small else (lambda i: rng.randint(-100, 100))
        tree = random_tree(rng, rng.randint(1, 50), val)
        sums = leaf_sums(tree)
        target = rng.choice(sums) if rng.random() < 0.8 else rng.randint(-50, 50)
        cases.append({"args": {"root": tree, "target": target}})
    tree = random_tree(rng, 5000, lambda i: rng.randint(-2, 2))
    cases.append({"args": {"root": tree, "target": 0}, "note": "grande", "skip_brute": True})
    return cases
