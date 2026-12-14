# Força-bruta: todos os subconjuntos (n pequeno).
def pack_carry_on(weights, values, capacity):
    n = len(weights)
    best = 0
    for mask in range(1 << n):
        w = v = 0
        for i in range(n):
            if mask >> i & 1:
                w += weights[i]
                v += values[i]
        if w <= capacity:
            best = max(best, v)
    return best
