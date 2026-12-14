# Validação independente: DFS (pré-ordem) anotando a profundidade.
def photo_rows(root):
    rows = []
    stack = [(root, 0)] if root else []
    while stack:
        node, d = stack.pop()
        if d == len(rows):
            rows.append([])
        rows[d].append(node.val)
        if node.right:
            stack.append((node.right, d + 1))
        if node.left:
            stack.append((node.left, d + 1))
    return rows
