# Validação independente: union-find sobre as células.
def count_islands(photo):
    R, C = len(photo), len(photo[0])
    parent = {}

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for r in range(R):
        for c in range(C):
            if photo[r][c] == "A":
                parent[(r, c)] = (r, c)
    for r in range(R):
        for c in range(C):
            if photo[r][c] != "A":
                continue
            for nr, nc in ((r + 1, c), (r, c + 1)):
                if nr < R and nc < C and photo[nr][nc] == "A":
                    a, b = find((r, c)), find((nr, nc))
                    if a != b:
                        parent[a] = b
    return len({find(x) for x in parent})
