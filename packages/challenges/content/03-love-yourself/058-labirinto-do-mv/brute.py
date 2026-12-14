# Validação independente: relaxação repetida de distâncias até estabilizar (estilo Bellman-Ford).
def shortest_take(grid):
    R, C = len(grid), len(grid[0])
    INF = 10 ** 9
    d = [[INF] * C for _ in range(R)]
    for r in range(R):
        for c in range(C):
            if grid[r][c] == "S":
                d[r][c] = 0
            if grid[r][c] == "E":
                end = (r, c)
    changed = True
    while changed:
        changed = False
        for r in range(R):
            for c in range(C):
                if grid[r][c] == "#":
                    continue
                for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] != "#" and d[nr][nc] + 1 < d[r][c]:
                        d[r][c] = d[nr][nc] + 1
                        changed = True
    v = d[end[0]][end[1]]
    return -1 if v >= INF else v
