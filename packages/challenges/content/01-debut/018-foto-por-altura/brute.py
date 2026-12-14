# Força-bruta independente: ordenação por contagem construída à mão.
def out_of_place(heights):
    counts = [0] * 201
    for h in heights:
        counts[h] += 1
    expected = []
    for h in range(201):
        expected.extend([h] * counts[h])
    diff = 0
    for i in range(len(heights)):
        if heights[i] != expected[i]:
            diff += 1
    return diff
