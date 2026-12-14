NAMES = ["Ana", "Bia", "Caio", "Dani", "Edu", "Fe", "Gabi", "Hana", "Iris", "Joao", "Kai", "Lia", "Mina", "Nara", "Otto", "Paz", "Rui", "Sol", "Tae", "Yuna"]


def events(rng, n):
    out = []
    for _ in range(n):
        r = rng.random()
        if r < 0.35:
            out.append("arrive " + rng.choice(NAMES))
        elif r < 0.5:
            out.append("vip " + rng.choice(NAMES))
        elif r < 0.85:
            out.append("serve")
        else:
            out.append("leave")
    return out


def generate(rng):
    cases = [
        {"args": {"events": []}, "note": "sem eventos"},
        {"args": {"events": ["serve", "leave"]}, "note": "fila vazia"},
        {"args": {"events": ["vip A", "vip B", "vip C", "serve", "serve", "serve"]}, "note": "só vip"},
        {"args": {"events": ["arrive A", "arrive B", "leave", "leave", "serve"]}, "note": "todos desistem"},
    ]
    for _ in range(10):
        cases.append({"args": {"events": events(rng, rng.randint(1, 60))}})
    cases.append({"args": {"events": events(rng, 30000)}, "note": "máximo", "skip_brute": True})
    return cases
