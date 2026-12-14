# Força-bruta: soma cada janela.
def best_clip_start(volume, k):
    sums = [sum(volume[i:i + k]) for i in range(len(volume) - k + 1)]
    return sums.index(max(sums))
