# Validação independente: Dijkstra lexicográfico não serve; usamos BFS por camadas com conjunto de (r,c,usadas) sem atalho.
from collections import deque


def escape_steps(hall, k):
    R, C = len(hall), len(hall[0])
    start = (0, 0, 0)
    dist = {start: 0}
    q = deque([start])
    best = -1
    while q:
        r, c, u = q.popleft()
        if (r, c) == (R - 1, C - 1):
            d = dist[(r, c, u)]
            if best == -1 or d < best:
                best = d
            continue
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < R and 0 <= nc < C:
                nu = u + (1 if hall[nr][nc] == "#" else 0)
                st = (nr, nc, nu)
                if nu <= k and st not in dist:
                    dist[st] = dist[(r, c, u)] + 1
                    q.append(st)
    return best
