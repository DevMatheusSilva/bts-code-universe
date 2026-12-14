# Força-bruta: testa cada candidato contra o conjunto de arestas.
def mystery_producer(n, follows):
    s = set(map(tuple, follows))
    for c in range(n):
        if all((c, o) not in s for o in range(n)) and all((o, c) in s for o in range(n) if o != c):
            return c
    return -1
