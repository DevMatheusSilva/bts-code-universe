# Força-bruta independente: reduz a lista repetidamente, achando o primeiro operador (O(n²)).
from fractions import Fraction


def eval_mix(tokens):
    items = [t if (len(t) == 1 and t in "+-*/") else int(t) for t in tokens]
    while len(items) > 1:
        for i, t in enumerate(items):
            if isinstance(t, str):
                a, b = items[i - 2], items[i - 1]
                if t == "+":
                    v = a + b
                elif t == "-":
                    v = a - b
                elif t == "*":
                    v = a * b
                else:
                    f = Fraction(a, b)
                    v = int(f)  # int(Fraction) trunca em direção a zero
                items[i - 2:i + 1] = [v]
                break
    return items[0]
