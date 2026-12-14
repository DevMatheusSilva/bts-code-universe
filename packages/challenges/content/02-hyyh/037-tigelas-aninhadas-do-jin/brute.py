# Validação independente: usa json para montar a estrutura e soma recursivamente.
import json


def flavor_score(bowl):
    def walk(x, d):
        return sum(walk(y, d + 1) if isinstance(y, list) else y * d for y in x)
    return walk(json.loads(bowl), 1)
