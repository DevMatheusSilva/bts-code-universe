def busy_blocks(slots: list[list[int]]) -> list[list[int]]:
    blocks = []
    for start, end in sorted(slots):
        if blocks and start <= blocks[-1][1]:
            if end > blocks[-1][1]:
                blocks[-1][1] = end
        else:
            blocks.append([start, end])
    return blocks
