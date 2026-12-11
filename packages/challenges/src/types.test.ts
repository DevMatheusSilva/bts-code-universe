import { describe, expect, it } from 'vitest';
import { matchesType, parseType, toPythonAnnotation, TypeParseError } from './types.js';

describe('tipos das assinaturas', () => {
  it('interpreta tipos compostos e gera anotações Python', () => {
    expect(toPythonAnnotation(parseType('List[List[int]]'))).toBe('list[list[int]]');
    expect(toPythonAnnotation(parseType('dict[str, list[str]]'))).toBe('dict[str, list[str]]');
    expect(toPythonAnnotation(parseType('Optional[TreeNode]'))).toBe('Optional[TreeNode]');
  });

  it('rejeita tipos inválidos e chaves não-string', () => {
    for (const bad of ['', 'list[', 'set[int]', 'dict[int, int]', 'list[int]]', 'int int']) {
      expect(() => parseType(bad), bad).toThrow(TypeParseError);
    }
  });

  it('verifica valores JSON contra o tipo', () => {
    expect(matchesType([1, 2], parseType('list[int]'))).toBe(true);
    expect(matchesType([1, 2.5], parseType('list[int]'))).toBe(false);
    expect(matchesType(null, parseType('Optional[int]'))).toBe(true);
    expect(matchesType([1, null, 2], parseType('TreeNode'))).toBe(true);
    expect(matchesType({ a: [1] }, parseType('dict[str, list[int]]'))).toBe(true);
    expect(matchesType([], parseType('dict[str, int]'))).toBe(false);
  });
});
