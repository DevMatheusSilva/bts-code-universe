# Força-bruta independente: para cada integrante, soma as posições dele com um contador próprio.
def split_snack_bill(prices):
    result = []
    for member in range(7):
        total = 0
        pos = member
        while pos < len(prices):
            total += prices[pos]
            pos += 7
        result.append(total)
    return result
