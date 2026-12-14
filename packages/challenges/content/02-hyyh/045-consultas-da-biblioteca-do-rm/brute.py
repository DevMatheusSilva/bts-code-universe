# Força-bruta: conta tudo em cada consulta.
def count_in_ranges(pages, queries):
    return [sum(1 for p in pages if lo <= p <= hi) for lo, hi in queries]
