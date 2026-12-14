OPEN = "([{"
CLOSE = ")]}"


def balanced(rng, pairs):
    out, stack = [], []
    while pairs > 0 or stack:
        if pairs > 0 and (not stack or rng.random() < 0.55):
            i = rng.randrange(3)
            out.append(OPEN[i])
            stack.append(i)
            pairs -= 1
        else:
            out.append(CLOSE[stack.pop()])
    return "".join(out)


def corrupt(rng, s):
    if not s:
        return ")"
    chars = list(s)
    i = rng.randrange(len(chars))
    kind = rng.random()
    if kind < 0.4:
        chars[i] = rng.choice(OPEN + CLOSE)
    elif kind < 0.7:
        del chars[i]
    else:
        j = rng.randrange(len(chars))
        chars[i], chars[j] = chars[j], chars[i]
    return "".join(chars)


def generate(rng):
    cases = [
        {"args": {"moves": ""}, "note": "vazia"},
        {"args": {"moves": ")"}, "note": "fecha sem abrir"},
        {"args": {"moves": "("}, "note": "abre sem fechar"},
        {"args": {"moves": "(]"}, "note": "tipo errado"},
        {"args": {"moves": "()[]{}"}, "note": "sequência simples"},
    ]
    for _ in range(12):
        s = balanced(rng, rng.randint(1, 30))
        cases.append({"args": {"moves": s if rng.random() < 0.5 else corrupt(rng, s)}})
    big = balanced(rng, 15000)
    cases.append({"args": {"moves": big}, "note": "máximo válido", "skip_brute": True})
    cases.append({"args": {"moves": big[:-1] + "]" if big[-1] != "]" else big[:-1] + ")"}, "note": "máximo, último errado", "skip_brute": True})
    return cases
