# Validação independente: DFS iterativa direita-primeiro, primeira visita por profundidade.
def side_camera(root):
    view = []
    stack = [(root, 0)] if root else []
    while stack:
        node, d = stack.pop()
        if d == len(view):
            view.append(node.val)
        if node.left:
            stack.append((node.left, d + 1))
        if node.right:
            stack.append((node.right, d + 1))
    return view
