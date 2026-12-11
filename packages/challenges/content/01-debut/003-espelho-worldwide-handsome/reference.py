def is_mirror_phrase(phrase: str) -> bool:
    left, right = 0, len(phrase) - 1
    while left < right:
        if not phrase[left].isalnum():
            left += 1
        elif not phrase[right].isalnum():
            right -= 1
        else:
            if phrase[left].lower() != phrase[right].lower():
                return False
            left += 1
            right -= 1
    return True
