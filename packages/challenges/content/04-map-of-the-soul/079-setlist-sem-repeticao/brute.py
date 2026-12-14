# Validação independente: enumera multiplicidades por valor distinto.
from collections import Counter


def encore_medleys(clips, target):
    items = sorted(Counter(clips).items())
    out = []

    def go(k, remaining, acc):
        if remaining == 0:
            out.append(list(acc))
            return
        if k == len(items):
            return
        v, c = items[k]
        for use in range(0, c + 1):
            if use * v > remaining:
                break
            go(k + 1, remaining - use * v, acc + [v] * use)

    go(0, target, [])
    return out
