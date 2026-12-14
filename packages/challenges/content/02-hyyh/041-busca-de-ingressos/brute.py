# Força-bruta: busca linear.
def find_seat(seats, seat):
    for i, s in enumerate(seats):
        if s == seat:
            return i
    return -1
