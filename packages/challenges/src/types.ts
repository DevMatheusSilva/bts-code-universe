/**
 * Sistema de tipos das assinaturas dos desafios.
 *
 * Os tipos são escritos no conteúdo como strings estilo Python (ex.: "list[list[int]]",
 * "Optional[TreeNode]") e convertidos num AST serializável. O mesmo AST é enviado ao
 * harness Python para converter entradas/saídas (ex.: lista JSON → ListNode).
 */

export type TypeNode =
  | { k: 'int' }
  | { k: 'float' }
  | { k: 'str' }
  | { k: 'bool' }
  | { k: 'list'; of: TypeNode }
  | { k: 'dict'; of: TypeNode } // chaves sempre str (JSON)
  | { k: 'opt'; of: TypeNode }
  | { k: 'listnode' }
  | { k: 'treenode' };

const PRIMITIVES = new Set(['int', 'float', 'str', 'bool']);

export class TypeParseError extends Error {}

export function parseType(source: string): TypeNode {
  const tokens = source.replace(/\s+/g, '').match(/[A-Za-z_]+|\[|\]|,/g) ?? [];
  if (tokens.join('') !== source.replace(/\s+/g, '')) throw new TypeParseError(`Tipo inválido: "${source}"`);
  let pos = 0;

  const expect = (tok: string) => {
    if (tokens[pos] !== tok) throw new TypeParseError(`Esperado "${tok}" em "${source}"`);
    pos++;
  };

  const parse = (): TypeNode => {
    const name = tokens[pos++];
    if (!name) throw new TypeParseError(`Tipo incompleto: "${source}"`);
    if (PRIMITIVES.has(name)) return { k: name as 'int' | 'float' | 'str' | 'bool' };
    if (name === 'ListNode') return { k: 'listnode' };
    if (name === 'TreeNode') return { k: 'treenode' };
    if (name === 'list' || name === 'List') {
      expect('[');
      const of = parse();
      expect(']');
      return { k: 'list', of };
    }
    if (name === 'Optional') {
      expect('[');
      const of = parse();
      expect(']');
      return { k: 'opt', of };
    }
    if (name === 'dict' || name === 'Dict') {
      expect('[');
      const key = parse();
      if (key.k !== 'str') throw new TypeParseError(`Chaves de dict devem ser str (JSON): "${source}"`);
      expect(',');
      const of = parse();
      expect(']');
      return { k: 'dict', of };
    }
    throw new TypeParseError(`Tipo desconhecido "${name}" em "${source}"`);
  };

  const node = parse();
  if (pos !== tokens.length) throw new TypeParseError(`Sobrou texto no tipo: "${source}"`);
  return node;
}

/** Anotação Python exibida no código inicial. */
export function toPythonAnnotation(t: TypeNode): string {
  switch (t.k) {
    case 'int':
    case 'float':
    case 'str':
    case 'bool':
      return t.k;
    case 'list':
      return `list[${toPythonAnnotation(t.of)}]`;
    case 'dict':
      return `dict[str, ${toPythonAnnotation(t.of)}]`;
    case 'opt':
      return `Optional[${toPythonAnnotation(t.of)}]`;
    case 'listnode':
      return 'ListNode';
    case 'treenode':
      return 'TreeNode';
  }
}

export function usesNode(t: TypeNode, kind: 'listnode' | 'treenode'): boolean {
  if (t.k === kind) return true;
  if (t.k === 'list' || t.k === 'dict' || t.k === 'opt') return usesNode(t.of, kind);
  return false;
}

/**
 * Verifica se um valor JSON (como aparece nos testes) é compatível com o tipo.
 * ListNode é representado como lista de valores; TreeNode como lista em ordem de nível com null.
 */
export function matchesType(value: unknown, t: TypeNode): boolean {
  switch (t.k) {
    case 'int':
      return typeof value === 'number' && Number.isInteger(value);
    case 'float':
      return typeof value === 'number' && Number.isFinite(value);
    case 'str':
      return typeof value === 'string';
    case 'bool':
      return typeof value === 'boolean';
    case 'list':
      return Array.isArray(value) && value.every((v) => matchesType(v, t.of));
    case 'dict':
      return (
        typeof value === 'object' && value !== null && !Array.isArray(value) &&
        Object.values(value).every((v) => matchesType(v, t.of))
      );
    case 'opt':
      return value === null || matchesType(value, t.of);
    case 'listnode':
      return Array.isArray(value) && value.every((v) => typeof v === 'number' || typeof v === 'string');
    case 'treenode':
      return Array.isArray(value) && value.every((v) => v === null || typeof v === 'number' || typeof v === 'string');
  }
}
