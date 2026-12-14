# Força-bruta independente: ordena as letras de cada frase e compara.
def count_tribute_banners(target, banners):
    t = sorted(c.lower() for c in target if c != " ")
    count = 0
    for b in banners:
        if sorted(c.lower() for c in b if c != " ") == t:
            count += 1
    return count
