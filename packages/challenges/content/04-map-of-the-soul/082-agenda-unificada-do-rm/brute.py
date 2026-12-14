# Força-bruta: junta pares repetidamente até não haver mais mudanças.
def busy_blocks(slots):
    blocks = [list(s) for s in slots]
    changed = True
    while changed:
        changed = False
        for i in range(len(blocks)):
            for j in range(i + 1, len(blocks)):
                a, b = blocks[i], blocks[j]
                if a[0] <= b[1] and b[0] <= a[1]:
                    blocks[i] = [min(a[0], b[0]), max(a[1], b[1])]
                    blocks.pop(j)
                    changed = True
                    break
            if changed:
                break
    return sorted(blocks)
