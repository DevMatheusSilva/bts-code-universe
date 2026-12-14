# Força-bruta: uma BFS por roteador, tirando o mínimo.
from collections import deque


def signal_map(plan):
    R, C = len(plan), len(plan[0])
    best = [[-1] * C for _ in range(R)]
    for sr in range(R):
        for sc in range(C):
            if plan[sr][sc] != "R":
                continue
            d = {(sr, sc): 0}
            q = deque([(sr, sc)])
            while q:
                r, c = q.popleft()
                for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < R and 0 <= nc < C and plan[nr][nc] != "#" and (nr, nc) not in d:
                        d[(nr, nc)] = d[(r, c)] + 1
                        q.append((nr, nc))
            for (r, c), v in d.items():
                if best[r][c] == -1 or v < best[r][c]:
                    best[r][c] = v
    return best
