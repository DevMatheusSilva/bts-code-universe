import string

NOISE = " ,.!?-'\";:"


def palindrome(rng, half_len):
    alphabet = string.ascii_letters + string.digits
    half = [rng.choice(alphabet) for _ in range(half_len)]
    middle = [rng.choice(alphabet)] if rng.random() < 0.5 else []
    core = half + middle + [c for c in reversed(half)]
    out = []
    for c in core:
        out.append(c.upper() if rng.random() < 0.3 else c.lower() if c.isalpha() else c)
        if rng.random() < 0.3:
            out.append(rng.choice(NOISE))
    return "".join(out)


def generate(rng):
    cases = [
        {"args": {"phrase": ""}, "note": "vazia"},
        {"args": {"phrase": "a"}, "note": "um caractere"},
        {"args": {"phrase": "ab"}, "note": "dois diferentes"},
        {"args": {"phrase": "Aa"}, "note": "só caixa diferente"},
        {"args": {"phrase": "0P"}, "note": "dígito x letra"},
        {"args": {"phrase": ".,!"}, "note": "só pontuação"},
        {"args": {"phrase": "A man, a plan, a canal: Panama"}},
        {"args": {"phrase": "race a car"}},
        {"args": {"phrase": "12321"}},
        {"args": {"phrase": "123 21"}},
        {"args": {"phrase": "Jin, nij"}},
    ]
    for _ in range(6):
        p = palindrome(rng, rng.randint(1, 30))
        cases.append({"args": {"phrase": p}})
        # Quebra o palíndromo trocando um caractere alfanumérico.
        chars = list(p)
        idx = [i for i, c in enumerate(chars) if c.isalnum()]
        i = rng.choice(idx)
        chars[i] = "x" if chars[i].lower() != "x" else "y"
        cases.append({"args": {"phrase": "".join(chars)}})
    cases.append({"args": {"phrase": palindrome(rng, 70000)}, "note": "grande, palíndromo"})
    big = list(palindrome(rng, 70000))
    big[len(big) // 2 + 3] = "#"
    big.insert(10, "Q")
    cases.append({"args": {"phrase": "".join(big)}, "note": "grande, não palíndromo"})
    return cases
