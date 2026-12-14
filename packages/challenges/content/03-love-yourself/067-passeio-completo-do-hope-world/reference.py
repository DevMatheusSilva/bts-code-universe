def full_stage_walks(stage: list[str]) -> int:
    R, C = len(stage), len(stage[0])
    free = sum(ch != "#" for row in stage for ch in row)
    sr = sc = 0
    for r in range(R):
        for c in range(C):
            if stage[r][c] == "S":
                sr, sc = r, c
    seen = [[False] * C for _ in range(R)]

    def dfs(r, c, visited):
        if stage[r][c] == "E":
            return 1 if visited == free else 0
        total = 0
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < R and 0 <= nc < C and stage[nr][nc] != "#" and not seen[nr][nc]:
                seen[nr][nc] = True
                total += dfs(nr, nc, visited + 1)
                seen[nr][nc] = False
        return total

    seen[sr][sc] = True
    return dfs(sr, sc, 1)
