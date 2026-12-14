# Força-bruta: a cada passo, varre todos os pendentes (O(n²)).
def makeup_order(arrivals, durations):
    pending = set(range(len(arrivals)))
    t, order = 0, []
    while pending:
        ready = [i for i in pending if arrivals[i] <= t]
        if not ready:
            t = min(arrivals[i] for i in pending)
            continue
        i = min(ready, key=lambda j: (durations[j], arrivals[j], j))
        pending.remove(i)
        order.append(i)
        t += durations[i]
    return order
