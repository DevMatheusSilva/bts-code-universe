# Força-bruta: repete "abra tudo que as salas abertas permitem" até estabilizar.
def can_visit_all(keys):
    opened = {0}
    while True:
        new = {k for r in opened for k in keys[r]} | opened
        if new == opened:
            return len(opened) == len(keys)
        opened = new
