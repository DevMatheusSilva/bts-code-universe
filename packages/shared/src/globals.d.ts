/**
 * O pacote é neutro (Node e navegador), então não carrega lib DOM nem @types/node.
 * Declara só o subconjunto do URL (WHATWG) que usamos — disponível nos dois ambientes.
 */
declare class URL {
  constructor(input: string);
  readonly hostname: string;
  readonly pathname: string;
  readonly searchParams: { get(name: string): string | null };
}
