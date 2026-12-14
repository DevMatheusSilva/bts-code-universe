# Validação independente: DFS recursiva clássica.
def generations(root):
    if root is None:
        return 0
    return 1 + max(generations(root.left), generations(root.right))
