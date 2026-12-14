# Força-bruta independente: guarda o histórico inteiro como lista + cursor, e soma no fim.
def total_pushups(ops):
    history = []
    cursor = 0  # séries ativas são history[:cursor]
    for op in ops:
        if op == "undo":
            if cursor > 0:
                cursor -= 1
        elif op == "redo":
            if cursor < len(history):
                cursor += 1
        else:
            history = history[:cursor] + [int(op[4:])]
            cursor = len(history)
    return sum(history[:cursor])
