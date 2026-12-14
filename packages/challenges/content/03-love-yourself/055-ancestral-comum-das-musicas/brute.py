# Validação independente: guarda os caminhos raiz→a e raiz→b e pega o último nó em comum.
def _path(root, x):
    path = []
    node = root
    while node:
        path.append(node.val)
        if node.val == x:
            return path
        node = node.left if x < node.val else node.right
    raise ValueError("valor ausente")


def shared_folder(root, a, b):
    pa, pb = _path(root, a), _path(root, b)
    last = None
    for x, y in zip(pa, pb):
        if x != y:
            break
        last = x
    return last
