def move_library(n: int) -> list[list[int]]:
    moves = []

    def solve(k, src, dst, aux):
        if k == 0:
            return
        solve(k - 1, src, aux, dst)
        moves.append([src, dst])
        solve(k - 1, aux, dst, src)

    solve(n, 1, 3, 2)
    return moves
