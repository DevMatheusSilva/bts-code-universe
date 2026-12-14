def exit_time(boxes: list[int], k: int) -> int:
    target = boxes[k]
    total = 0
    for i, b in enumerate(boxes):
        total += min(b, target) if i <= k else min(b, target - 1)
    return total
