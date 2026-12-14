# Força-bruta: varredura linear.
def shelf_range(years, target):
    idx = [i for i, y in enumerate(years) if y == target]
    return [idx[0], idx[-1]] if idx else [-1, -1]
