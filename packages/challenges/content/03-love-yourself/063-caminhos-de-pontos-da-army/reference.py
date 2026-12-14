def winning_paths(root: Optional[TreeNode], target: int) -> list[list[int]]:
    out, path = [], []

    def dfs(node, total):
        if node is None:
            return
        path.append(node.val)
        total += node.val
        if node.left is None and node.right is None:
            if total == target:
                out.append(path[:])
        else:
            dfs(node.left, total)
            dfs(node.right, total)
        path.pop()

    dfs(root, 0)
    return out
