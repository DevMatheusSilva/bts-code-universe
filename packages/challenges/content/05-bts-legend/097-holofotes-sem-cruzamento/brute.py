# Força-bruta: permutações de colunas (n pequeno) e checagem das diagonais.
from itertools import permutations


def spotlight_formations(n):
    count = 0
    for p in permutations(range(n)):
        if len({r - c for r, c in enumerate(p)}) == n and len({r + c for r, c in enumerate(p)}) == n:
            count += 1
    return count
