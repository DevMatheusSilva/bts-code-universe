WORDS = ["moon", "sol", "demian", "alquimista", "echo", "little", "prince", "ostras", "asas", "the", "an", "a", "o", "os", "as", "theory", "answer", "Love", "Yourself", "Map", "Soul", "Wings"]
ARTS = ["The", "the", "A", "a", "An", "O", "Os", "As", "THE"]


def title(rng):
    words = [rng.choice(WORDS) for _ in range(rng.randint(1, 4))]
    if rng.random() < 0.5:
        words.insert(0, rng.choice(ARTS))
    t = " ".join(words)
    return t[0].upper() + t[1:] if rng.random() < 0.6 else t


def generate(rng):
    cases = [
        {"args": {"titles": []}, "note": "vazia"},
        {"args": {"titles": ["A"]}, "note": "só a palavra 'a', sem espaço"},
        {"args": {"titles": ["The", "The Answer", "Answer"]}, "note": "artigo sozinho"},
        {"args": {"titles": ["A A", "a a", "A b"]}, "note": "artigo duas vezes"},
        {"args": {"titles": ["Os Sete", "Osaka", "As Sete"]}, "note": "empate e prefixo falso"},
    ]
    for _ in range(10):
        cases.append({"args": {"titles": [title(rng) for _ in range(rng.randint(1, 40))]}})
    cases.append({"args": {"titles": [title(rng) for _ in range(10000)]}, "note": "máximo", "skip_brute": True})
    return cases
