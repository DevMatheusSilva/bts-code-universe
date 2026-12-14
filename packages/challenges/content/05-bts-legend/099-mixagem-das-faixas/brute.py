# Força-bruta: tenta todas as sequências de junções (n pequeno), com memo por tupla.
from functools import lru_cache


def min_mix_cost(tracks):
    @lru_cache(maxsize=None)
    def go(state):
        if len(state) == 1:
            return 0
        best = None
        for i in range(len(state) - 1):
            s = state[i] + state[i + 1]
            v = s + go(state[:i] + (s,) + state[i + 2:])
            if best is None or v < best:
                best = v
        return best

    return go(tuple(tracks))
