# Força-bruta independente: emparelhamento máximo por busca exaustiva com memo (casos pequenos).
from functools import lru_cache


def min_platforms(weights, limit):
    n = len(weights)
    if n > 16:
        raise ValueError("brute só para n pequeno")

    @lru_cache(maxsize=None)
    def best(mask):
        if mask == 0:
            return 0
        i = (mask & -mask).bit_length() - 1
        rest = mask & ~(1 << i)
        res = 1 + best(rest)
        m = rest
        while m:
            j = (m & -m).bit_length() - 1
            if weights[i] + weights[j] <= limit:
                res = min(res, 1 + best(rest & ~(1 << j)))
            m &= m - 1
        return res

    return best((1 << n) - 1)
