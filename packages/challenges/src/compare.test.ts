import { describe, expect, it } from 'vitest';
import { compareOutputs } from './compare.js';

describe('comparadores', () => {
  it('exact: estrutural, sensível à ordem e ao tipo', () => {
    expect(compareOutputs([1, [2, 3]], [1, [2, 3]], 'exact')).toBe(true);
    expect(compareOutputs([1, 2], [2, 1], 'exact')).toBe(false);
    expect(compareOutputs(1, true, 'exact')).toBe(false);
    expect(compareOutputs('1', 1, 'exact')).toBe(false);
    expect(compareOutputs({ a: 1, b: 2 }, { b: 2, a: 1 }, 'exact')).toBe(true);
    expect(compareOutputs({ a: 1 }, { a: 1, b: 0 }, 'exact')).toBe(false);
    expect(compareOutputs(0.1 + 0.2, 0.3, 'exact')).toBe(false);
    expect(compareOutputs(null, [], 'exact')).toBe(false);
  });

  it('float: tolerância relativa/absoluta de 1e-6', () => {
    expect(compareOutputs(0.1 + 0.2, 0.3, 'float')).toBe(true);
    expect(compareOutputs([1.0000001, 2], [1, 2], 'float')).toBe(true);
    expect(compareOutputs(1.001, 1, 'float')).toBe(false);
    expect(compareOutputs(1e9 + 1, 1e9, 'float')).toBe(true);
  });

  it('unordered: multiconjunto no nível de topo', () => {
    expect(compareOutputs([3, 1, 2], [1, 2, 3], 'unordered')).toBe(true);
    expect(compareOutputs([1, 1, 2], [1, 2, 2], 'unordered')).toBe(false);
    expect(compareOutputs([[1, 2], [3]], [[3], [1, 2]], 'unordered')).toBe(true);
    expect(compareOutputs([[2, 1]], [[1, 2]], 'unordered')).toBe(false);
    expect(compareOutputs('abc', 'abc', 'unordered')).toBe(false);
  });

  it('unordered_deep: listas internas também sem ordem', () => {
    expect(compareOutputs([[2, 1], [3]], [[3], [1, 2]], 'unordered_deep')).toBe(true);
    expect(compareOutputs([[1, 1]], [[1]], 'unordered_deep')).toBe(false);
  });
});
