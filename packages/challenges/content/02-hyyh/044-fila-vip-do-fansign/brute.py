# Força-bruta: lista Python comum (O(n²)).
def fansign_log(events):
    q = []
    served = []
    for ev in events:
        parts = ev.split()
        if parts[0] == "arrive":
            q = q + [parts[1]]
        elif parts[0] == "vip":
            q = [parts[1]] + q
        elif parts[0] == "serve":
            if q:
                served.append(q[0])
                q = q[1:]
        elif parts[0] == "leave":
            if q:
                q = q[:-1]
    return served
