# Validação independente: fórmula fechada do código de Gray.
def light_sequence(n):
    return [i ^ (i >> 1) for i in range(1 << n)]
