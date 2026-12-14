# Validação independente: rotulagem iterativa (propaga o menor rótulo até estabilizar).
def thank_you_letters(n, links):
    label = list(range(n))
    changed = True
    while changed:
        changed = False
        for a, b in links:
            m = min(label[a], label[b])
            if label[a] != m or label[b] != m:
                label[a] = label[b] = m
                changed = True
    return len(set(label))
