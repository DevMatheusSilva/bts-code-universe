/** Formata um valor JSON como literal Python (True/False/None), para exibir exemplos e resultados. */
export function formatPythonValue(value: unknown): string {
  if (value === null || value === undefined) return 'None';
  if (value === true) return 'True';
  if (value === false) return 'False';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : 'None';
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(formatPythonValue).join(', ')}]`;
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>);
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}: ${formatPythonValue(v)}`).join(', ')}}`;
  }
  return String(value);
}

/** `nums = [1, 2], target = 3` a partir dos argumentos nomeados, na ordem da assinatura. */
export function formatPythonArgs(args: Record<string, unknown>, order?: string[]): string {
  const names = order ?? Object.keys(args);
  return names.map((n) => `${n} = ${formatPythonValue(args[n])}`).join(', ');
}
