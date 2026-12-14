# Força-bruta independente: simula tigela por tigela (só para casos pequenos).
def max_ramen_bowls(recipe, pantry):
    stock = list(pantry)
    bowls = 0
    while all(stock[i] >= recipe[i] for i in range(len(recipe))):
        for i in range(len(recipe)):
            stock[i] -= recipe[i]
        bowls += 1
    return bowls
