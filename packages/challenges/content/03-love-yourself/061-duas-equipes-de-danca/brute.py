# Validação independente: union-find com paridade (cada aresta impõe "cores diferentes").
def can_split_teams(n, rivals):
    parent = list(range(n))
    parity = [0] * n

    def find(x):
        p = 0
        while parent[x] != x:
            p ^= parity[x]
            x = parent[x]
        return x, p

    for a, b in rivals:
        ra, pa = find(a)
        rb, pb = find(b)
        if ra == rb:
            if pa == pb:
                return False
        else:
            parent[ra] = rb
            parity[ra] = pa ^ pb ^ 1
    return True
