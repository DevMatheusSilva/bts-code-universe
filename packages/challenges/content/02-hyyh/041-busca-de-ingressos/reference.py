def find_seat(seats: list[int], seat: int) -> int:
    lo, hi = 0, len(seats) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if seats[mid] == seat:
            return mid
        if seats[lo] <= seats[mid]:
            if seats[lo] <= seat < seats[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if seats[mid] < seat <= seats[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1
