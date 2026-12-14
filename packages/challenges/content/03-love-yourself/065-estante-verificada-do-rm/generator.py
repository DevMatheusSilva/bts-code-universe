from gentools import bst_from_keys, balanced_bst, random_tree


def tamper(rng, level):
    # troca um valor por outro que quebra (ou talvez não) a propriedade
    idx = [i for i, v in enumerate(level) if v is not None]
    i = rng.choice(idx)
    out = list(level)
    out[i] = out[i] + rng.choice([-1, 1]) * rng.randint(1, 40)
    return out


def generate(rng):
    cases = [
        {"args": {"root": []}, "note": "vazia"},
        {"args": {"root": [-1000000000]}, "note": "valor mínimo"},
        {"args": {"root": [10, None, 10]}, "note": "repetido à direita"},
        {"args": {"root": [10, 5, 15, 1, 12]}, "note": "neto à esquerda maior que o avô"},
    ]
    for _ in range(12):
        keys = rng.sample(range(1, 300), rng.randint(2, 40))
        tree = bst_from_keys(keys)
        if rng.random() < 0.6:
            tree = tamper(rng, tree)
        cases.append({"args": {"root": tree}})
    keys = sorted(rng.sample(range(-10 ** 9, 10 ** 9), 12000))
    good = balanced_bst(keys)
    cases.append({"args": {"root": good}, "note": "grande válida", "skip_brute": True})
    bad = list(good)
    bad[-1] = bad[0]
    cases.append({"args": {"root": bad}, "note": "grande, folha inválida", "skip_brute": True})
    return cases
