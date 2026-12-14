# Força-bruta: para cada pessoa, sobe até a raiz somando 1 em cada ancestral (O(n · profundidade)).
def team_sizes(boss):
    n = len(boss)
    size = [0] * n
    for i in range(n):
        v = i
        while v != -1:
            size[v] += 1
            v = boss[v]
    return size
