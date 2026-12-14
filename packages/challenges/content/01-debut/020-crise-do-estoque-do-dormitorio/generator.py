ITEMS = ["papel", "detergente", "kimchi", "leite-de-banana", "espelho", "ramen", "arroz", "shampoo", "pilhas", "lampada", "ovos", "agua", "cafe", "sabao", "toalha", "chocolate"]


def generate(rng):
    cases = [
        {"args": {"lists": [], "k": 1}, "note": "sem listas"},
        {"args": {"lists": [[], []], "k": 1}, "note": "listas vazias"},
        {"args": {"lists": [["a", "a", "a"]], "k": 1}, "note": "repetição na mesma lista"},
        {"args": {"lists": [["b", "a"], ["a", "b"]], "k": 2}, "note": "empate alfabético"},
        {"args": {"lists": [["x"], ["y"]], "k": 1}, "note": "k=1 lista tudo"},
    ]
    for _ in range(10):
        members = rng.randint(1, 9)
        lists = [[rng.choice(ITEMS) for _ in range(rng.randint(0, 8))] for _ in range(members)]
        cases.append({"args": {"lists": lists, "k": rng.randint(1, members)}})
    words = ["item-%d" % i for i in range(400)]
    big = [[rng.choice(words) for _ in range(rng.randint(40, 120))] for _ in range(400)]
    cases.append({"args": {"lists": big, "k": 60}, "note": "máximo", "skip_brute": True})
    return cases
