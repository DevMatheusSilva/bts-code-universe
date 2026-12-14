def encore_medleys(clips: list[int], target: int) -> list[list[int]]:
    clips = sorted(clips)
    out, path = [], []

    def explore(start, remaining):
        if remaining == 0:
            out.append(path[:])
            return
        for i in range(start, len(clips)):
            if i > start and clips[i] == clips[i - 1]:
                continue
            if clips[i] > remaining:
                break
            path.append(clips[i])
            explore(i + 1, remaining - clips[i])
            path.pop()

    explore(0, target)
    return out
