def expand_choreo(notes: str) -> str:
    def parse(i):
        parts = []
        while i < len(notes) and notes[i] != "]":
            if notes[i].isdigit():
                k = 0
                while notes[i].isdigit():
                    k = k * 10 + int(notes[i])
                    i += 1
                inner, i = parse(i + 1)
                parts.append(inner * k)
                i += 1
            else:
                parts.append(notes[i])
                i += 1
        return "".join(parts), i

    return parse(0)[0]
