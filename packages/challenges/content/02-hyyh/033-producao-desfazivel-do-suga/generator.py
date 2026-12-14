LIMIT = 2 ** 31 - 1


def trunc_div(a, b):
    q = abs(a) // abs(b)
    return q if (a >= 0) == (b > 0) else -q


def random_expr(rng, n_ops):
    # constrói pós-fixa válida mantendo os valores intermediários na faixa e sem divisão por zero
    tokens = []
    stack = []
    v = rng.randint(-200, 200)
    tokens.append(str(v))
    stack.append(v)
    ops = 0
    while ops < n_ops or len(stack) > 1:
        if len(stack) >= 2 and (ops >= n_ops or rng.random() < 0.5):
            b, a = stack[-1], stack[-2]
            choices = ["+", "-"]
            if abs(a * b) <= LIMIT:
                choices.append("*")
            if b != 0:
                choices.append("/")
            op = rng.choice(choices)
            r = a + b if op == "+" else a - b if op == "-" else a * b if op == "*" else trunc_div(a, b)
            if abs(r) > LIMIT:
                op, r = "-", a - b
            stack[-2:] = [r]
            tokens.append(op)
            ops += 1
        else:
            v = rng.randint(-200, 200)
            tokens.append(str(v))
            stack.append(v)
    return tokens


def generate(rng):
    cases = [
        {"args": {"tokens": ["42"]}, "note": "só um número"},
        {"args": {"tokens": ["-7", "2", "/"]}, "note": "divisão negativa"},
        {"args": {"tokens": ["0", "5", "/"]}, "note": "zero dividido"},
        {"args": {"tokens": ["2", "3", "4", "*", "-"]}, "note": "ordem"},
        {"args": {"tokens": ["-200", "-200", "*", "-200", "*"]}, "note": "negativos multiplicados"},
    ]
    for _ in range(10):
        cases.append({"args": {"tokens": random_expr(rng, rng.randint(1, 25))}})
    cases.append({"args": {"tokens": random_expr(rng, 9000)}, "note": "grande", "skip_brute": True})
    return cases
