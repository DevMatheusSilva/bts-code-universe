# Validação independente: percurso em ordem iterativo deve ser estritamente crescente.
def is_valid_catalog(root):
    vals, stack, node = [], [], root
    while stack or node:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        vals.append(node.val)
        node = node.right
    return all(a < b for a, b in zip(vals, vals[1:]))
