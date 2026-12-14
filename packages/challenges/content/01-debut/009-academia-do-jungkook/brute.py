# Força-bruta independente: conta cada candidato percorrendo a lista inteira.
def favorite_exercise(exercises):
    best = None
    best_count = -1
    for cand in exercises:
        c = 0
        for e in exercises:
            if e == cand:
                c += 1
        if c > best_count or (c == best_count and cand < best):
            best, best_count = cand, c
    return best
