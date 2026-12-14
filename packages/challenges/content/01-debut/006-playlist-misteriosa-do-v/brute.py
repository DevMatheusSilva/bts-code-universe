# Força-bruta independente: para cada início de grupo, conta à frente com um laço interno.
def compress_humming(hum):
    out = ""
    i = 0
    while i < len(hum):
        j = i
        while j < len(hum) and hum[j] == hum[i]:
            j += 1
        out = out + hum[i] + str(j - i)
        i = j
    return out
