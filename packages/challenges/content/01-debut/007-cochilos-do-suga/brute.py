# Força-bruta independente: ordenação por seleção com comparação explícita.
def rank_naps(naps):
    items = [list(n) for n in naps]
    def before(a, b):
        if a[1] != b[1]:
            return a[1] > b[1]
        return a[0] < b[0]
    for i in range(len(items)):
        best = i
        for j in range(i + 1, len(items)):
            if before(items[j], items[best]):
                best = j
        items[i], items[best] = items[best], items[i]
    return items
