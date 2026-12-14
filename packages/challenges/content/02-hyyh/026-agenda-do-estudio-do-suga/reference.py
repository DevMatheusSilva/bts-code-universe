from collections import deque


def finish_order(needs: list[int], quantum: int) -> list[int]:
    q = deque(enumerate(needs))
    done = []
    while q:
        i, left = q.popleft()
        left -= min(quantum, left)
        if left == 0:
            done.append(i)
        else:
            q.append((i, left))
    return done
