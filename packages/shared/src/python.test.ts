import { describe, expect, it } from 'vitest';
import { formatPythonArgs, formatPythonValue } from './python.js';

describe('formatPythonValue', () => {
  it('usa literais Python', () => {
    expect(formatPythonValue([true, false, null, 1.5, 'a"b'])).toBe('[True, False, None, 1.5, "a\\"b"]');
    expect(formatPythonValue({ banana: 2 })).toBe('{"banana": 2}');
    expect(formatPythonValue({})).toBe('{}');
  });
  it('formata argumentos na ordem pedida', () => {
    expect(formatPythonArgs({ b: 1, a: [2] }, ['a', 'b'])).toBe('a = [2], b = 1');
  });
});
