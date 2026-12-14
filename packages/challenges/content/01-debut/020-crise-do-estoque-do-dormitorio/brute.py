# Força-bruta independente: para cada item candidato, verifica lista a lista com busca linear.
def shopping_priority(lists, k):
    candidates = []
    for lst in lists:
        for item in lst:
            if item not in candidates:
                candidates.append(item)
    scored = []
    for item in candidates:
        c = 0
        for lst in lists:
            if item in lst:
                c += 1
        if c >= k:
            scored.append((c, item))
    # ordena: contagem desc, nome asc (bubble sort explícito)
    for i in range(len(scored)):
        for j in range(len(scored) - 1 - i):
            a, b = scored[j], scored[j + 1]
            if a[0] < b[0] or (a[0] == b[0] and a[1] > b[1]):
                scored[j], scored[j + 1] = b, a
    return [item for _, item in scored]
