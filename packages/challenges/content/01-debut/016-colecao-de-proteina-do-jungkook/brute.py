# Força-bruta: para cada início, estende enquanto cresce (O(n²)).
def longest_growth_streak(grams):
    best = 0
    for i in range(len(grams)):
        j = i
        while j + 1 < len(grams) and grams[j + 1] > grams[j]:
            j += 1
        best = max(best, j - i + 1)
    return best
