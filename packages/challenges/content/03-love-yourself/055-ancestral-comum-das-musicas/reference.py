def shared_folder(root: TreeNode, a: int, b: int) -> int:
    lo, hi = min(a, b), max(a, b)
    node = root
    while True:
        if hi < node.val:
            node = node.left
        elif lo > node.val:
            node = node.right
        else:
            return node.val
