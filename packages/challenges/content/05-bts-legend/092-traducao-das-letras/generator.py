def mutate(rng, s, k, alpha):
    s = list(s)
    for _ in range(k):
        op = rng.random()
        if op < 0.33 and s:
            del s[rng.randrange(len(s))]
        elif op < 0.66:
            s.insert(rng.randint(0, len(s)), rng.choice(alpha))
        elif s:
            s[rng.randrange(len(s))] = rng.choice(alpha)
    return "".join(s)


def generate(rng):
    alpha = "abcdefghijklmnopqrstuvwxyz "
    cases = [
        {"args": {"draft": "", "final": ""}, "note": "vazias"},
        {"args": {"draft": "", "final": "butter"}, "note": "só inserções"},
        {"args": {"draft": "spring day", "final": "spring day"}, "note": "iguais"},
        {"args": {"draft": "abc", "final": "xyz"}, "note": "tudo diferente"},
    ]
    for _ in range(12):
        a = "".join(rng.choice(alpha[: rng.randint(3, 27)]) for _ in range(rng.randint(0, 40)))
        b = mutate(rng, a, rng.randint(0, 15), alpha) if rng.random() < 0.7 else "".join(rng.choice(alpha) for _ in range(rng.randint(0, 40)))
        cases.append({"args": {"draft": a, "final": b}})
    a = "".join(rng.choice(alpha) for _ in range(600))
    cases.append({"args": {"draft": a, "final": mutate(rng, a, 200, alpha)}, "note": "máximo", "skip_brute": True})
    return cases
