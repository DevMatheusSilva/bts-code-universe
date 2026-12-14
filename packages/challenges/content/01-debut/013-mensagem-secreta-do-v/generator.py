import string

CHARS = string.ascii_letters + "  .,!?0123456789-'"


def generate(rng):
    cases = [
        {"args": {"message": "", "shift": 5}, "note": "vazia"},
        {"args": {"message": "abc XYZ", "shift": 26}, "note": "volta completa"},
        {"args": {"message": "a", "shift": 1}, "note": "a vira z"},
        {"args": {"message": "Zz", "shift": 1000000000}, "note": "deslocamento enorme"},
        {"args": {"message": "123 !?", "shift": 7}, "note": "sem letras"},
    ]
    for _ in range(10):
        msg = "".join(rng.choice(CHARS) for _ in range(rng.randint(1, 80)))
        cases.append({"args": {"message": msg, "shift": rng.choice([rng.randint(0, 25), rng.randint(0, 10 ** 9)])}})
    cases.append({"args": {"message": "".join(rng.choice(CHARS) for _ in range(20000)), "shift": 123456789}, "note": "máximo", "skip_brute": True})
    return cases
