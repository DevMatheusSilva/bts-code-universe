# Validação independente: versão recursiva.
def beat_search_path(root, target):
    if root is None:
        return []
    if root.val == target:
        return [root.val]
    nxt = root.left if target < root.val else root.right
    return [root.val] + beat_search_path(nxt, target)
