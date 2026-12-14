def is_safe_choreo(moves: str) -> bool:
    pair = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in moves:
        if ch in pair:
            if not stack or stack.pop() != pair[ch]:
                return False
        else:
            stack.append(ch)
    return not stack
