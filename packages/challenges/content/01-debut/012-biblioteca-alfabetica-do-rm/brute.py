# Força-bruta independente: ordenação por inserção estável com chave calculada à mão.
def key_of(title):
    low = title.lower()
    for art in ("the ", "an ", "os ", "as ", "a ", "o "):
        if low.startswith(art):
            return low[len(art):]
    return low


def catalog_order(titles):
    out = []
    for t in titles:
        k = key_of(t)
        pos = len(out)
        while pos > 0 and key_of(out[pos - 1]) > k:
            pos -= 1
        out.insert(pos, t)
    return out
