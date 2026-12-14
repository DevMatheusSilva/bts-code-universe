# Força-bruta independente: calcula o instante de término de cada gravação rodada a rodada.
def finish_order(needs, quantum):
    left = list(needs)
    finish_time = [0] * len(needs)
    t = 0
    active = [i for i in range(len(needs))]
    while active:
        nxt = []
        for i in active:
            use = min(quantum, left[i])
            t += use
            left[i] -= use
            if left[i] == 0:
                finish_time[i] = t
            else:
                nxt.append(i)
        active = nxt
    return sorted(range(len(needs)), key=lambda i: finish_time[i])
