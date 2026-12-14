# Força-bruta: testa todos os subconjuntos sem vizinhos (só para n pequeno).
def best_food_tour(flavor):
    n = len(flavor)
    best = 0
    for mask in range(1 << n):
        if mask & (mask >> 1):
            continue
        best = max(best, sum(flavor[i] for i in range(n) if mask >> i & 1))
    return best
