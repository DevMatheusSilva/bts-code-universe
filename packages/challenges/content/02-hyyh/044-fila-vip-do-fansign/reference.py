from collections import deque


def fansign_log(events: list[str]) -> list[str]:
    q = deque()
    served = []
    for ev in events:
        parts = ev.split()
        if parts[0] == "arrive":
            q.append(parts[1])
        elif parts[0] == "vip":
            q.appendleft(parts[1])
        elif parts[0] == "serve" and q:
            served.append(q.popleft())
        elif parts[0] == "leave" and q:
            q.pop()
    return served
