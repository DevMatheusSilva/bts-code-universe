# Força-bruta: para cada início, estende até repetir.
def longest_fresh_streak(history):
    best = 0
    for i in range(len(history)):
        seen = set()
        for j in range(i, len(history)):
            if history[j] in seen:
                break
            seen.add(history[j])
        best = max(best, len(seen))
    return best
