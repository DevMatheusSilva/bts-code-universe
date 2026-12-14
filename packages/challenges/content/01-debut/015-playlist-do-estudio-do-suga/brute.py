# Força-bruta: testa todos os pares (O(n²)).
def best_session_pair(durations, session):
    best = -1
    for i in range(len(durations)):
        for j in range(i + 1, len(durations)):
            s = durations[i] + durations[j]
            if s <= session and s > best:
                best = s
    return best
