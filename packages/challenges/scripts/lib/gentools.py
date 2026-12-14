# Utilitários compartilhados pelos generator.py (importável porque o driver roda deste diretório).
# Tudo aqui é determinístico dado o `rng` recebido.


def tree_to_level(nodes, root):
    """nodes: dict id -> [val, left_id|None, right_id|None]. Retorna lista em ordem de nível com None (sem Nones finais)."""
    if root is None:
        return []
    out, queue, qi = [], [root], 0
    while qi < len(queue):
        cur = queue[qi]
        qi += 1
        if cur is None:
            out.append(None)
            continue
        val, l, r = nodes[cur]
        out.append(val)
        queue.append(l)
        queue.append(r)
    while out and out[-1] is None:
        out.pop()
    return out


def random_tree(rng, n, values, shape="random"):
    """Árvore binária com n nós; values(i) gera o valor do i-ésimo nó. shape: random | left | right | balanced."""
    if n == 0:
        return []
    nodes = {0: [values(0), None, None]}
    if shape == "balanced":
        for i in range(1, n):
            parent = (i - 1) // 2
            nodes[i] = [values(i), None, None]
            nodes[parent][1 if i % 2 == 1 else 2] = i
        return tree_to_level(nodes, 0)
    free = [(0, 1), (0, 2)]
    for i in range(1, n):
        if shape == "left":
            slot = (i - 1, 1)
        elif shape == "right":
            slot = (i - 1, 2)
        else:
            k = rng.randrange(len(free))
            free[k], free[-1] = free[-1], free[k]
            slot = free.pop()
        nodes[i] = [values(i), None, None]
        nodes[slot[0]][slot[1]] = i
        if shape == "random":
            free.append((i, 1))
            free.append((i, 2))
    return tree_to_level(nodes, 0)


def bst_from_keys(keys):
    """Insere as chaves (distintas) numa BST, na ordem dada; retorna ordem de nível."""
    if not keys:
        return []
    nodes = {0: [keys[0], None, None]}
    for i in range(1, len(keys)):
        cur = 0
        while True:
            side = 1 if keys[i] < nodes[cur][0] else 2
            if nodes[cur][side] is None:
                nodes[cur][side] = i
                nodes[i] = [keys[i], None, None]
                break
            cur = nodes[cur][side]
    return tree_to_level(nodes, 0)


def balanced_bst(sorted_keys):
    """BST balanceada a partir de chaves ordenadas (profundidade ~log n, sem recursão profunda)."""
    if not sorted_keys:
        return []
    order = []
    stack = [(0, len(sorted_keys) - 1)]
    # ordem de inserção BFS pelos pontos médios gera uma BST balanceada
    from collections import deque
    q = deque([(0, len(sorted_keys) - 1)])
    while q:
        lo, hi = q.popleft()
        if lo > hi:
            continue
        mid = (lo + hi) // 2
        order.append(sorted_keys[mid])
        q.append((lo, mid - 1))
        q.append((mid + 1, hi))
    del stack
    return bst_from_keys(order)


def random_edges(rng, n, m, directed=False, allow_self=False):
    """m arestas distintas aleatórias entre n vértices (ordenadas de forma determinística)."""
    seen = set()
    edges = []
    limit = n * (n - 1) // (1 if directed else 2) + (n if allow_self else 0)
    m = min(m, limit)
    while len(edges) < m:
        a, b = rng.randrange(n), rng.randrange(n)
        if a == b and not allow_self:
            continue
        key = (a, b) if directed else (min(a, b), max(a, b))
        if key in seen:
            continue
        seen.add(key)
        edges.append([a, b])
    return edges


def random_tree_edges(rng, n):
    """Arestas de uma árvore aleatória com n vértices (0..n-1)."""
    perm = list(range(n))
    rng.shuffle(perm)
    edges = []
    for i in range(1, n):
        edges.append([perm[rng.randrange(i)], perm[i]])
    return edges


def random_grid(rng, rows, cols, p_wall, open_ch=".", wall_ch="#"):
    return ["".join(wall_ch if rng.random() < p_wall else open_ch for _ in range(cols)) for _ in range(rows)]


def dedupe(cases):
    """Remove casos com args idênticos, preservando a ordem."""
    import json
    seen, out = set(), []
    for c in cases:
        key = json.dumps(c["args"], sort_keys=True)
        if key not in seen:
            seen.add(key)
            out.append(c)
    return out
