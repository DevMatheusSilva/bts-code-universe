# Força-bruta: reordena a cada chegada.
def podium_cut(k, scores):
    seen, out = [], []
    for s in scores:
        seen.append(s)
        out.append(sorted(seen, reverse=True)[k - 1] if len(seen) >= k else -1)
    return out
