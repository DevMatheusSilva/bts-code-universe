/**
 * Validação automatizada do banco de desafios (PRD §9.2 e §17 — "Challenge content").
 * Executa as soluções pelo MESMO harness e runtime usados em produção (Python WASI).
 */
import { LEVELS } from '@bts/shared';
import { loadChallenge, listChallengeDirs, type LoadedChallenge } from '../../src/content/index.js';
import { evaluate, type EvaluationResult } from '../../src/evaluate.js';
import { buildPythonProgram } from '../../src/harness.js';
import { pythonStarterCode } from '../../src/starter.js';
import { TOPICS, type TopicId } from '../../src/topics.js';
import { matchesType, parseType } from '../../src/types.js';
import { runWasiPython } from '../../src/wasi.js';

export interface ChallengeReport {
  dir: string;
  number?: number;
  slug?: string;
  errors: string[];
  warnings: string[];
  maxReferenceMs?: number;
}

export interface ValidationReport {
  challenges: ChallengeReport[];
  globalErrors: string[];
  ok: boolean;
}

const MEMBERS = /\b(RM|Namjoon|Jin|Seokjin|Suga|Yoongi|J-Hope|Hoseok|Jimin|V|Taehyung|Jungkook|JK|BTS)\b/;
const LEVEL_ORDER = Object.fromEntries(LEVELS.map((l) => [l.slug, l.order])) as Record<string, number>;

/** Faixa de números de cada nível: debut 1–20, hyyh 21–45, ... */
export function levelRange(slug: string): [number, number] {
  let start = 1;
  for (const l of LEVELS) {
    if (l.slug === slug) return [start, start + l.totalChallenges - 1];
    start += l.totalChallenges;
  }
  throw new Error(`nível desconhecido ${slug}`);
}

export async function runSolution(ch: LoadedChallenge, source: string, cases: Array<{ args: Record<string, unknown>; output: unknown }>): Promise<EvaluationResult> {
  const program = buildPythonProgram(source, ch.spec.signature, cases.map((c) => c.args), ch.spec.timeLimitSeconds);
  const outcome = await runWasiPython(program, { testTimeMs: 60_000, wallTimeMs: 60_000, memoryMb: 256 });
  return evaluate(outcome, program.marker, cases.map((c) => c.output), ch.spec.signature.comparator);
}

function describeFailure(r: EvaluationResult): string {
  if (r.setupError) return `${r.status}: ${r.setupError.message}`;
  const f = r.tests.find((t) => t.verdict !== 'passed');
  if (!f) return r.status;
  const detail = f.message ?? `obtido ${JSON.stringify(f.actual)} ≠ esperado ${JSON.stringify(f.expected)}`;
  return `${r.status} no caso #${f.index + 1}: ${detail.slice(0, 400)}`;
}

function shingles(text: string): Set<string> {
  const words = text.toLowerCase().normalize('NFD').replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length > 2);
  const out = new Set<string>();
  for (let i = 0; i + 2 < words.length; i++) out.add(words.slice(i, i + 3).join(' '));
  return out;
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter);
}

/** Verificações que não executam código. */
export function staticChecks(ch: LoadedChallenge, report: ChallengeReport): void {
  const { spec } = ch;
  const err = (m: string) => report.errors.push(m);

  const [lo, hi] = levelRange(spec.level);
  if (spec.number < lo || spec.number > hi) err(`número ${spec.number} fora da faixa do nível ${spec.level} (${lo}–${hi})`);
  const dirName = ch.dir.split(/[\\/]/).pop()!;
  const expectedDir = `${String(spec.number).padStart(3, '0')}-${spec.slug}`;
  if (dirName !== expectedDir) err(`pasta deveria se chamar ${expectedDir}`);

  const levelOrder = LEVEL_ORDER[spec.level]!;
  for (const t of [spec.primaryTopic, ...spec.secondaryTopics] as TopicId[]) {
    const intro = LEVEL_ORDER[TOPICS[t].introducedIn]!;
    if (intro > levelOrder) err(`tópico "${t}" só é introduzido no nível ${TOPICS[t].introducedIn}`);
  }
  if (spec.secondaryTopics.includes(spec.primaryTopic as never)) err('tópico principal repetido nos secundários');

  if (!MEMBERS.test(spec.story)) err('a narrativa não menciona nenhum integrante do BTS');
  if (ch.hiddenTests.length < 5) err(`apenas ${ch.hiddenTests.length} testes ocultos (mínimo 5)`);
  // Tudo é enviado ao sandbox a cada submissão: mantenha o payload enxuto.
  const payloadKb = Buffer.byteLength(JSON.stringify(ch.hiddenTests.map((t) => t.args))) / 1024;
  if (payloadKb > 512) err(`entradas dos testes ocultos somam ${payloadKb.toFixed(0)} KB (máximo 512 KB)`);
  else if (payloadKb > 256) report.warnings.push(`entradas dos testes ocultos somam ${payloadKb.toFixed(0)} KB`);

  const paramTypes = spec.signature.params.map((p) => ({ name: p.name, type: parseType(p.type) }));
  const retType = parseType(spec.signature.returnType);
  const checkCase = (label: string, args: Record<string, unknown>, output: unknown) => {
    const names = Object.keys(args).sort().join(',');
    const expected = paramTypes.map((p) => p.name).sort().join(',');
    if (names !== expected) err(`${label}: argumentos {${names}} ≠ parâmetros {${expected}}`);
    for (const p of paramTypes) {
      if (p.name in args && !matchesType(args[p.name], p.type)) err(`${label}: argumento "${p.name}" não é ${spec.signature.params.find((x) => x.name === p.name)!.type}`);
    }
    if (!matchesType(output, retType)) err(`${label}: saída não é ${spec.signature.returnType}`);
  };
  spec.examples.forEach((e, i) => checkCase(`exemplo ${i + 1}`, e.args, e.output));
  ch.hiddenTests.forEach((t, i) => checkCase(`teste oculto ${i + 1}`, t.args, t.output));

  const seen = new Set<string>();
  ch.hiddenTests.forEach((t, i) => {
    const key = JSON.stringify(t.args);
    if (seen.has(key)) report.warnings.push(`teste oculto ${i + 1} duplicado`);
    seen.add(key);
  });
}

