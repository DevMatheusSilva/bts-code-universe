# Força-bruta independente: busca linear em lista para cada cartão (O(n·m)).
def missing_photocards(official, owned):
    result = []
    for card in official:
        found = False
        for mine in owned:
            if mine == card:
                found = True
                break
        if not found:
            result.append(card)
    return result
