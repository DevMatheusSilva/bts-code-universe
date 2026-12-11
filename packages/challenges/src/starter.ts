import type { Signature } from './schema.js';
import { parseType, toPythonAnnotation, usesNode } from './types.js';

const LIST_NODE_DOC = `# A plataforma já define a classe ListNode para você:
#
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
`;

const TREE_NODE_DOC = `# A plataforma já define a classe TreeNode para você:
#
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
`;

/** Gera o código inicial Python a partir da assinatura (consistente nos 100 desafios). */
export function pythonStarterCode(signature: Signature): string {
  const types = [...signature.params.map((p) => parseType(p.type)), parseType(signature.returnType)];
  const docs = [
    types.some((t) => usesNode(t, 'listnode')) ? LIST_NODE_DOC : '',
    types.some((t) => usesNode(t, 'treenode')) ? TREE_NODE_DOC : '',
  ].filter(Boolean);

  const params = signature.params.map((p) => `${p.name}: ${toPythonAnnotation(parseType(p.type))}`).join(', ');
  const ret = toPythonAnnotation(parseType(signature.returnType));
  const fn = `def ${signature.functionName}(${params}) -> ${ret}:\n    # Escreva sua solução aqui\n    pass\n`;
  return [...docs, fn].join('\n');
}
