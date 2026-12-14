# Força-bruta independente: procura cada número com busca linear.
def find_missing_book(n, shelf):
    for book in range(1, n + 1):
        found = False
        for x in shelf:
            if x == book:
                found = True
                break
        if not found:
            return book
    return -1
