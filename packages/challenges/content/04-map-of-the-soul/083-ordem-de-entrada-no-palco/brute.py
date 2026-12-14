# Força-bruta: itertools.permutations e filtro.
from itertools import permutations


def entrance_orders(n, conflicts, openers):
    bad = {frozenset(c) for c in conflicts}
    ok = set(openers)
    count = 0
    for p in permutations(range(n)):
        if p[0] in ok and all(frozenset((p[i], p[i + 1])) not in bad for i in range(n - 1)):
            count += 1
    return count
