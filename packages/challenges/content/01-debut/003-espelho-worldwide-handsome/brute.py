# Força-bruta independente: filtra e compara com a string invertida.
def is_mirror_phrase(phrase):
    clean = "".join(ch.lower() for ch in phrase if ch.isalnum())
    return clean == clean[::-1]
