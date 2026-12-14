# Força-bruta: DP O(n²).
def longest_growth(notes):
    n = len(notes)
    lis = [1] * n
    for i in range(n):
        for j in range(i):
            if notes[j] < notes[i]:
                lis[i] = max(lis[i], lis[j] + 1)
    return max(lis) if lis else 0
