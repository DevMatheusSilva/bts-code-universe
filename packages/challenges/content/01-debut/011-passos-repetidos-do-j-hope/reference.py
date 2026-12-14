def first_repeated_move(moves: list[str]) -> str:
    seen = set()
    for move in moves:
        if move in seen:
            return move
        seen.add(move)
    return ""
