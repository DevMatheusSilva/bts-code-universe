# Força-bruta: todas as permutações (n pequeno).
from itertools import permutations


def perfect_tour(cost):
    n = len(cost)
    if n == 1:
        return 0
    best = float("inf")
    for p in permutations(range(1, n)):
        route = (0,) + p + (0,)
        best = min(best, sum(cost[route[i]][route[i + 1]] for i in range(n)))
    return best
