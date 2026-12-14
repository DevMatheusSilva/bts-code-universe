# Validação independente: gera todos os caminhos raiz→folha (pilha explícita) e filtra.
def winning_paths(root, target):
    if root is None:
        return []
    all_paths = []
    stack = [(root, [root.val])]
    while stack:
        node, p = stack.pop()
        if not node.left and not node.right:
            all_paths.append(p)
        if node.right:
            stack.append((node.right, p + [node.right.val]))
        if node.left:
            stack.append((node.left, p + [node.left.val]))
    return [p for p in all_paths if sum(p) == target]
