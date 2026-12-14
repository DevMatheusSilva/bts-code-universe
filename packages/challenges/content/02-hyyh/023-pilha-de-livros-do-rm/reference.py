def distance_to_thicker(thickness: list[int]) -> list[int]:
    answer = [0] * len(thickness)
    waiting = []
    for j, t in enumerate(thickness):
        while waiting and thickness[waiting[-1]] < t:
            i = waiting.pop()
            answer[i] = j - i
        waiting.append(j)
    return answer