/** Verificações que executam as soluções pelo harness. */
export async function dynamicChecks(ch: LoadedChallenge, report: ChallengeReport): Promise<void> {
  const err = (m: string) => report.errors.push(m);
  const examples = ch.spec.examples.map((e) => ({ args: e.args, output: e.output }));
  const all = [...examples, ...ch.hiddenTests.map((t) => ({ args: t.args, output: t.output }))];

  const ref = await runSolution(ch, ch.reference, all);
  if (ref.status !== 'accepted') err(`solução de referência falhou — ${describeFailure(ref)}`);
  const maxMs = Math.max(0, ...ref.tests.map((t) => t.timeMs ?? 0));
  report.maxReferenceMs = Math.round(maxMs);
  // Margem: a máquina da aprendiz pode ser mais lenta que a que validou.
  if (maxMs > (ch.spec.timeLimitSeconds * 1000) / 4) {
    err(`referência levou ${Math.round(maxMs)} ms num teste; limite ${ch.spec.timeLimitSeconds}s exige ≤ 1/4 disso`);
  }

  if (ch.brute) {
    const small = [...examples, ...ch.hiddenTests.filter((t) => !t.large).map((t) => ({ args: t.args, output: t.output }))];
    const brute = await runSolution(ch, ch.brute, small);
    if (brute.status !== 'accepted') err(`solução força-bruta discorda — ${describeFailure(brute)}`);
  } else {
    report.warnings.push('sem brute.py para validação cruzada');
  }

  const starter = await runSolution(ch, pythonStarterCode(ch.spec.signature), all);
  if (starter.setupError) err(`código inicial não compila — ${starter.setupError.message}`);
  else if (starter.status === 'accepted') err('o código inicial passa em todos os testes: os testes não testam nada');
}

export async function validateAll(options: { requireComplete?: boolean; root?: string; only?: string } = {}): Promise<ValidationReport> {
  const globalErrors: string[] = [];
  const reports: ChallengeReport[] = [];
  const loaded: LoadedChallenge[] = [];

  for (const dir of listChallengeDirs(options.root)) {
    if (options.only && !dir.includes(options.only)) continue;
    const report: ChallengeReport = { dir, errors: [], warnings: [] };
    reports.push(report);
    let ch: LoadedChallenge;
    try {
      ch = await loadChallenge(dir);
    } catch (e) {
      report.errors.push((e as Error).message);
      continue;
    }
    report.number = ch.spec.number;
    report.slug = ch.spec.slug;
    loaded.push(ch);
    staticChecks(ch, report);
    await dynamicChecks(ch, report);
  }

  // Unicidade global.
  const dup = (key: (c: LoadedChallenge) => string | number, label: string) => {
    const map = new Map<string | number, string[]>();
    for (const c of loaded) map.set(key(c), [...(map.get(key(c)) ?? []), c.spec.slug]);
    for (const [k, slugs] of map) if (slugs.length > 1) globalErrors.push(`${label} repetido (${k}): ${slugs.join(', ')}`);
  };
  dup((c) => c.spec.number, 'número');
  dup((c) => c.spec.slug, 'slug');
  dup((c) => c.spec.title.toLowerCase(), 'título');
  dup((c) => c.spec.mechanic, 'mecânica');

  // Enunciados quase idênticos (mesmo exercício com outra roupagem).
  const sh = loaded.map((c) => ({ slug: c.spec.slug, s: shingles(`${c.spec.statement} ${c.spec.inputDescription} ${c.spec.outputDescription}`) }));
  for (let i = 0; i < sh.length; i++) {
    for (let j = i + 1; j < sh.length; j++) {
      const sim = jaccard(sh[i]!.s, sh[j]!.s);
      if (sim > 0.45) globalErrors.push(`enunciados muito parecidos (${(sim * 100).toFixed(0)}%): ${sh[i]!.slug} × ${sh[j]!.slug}`);
    }
  }

  // Distribuição por nível.
  for (const level of LEVELS) {
    const count = loaded.filter((c) => c.spec.level === level.slug).length;
    if (count > level.totalChallenges) globalErrors.push(`nível ${level.slug} tem ${count} desafios (máximo ${level.totalChallenges})`);
    if (options.requireComplete && count !== level.totalChallenges) {
      globalErrors.push(`nível ${level.slug} tem ${count}/${level.totalChallenges} desafios`);
    }
  }
  if (options.requireComplete && loaded.length !== 100) globalErrors.push(`banco tem ${loaded.length}/100 desafios`);

  return { challenges: reports, globalErrors, ok: globalErrors.length === 0 && reports.every((r) => r.errors.length === 0) };
}
