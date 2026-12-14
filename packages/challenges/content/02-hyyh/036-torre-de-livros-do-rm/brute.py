# Validação independente: algoritmo iterativo clássico (menor disco gira em ciclo; o outro movimento é o único legal).
def move_library(n):
    if n == 0:
        return []
    pegs = {1: list(range(n, 0, -1)), 2: [], 3: []}
    cycle = [1, 2, 3] if n % 2 == 0 else [1, 3, 2]
    small = 0
    moves = []
    total = 2 ** n - 1
    while len(moves) < total:
        a = cycle[small % 3]
        b = cycle[(small + 1) % 3]
        pegs[b].append(pegs[a].pop())
        moves.append([a, b])
        small += 1
        if len(moves) == total:
            break
        others = [p for p in (1, 2, 3) if p != b]
        x, y = others
        if pegs[x] and (not pegs[y] or pegs[x][-1] < pegs[y][-1]):
            pegs[y].append(pegs[x].pop())
            moves.append([x, y])
        else:
            pegs[x].append(pegs[y].pop())
            moves.append([y, x])
    return moves
