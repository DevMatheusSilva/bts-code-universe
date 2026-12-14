# Força-bruta independente: tabela de tradução construída andando letra por letra.
import string


def decode_message(message, shift):
    s = shift % 26
    low = string.ascii_lowercase
    up = string.ascii_uppercase
    table = {}
    for i in range(26):
        j = i
        for _ in range(s):
            j = j - 1 if j > 0 else 25
        table[low[i]] = low[j]
        table[up[i]] = up[j]
    return "".join(table.get(c, c) for c in message)
