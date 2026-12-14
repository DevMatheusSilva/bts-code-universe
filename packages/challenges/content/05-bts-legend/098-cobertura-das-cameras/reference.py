def min_cameras(end_minute: int, cameras: list[list[int]]) -> int:
    cams = sorted(cameras)
    covered, count, i = 0, 0, 0
    while covered < end_minute:
        best = covered
        while i < len(cams) and cams[i][0] <= covered:
            if cams[i][1] > best:
                best = cams[i][1]
            i += 1
        if best == covered:
            return -1
        covered = best
        count += 1
    return count
