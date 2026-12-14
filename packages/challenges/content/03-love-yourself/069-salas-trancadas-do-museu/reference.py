def can_visit_all(keys: list[list[int]]) -> bool:
    opened = [False] * len(keys)
    opened[0] = True
    stack, count = [0], 1
    while stack:
        room = stack.pop()
        for k in keys[room]:
            if not opened[k]:
                opened[k] = True
                count += 1
                stack.append(k)
    return count == len(keys)
