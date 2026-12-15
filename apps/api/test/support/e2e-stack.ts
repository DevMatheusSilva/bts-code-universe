/**
 * Sobe a stack completa para os testes E2E (Playwright), isolada do banco de desenvolvimento:
 *   SQLite descartável → duplo de teste do YouTube → API (build real, que aplica as migrations, faz o seed e roda o
 *   código no Python WASI, como no app desktop) → Vite.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { startFakeYoutube } from './fake-youtube';

const API_PORT = Number(process.env.E2E_API_PORT ?? 3100);
const WEB_PORT = Number(process.env.E2E_WEB_PORT ?? 5180);
const apiRoot = resolve(__dirname, '../..');
const webRoot = resolve(apiRoot, '../web');

async function main() {
  const children: ChildProcess[] = [];
  const dir = mkdtempSync(join(tmpdir(), 'bts-e2e-db-'));
  const databaseUrl = `file:${join(dir, 'e2e.db')}`;

  const env = { ...process.env, DATABASE_URL: databaseUrl, NODE_ENV: 'development' as const };

  const youtube = await startFakeYoutube(0);
  console.log(`[e2e] duplo de teste do YouTube em ${youtube.apiBaseUrl}`);

  children.push(
    spawn('node', ['dist/main.js'], {
      cwd: apiRoot,
      stdio: 'inherit',
      env: {
        ...env,
        API_PORT: String(API_PORT),
        FRONTEND_URL: `http://localhost:${WEB_PORT}`,
        YOUTUBE_API_KEY: '',
        YOUTUBE_API_BASE_URL: youtube.apiBaseUrl,
        YOUTUBE_OEMBED_URL: youtube.oembedUrl,
      },
    }),
  );
  // A API migra, faz o seed e aquece o motor antes de ouvir: o Vite (que o Playwright espera) só sobe depois.
  while (!(await fetch(`http://127.0.0.1:${API_PORT}/api/health`).then((r) => r.ok, () => false))) {
    await new Promise((r) => setTimeout(r, 200));
  }
  children.push(
    spawn('pnpm', ['exec', 'vite', '--port', String(WEB_PORT), '--strictPort'], {
      cwd: webRoot,
      stdio: 'inherit',
      env: { ...process.env, VITE_API_URL: `http://localhost:${API_PORT}/api` },
    }),
  );

  const stop = async () => {
    for (const c of children) c.kill('SIGTERM');
    await youtube.close();
    rmSync(dir, { recursive: true, force: true });
    process.exit(0);
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
