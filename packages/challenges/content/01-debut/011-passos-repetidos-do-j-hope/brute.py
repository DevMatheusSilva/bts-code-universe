# Força-bruta: para cada j, procura moves[j] em todas as posições anteriores.
def first_repeated_move(moves):
    for j in range(len(moves)):
        for i in range(j):
            if moves[i] == moves[j]:
                return moves[j]
    return ""
