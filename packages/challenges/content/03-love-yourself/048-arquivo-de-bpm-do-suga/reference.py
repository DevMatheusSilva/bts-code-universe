def beat_search_path(root: Optional[TreeNode], target: int) -> list[int]:
    path, node = [], root
    while node:
        path.append(node.val)
        if target == node.val:
            break
        node = node.left if target < node.val else node.right
    return path
