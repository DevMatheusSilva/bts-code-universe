# Força-bruta: testa todos os subconjuntos (n pequeno).
def max_gifts(prices, budget):
    n = len(prices)
    best = 0
    for mask in range(1 << n):
        total = sum(prices[i] for i in range(n) if mask >> i & 1)
        if total <= budget:
            best = max(best, bin(mask).count("1"))
    return best
