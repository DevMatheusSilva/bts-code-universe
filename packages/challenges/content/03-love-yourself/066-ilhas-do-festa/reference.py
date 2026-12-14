def count_islands(photo: list[str]) -> int:
    R, C = len(photo), len(photo[0])
    seen = [[False] * C for _ in range(R)]
    islands = 0
    for r in range(R):
        for c in range(C):
            if photo[r][c] != "A" or seen[r][c]:
                continue
            islands += 1
            seen[r][c] = True
            stack = [(r, c)]
            while stack:
                y, x = stack.pop()
                for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                    if 0 <= ny < R and 0 <= nx < C and photo[ny][nx] == "A" and not seen[ny][nx]:
                        seen[ny][nx] = True
                        stack.append((ny, nx))
    return islands
