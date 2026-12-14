# Força-bruta: para cada livro, procura à direita (O(n²)).
def distance_to_thicker(thickness):
    n = len(thickness)
    out = []
    for i in range(n):
        d = 0
        for j in range(i + 1, n):
            if thickness[j] > thickness[i]:
                d = j - i
                break
        out.append(d)
    return out
