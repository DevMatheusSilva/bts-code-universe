# Força-bruta independente: registra o passo de cada visita num dicionário.
def loop_size(next_song):
    seen = {}
    cur, t = 0, 0
    while cur != -1:
        if cur in seen:
            return t - seen[cur]
        seen[cur] = t
        cur = next_song[cur]
        t += 1
    return 0
