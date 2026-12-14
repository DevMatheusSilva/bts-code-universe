# Validação independente: relaxação repetida até estabilizar.
def find_jungkook(floors):
    F, R, C = len(floors), len(floors[0]), len(floors[0][0])
    INF = 10 ** 9
    cells = [(f, r, c) for f in range(F) for r in range(R) for c in range(C) if floors[f][r][c] != "#"]
    d = {p: INF for p in cells}
    for p in cells:
        if floors[p[0]][p[1]][p[2]] == "S":
            d[p] = 0
        if floors[p[0]][p[1]][p[2]] == "E":
            end = p
    changed = True
    while changed:
        changed = False
        for (f, r, c) in cells:
            for q in ((f + 1, r, c), (f - 1, r, c), (f, r + 1, c), (f, r - 1, c), (f, r, c + 1), (f, r, c - 1)):
                if q in d and d[q] + 1 < d[(f, r, c)]:
                    d[(f, r, c)] = d[q] + 1
                    changed = True
    return -1 if d[end] >= INF else d[end]
