# Força-bruta: todas as permutações (n pequeno).
from itertools import permutations


def mission_assignment(time):
    n = len(time)
    return min(sum(time[i][p[i]] for i in range(n)) for p in permutations(range(n)))
