# Força-bruta: busca linear pelo primeiro número fora do lugar.
def missing_photocard(cards):
    for i, c in enumerate(cards):
        if c != i + 1:
            return i + 1
    return len(cards) + 1
