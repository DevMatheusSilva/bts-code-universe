# Força-bruta: recalcula a altura em cada nó (O(n²)).
def _h(node):
    if node is None:
        return 0
    return 1 + max(_h(node.left), _h(node.right))


def is_balanced_formation(root):
    if root is None:
        return True
    return abs(_h(root.left) - _h(root.right)) <= 1 and is_balanced_formation(root.left) and is_balanced_formation(root.right)
