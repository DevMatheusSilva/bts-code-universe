TARGETS = ["Worldwide Handsome", "Jin", "Kim Seokjin", "Epiphany", "Super Tuna", "Moon", "The Astronaut"]


def scramble(rng, text):
    chars = [c for c in text if c != " "]
    rng.shuffle(chars)
    out = []
    for c in chars:
        out.append(c.upper() if rng.random() < 0.3 else c.lower())
        if rng.random() < 0.15:
            out.append(" ")
    s = "".join(out).strip()
    return s or "x"


def mutate(rng, text):
    s = scramble(rng, text)
    letters = list(s)
    i = rng.randrange(len(letters))
    choice = rng.random()
    if choice < 0.33:
        letters.insert(i, rng.choice("aeiouxyz"))
    elif choice < 0.66 and len(letters) > 1:
        letters.pop(i)
    else:
        letters[i] = "q" if letters[i].lower() != "q" else "w"
    return "".join(letters).strip() or "q"


def generate(rng):
    cases = [
        {"args": {"target": "Jin", "banners": []}, "note": "sem faixas"},
        {"args": {"target": "a b", "banners": ["AB", "ba", "a", "abb"]}, "note": "espaços e maiúsculas"},
        {"args": {"target": "moon", "banners": ["mono", "moon", "mon", "noom", "mooon"]}, "note": "letras repetidas"},
    ]
    for _ in range(10):
        t = rng.choice(TARGETS)
        banners = [scramble(rng, t) if rng.random() < 0.5 else mutate(rng, t) for _ in range(rng.randint(1, 30))]
        cases.append({"args": {"target": t, "banners": banners}})
    t = "Worldwide Handsome"
    cases.append({"args": {"target": t, "banners": [scramble(rng, t) if rng.random() < 0.5 else mutate(rng, t) for _ in range(2000)]}, "note": "máximo", "skip_brute": True})
    return cases
