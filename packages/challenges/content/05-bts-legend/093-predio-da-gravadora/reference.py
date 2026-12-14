from collections import deque


def find_jungkook(floors: list[list[str]]) -> int:
    F, R, C = len(floors), len(floors[0]), len(floors[0][0])
    start = None
    for f in range(F):
        for r in range(R):
            c = floors[f][r].find("S")
            if c != -1:
                start = (f, r, c)
    dist = [[[-1] * C for _ in range(R)] for _ in range(F)]
    sf, sr, sc = start
    dist[sf][sr][sc] = 0
    q = deque([start])
    moves = ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))
    while q:
        f, r, c = q.popleft()
        if floors[f][r][c] == "E":
            return dist[f][r][c]
        d = dist[f][r][c] + 1
        for df, dr, dc in moves:
            nf, nr, nc = f + df, r + dr, c + dc
            if 0 <= nf < F and 0 <= nr < R and 0 <= nc < C and floors[nf][nr][nc] != "#" and dist[nf][nr][nc] == -1:
                dist[nf][nr][nc] = d
                q.append((nf, nr, nc))
    return -1
