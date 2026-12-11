# Força-bruta independente: simula a geladeira como uma lista de garrafinhas.
def remaining_stock(delivered, drunk):
    fridge = list(delivered)
    for flavor in drunk:
        if flavor in fridge:
            fridge.remove(flavor)
    result = {}
    for flavor in fridge:
        result[flavor] = fridge.count(flavor)
    return result
