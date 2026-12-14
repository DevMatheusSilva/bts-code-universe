def beat_combos(loops: list[int], target: int) -> list[list[int]]:
    loops = sorted(loops)
    out, path = [], []

    def explore(start, remaining):
        if remaining == 0:
            out.append(path[:])
            return
        for i in range(start, len(loops)):
            if loops[i] > remaining:
                break
            path.append(loops[i])
            explore(i, remaining - loops[i])
            path.pop()

    explore(0, target)
    return out
