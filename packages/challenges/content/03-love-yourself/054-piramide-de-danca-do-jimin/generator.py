from gentools import random_tree, tree_to_level


def avl_like(rng, n):
    # árvore balanceada com formato variado: divide n-1 nós entre os lados mantendo alturas próximas
    nodes = {}
    counter = [0]

    def min_nodes(h):
        a, b = 0, 1
        for _ in range(h):
            a, b = b, a + b + 1
        return a

    def build(k):
        if k == 0:
            return None
        idx = counter[0]
        counter[0] += 1
        nodes[idx] = [rng.randint(1, 99), None, None]
        rest = k - 1
        left = rng.randint(rest // 3, rest - rest // 3) if rest > 1 else rest
        nodes[idx][1] = build(left)
        nodes[idx][2] = build(rest - left)
        return idx

    root = build(n)
    return tree_to_level(nodes, root)


def generate(rng):
    val = lambda i: rng.randint(1, 99)
    cases = [
        {"args": {"root": []}, "note": "vazia"},
        {"args": {"root": [1]}, "note": "um nó"},
        {"args": {"root": [1, 2]}, "note": "dois nós"},
        {"args": {"root": [1, 2, None, 3]}, "note": "linha de 3"},
        {"args": {"root": [1, 2, 2, 3, None, None, 3, 4, None, None, 4]}, "note": "desequilíbrio só embaixo"},
    ]
    for _ in range(6):
        cases.append({"args": {"root": random_tree(rng, rng.randint(2, 40), val)}})
    for _ in range(6):
        cases.append({"args": {"root": avl_like(rng, rng.randint(2, 60))}})
    cases.append({"args": {"root": random_tree(rng, 16383, val, "balanced")}, "note": "cheia grande", "skip_brute": True})
    cases.append({"args": {"root": random_tree(rng, 5000, val, "left")}, "note": "linha profunda", "skip_brute": True})
    return cases
