import string

ALPHA = string.ascii_letters + string.digits + "!?#*"


def generate(rng):
    cases = [
        {"args": {"history": "a"}, "note": "um"},
        {"args": {"history": "aaaa"}, "note": "tudo igual"},
        {"args": {"history": "abba"}, "note": "ocorrência antiga fora da janela"},
        {"args": {"history": ALPHA}, "note": "tudo distinto"},
    ]
    for _ in range(12):
        alpha = ALPHA[: rng.randint(2, 30)]
        cases.append({"args": {"history": "".join(rng.choice(alpha) for _ in range(rng.randint(1, 120)))}})
    cases.append({"args": {"history": "".join(rng.choice(ALPHA) for _ in range(50000))}, "note": "máximo", "skip_brute": True})
    return cases
