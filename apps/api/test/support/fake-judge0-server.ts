/**
 * ⚠️ Sobe o duplo de teste do Judge0 como processo, para os testes E2E (Playwright) em máquinas
 * sem Docker. SOMENTE TESTES. Recusa iniciar com NODE_ENV=production.
 *   tsx test/support/fake-judge0-server.ts [porta]
 */
import { startFakeJudge0 } from './fake-judge0';

if (process.env.NODE_ENV === 'production') {
  console.error('O duplo de teste do Judge0 não pode rodar em produção.');
  process.exit(1);
}
const port = Number(process.argv[2] ?? 2399);
void startFakeJudge0(port).then((fake) => console.log(`[TESTE] Duplo do Judge0 (sem sandbox) em ${fake.url}`));
