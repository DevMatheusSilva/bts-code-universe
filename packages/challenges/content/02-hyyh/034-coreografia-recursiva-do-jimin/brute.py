# Força-bruta independente: substitui repetidamente o grupo mais interno com expressão regular.
import re

INNER = re.compile(r"(\d+)\[([a-z]*)\]")


def expand_choreo(notes):
    s = notes
    while "[" in s:
        s = INNER.sub(lambda m: m.group(2) * int(m.group(1)), s, count=1)
    return s
