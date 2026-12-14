def total_pushups(ops: list[str]) -> int:
    done, undone = [], []
    total = 0
    for op in ops:
        if op == "undo":
            if done:
                x = done.pop()
                undone.append(x)
                total -= x
        elif op == "redo":
            if undone:
                x = undone.pop()
                done.append(x)
                total += x
        else:
            x = int(op.split()[1])
            done.append(x)
            total += x
            undone.clear()
    return total
