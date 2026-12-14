from collections import deque


def energy_meter(times: list[int]) -> list[int]:
    window = deque()
    out = []
    for t in times:
        window.append(t)
        while window[0] < t - 3000:
            window.popleft()
        out.append(len(window))
    return out
