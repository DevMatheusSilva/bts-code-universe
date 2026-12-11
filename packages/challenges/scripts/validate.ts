/**
 * pnpm challenges:validate [--complete] [--only <trecho-da-pasta>]
 * Valida o banco de desafios. Sai com código 1 se houver qualquer erro.
 */
import { validateAll } from './lib/validate-lib.js';

const args = process.argv.slice(2);
const requireComplete = args.includes('--complete');
const onlyIdx = args.indexOf('--only');
const only = onlyIdx >= 0 ? args[onlyIdx + 1] : undefined;

const started = Date.now();
const report = await validateAll({ requireComplete, only });

for (const c of report.challenges) {
  const name = c.number ? `#${String(c.number).padStart(3, '0')} ${c.slug}` : c.dir;
  const mark = c.errors.length ? '✗' : '✓';
  const timing = c.maxReferenceMs !== undefined ? ` (ref. máx. ${c.maxReferenceMs} ms)` : '';
  console.log(`${mark} ${name}${timing}`);
  for (const e of c.errors) console.log(`    erro: ${e}`);
  for (const w of c.warnings) console.log(`    aviso: ${w}`);
}
for (const e of report.globalErrors) console.log(`✗ ${e}`);

const valid = report.challenges.filter((c) => !c.errors.length).length;
console.log(`\n${valid}/${report.challenges.length} desafios válidos${requireComplete ? ' (modo completo: exige 100)' : ''} em ${((Date.now() - started) / 1000).toFixed(1)}s`);
process.exit(report.ok ? 0 : 1);
