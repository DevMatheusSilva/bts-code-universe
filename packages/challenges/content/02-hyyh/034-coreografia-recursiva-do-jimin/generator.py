import string


def build(rng, depth, budget):
    # retorna (texto_compactado, tamanho_expandido)
    parts, size = [], 0
    for _ in range(rng.randint(1, 3)):
        if depth > 0 and rng.random() < 0.5:
            k = rng.randint(1, 12)
            inner, isize = build(rng, depth - 1, budget)
            if (size + k * isize) <= budget and isize > 0:
                parts.append("%d[%s]" % (k, inner))
                size += k * isize
                continue
        ch = "".join(rng.choice("abcdgjksvx") for _ in range(rng.randint(1, 3)))
        parts.append(ch)
        size += len(ch)
    return "".join(parts), size


def generate(rng):
    cases = [
        {"args": {"notes": "a"}, "note": "só uma letra"},
        {"args": {"notes": "1[a]"}, "note": "k = 1"},
        {"args": {"notes": "2[]a"}, "note": "repetição vazia"},
        {"args": {"notes": "2[2[2[2[x]]]]"}, "note": "aninhamento fundo"},
        {"args": {"notes": "abc3[d]ef"}, "note": "letras dos dois lados"},
    ]
    for _ in range(10):
        text, _ = build(rng, rng.randint(1, 4), 3000)
        cases.append({"args": {"notes": text[:100] if len(text) <= 100 else build(rng, 1, 200)[0]}})
    cases.append({"args": {"notes": "300[ab300[c]]"}, "note": "saída grande", "skip_brute": True})
    return cases
