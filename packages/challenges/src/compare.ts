import type { Comparator } from './schema.js';

const EPS = 1e-6;

/** Comparação estrutural determinística entre valor obtido e esperado. */
export function compareOutputs(actual: unknown, expected: unknown, comparator: Comparator): boolean {
  switch (comparator) {
    case 'exact':
      return deepEqual(actual, expected, false);
    case 'float':
      return deepEqual(actual, expected, true);
    case 'unordered':
      return Array.isArray(actual) && Array.isArray(expected) && sameMultiset(actual, expected, (x) => canonical(x));
    case 'unordered_deep':
      return (
        Array.isArray(actual) && Array.isArray(expected) &&
        sameMultiset(actual, expected, (x) => canonical(Array.isArray(x) ? sortedCanonical(x) : x))
      );
  }
}

function deepEqual(a: unknown, b: unknown, tolerant: boolean): boolean {
  if (typeof a === 'number' && typeof b === 'number') {
    if (!tolerant) return a === b;
    return Math.abs(a - b) <= EPS * Math.max(1, Math.abs(b));
  }
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    return a.every((v, i) => deepEqual(v, b[i], tolerant));
  }
  if (isObject(a) || isObject(b)) {
    if (!isObject(a) || !isObject(b)) return false;
    const ka = Object.keys(a).sort();
    const kb = Object.keys(b).sort();
    return ka.length === kb.length && ka.every((k, i) => k === kb[i] && deepEqual(a[k], b[k], tolerant));
  }
  return a === b;
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Serialização canônica (chaves ordenadas) para comparar como multiconjunto. */
export function canonical(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(canonical).join(',')}]`;
  if (isObject(v)) {
    return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(',')}}`;
  }
  return JSON.stringify(v) ?? 'undefined';
}

function sortedCanonical(list: unknown[]): unknown[] {
  return [...list].sort((x, y) => (canonical(x) < canonical(y) ? -1 : canonical(x) > canonical(y) ? 1 : 0));
}

function sameMultiset(a: unknown[], b: unknown[], key: (x: unknown) => string): boolean {
  if (a.length !== b.length) return false;
  const counts = new Map<string, number>();
  for (const x of a) counts.set(key(x), (counts.get(key(x)) ?? 0) + 1);
  for (const y of b) {
    const k = key(y);
    const c = counts.get(k);
    if (!c) return false;
    counts.set(k, c - 1);
  }
  return true;
}
