# Validação independente: union-find ingênuo, depois agrupa.
def biggest_relay(n, rails):
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            x = parent[x]
        return x

    for a, b in rails:
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
    groups = {}
    for v in range(n):
        groups.setdefault(find(v), []).append(v)
    best = None
    for members in groups.values():
        key = (-len(members), min(members))
        if best is None or key < best:
            best = key
    return [-best[0], best[1]]
