# Força-bruta: para cada instante, conta todos os anteriores na janela.
def energy_meter(times):
    out = []
    for i, t in enumerate(times):
        c = 0
        for j in range(i + 1):
            if times[j] >= t - 3000:
                c += 1
        out.append(c)
    return out
