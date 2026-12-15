/**
 * pnpm --filter @bts/api build:sidecar
 *
 * Monta a API autocontida para o app desktop (sidecar do Tauri) em apps/api/sidecar/, e confere que ela sobe:
 *   main.cjs                      API inteira num arquivo (roda com `node main.cjs`)
 *   prisma/migrations/            aplicadas pela própria API ao iniciar
 *   dist/content.bundle.json      conteúdo dos desafios, usado pelo seed
 *   python/, python-wasi/         harness e CPython WASI
 *   node_modules/better-sqlite3/  único módulo nativo: binário win32-x64 e o desta máquina (para a conferência)
 *   seed.db                       banco já migrado e com o conteúdo: a primeira abertura do app parte dele
 *
 * Pré-requisito: `pnpm build:packages` (conteúdo e Python WASI). O `nest build` roda antes deste script.
 */
import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:net';
import { DatabaseSync } from 'node:sqlite';
import { tmpdir } from 'node:os';
import { dirname, join, relative, sep } from 'node:path';
import { chmodTree } from '@bts/challenges';
import { build, type Plugin } from 'esbuild';

const API = join(__dirname, '..');
const CHALLENGES = join(API, '../../packages/challenges');
const OUT = join(API, 'sidecar');
const SQLITE = dirname(require.resolve('better-sqlite3/package.json', { paths: [require.resolve('@prisma/adapter-better-sqlite3')] }));

/**
 * Cada arquivo nosso continua achando os vizinhos (python/, prisma/migrations, o conteúdo) como no pacote de
 * origem: `import.meta.url` e `__dirname` passam a apontar para sidecar/<caminho do arquivo dentro do pacote>.
 */
const keepLocation: Plugin = {
  name: 'keep-location',
  setup(b) {
    b.onLoad({ filter: /\.js$/ }, (args) => {
      const root = [API, CHALLENGES].find((r) => args.path.startsWith(join(r, 'dist') + sep));
      if (!root) return undefined;
      const file = `require('node:path').join(__dirname, ${JSON.stringify(relative(root, args.path).split(sep).join('/'))})`;
      const contents = readFileSync(args.path, 'utf8')
        .replaceAll('__dirname', `require('node:path').dirname(${file})`)
        .replaceAll('import.meta.url', `require('node:url').pathToFileURL(${file}).href`);
      return { contents, loader: 'js' };
    });
  },
};

async function main() {
  for (const required of [join(API, 'dist/main.js'), join(CHALLENGES, 'dist/content.bundle.json'), join(CHALLENGES, 'python-wasi/python.wasm')]) {
    if (!existsSync(required)) throw new Error(`Falta ${relative(API, required)}: rode \`pnpm build:packages\` e \`nest build\`.`);
  }
  if (existsSync(join(OUT, 'python-wasi/lib'))) chmodTree(join(OUT, 'python-wasi/lib'), true);
  rmSync(OUT, { recursive: true, force: true });

  await build({
    entryPoints: [join(API, 'dist/main.js')],
    outfile: join(OUT, 'main.cjs'),
    bundle: true,
    platform: 'node',
    format: 'cjs',
    target: 'node24',
    keepNames: true, // o Nest usa o nome das classes (injeção, logs)
    // Pacotes ESM de terceiros (ex.: @nestjs/swagger) usam import.meta.url, vazio num bundle CJS: vira o do bundle.
    define: { 'import.meta.url': '__bundleUrl' },
    banner: { js: "const __bundleUrl = require('node:url').pathToFileURL(__filename).href;" },
    external: [
      'better-sqlite3',
      // Opcionais que o Nest só carrega se instalados (não usamos).
      '@nestjs/microservices',
      '@nestjs/microservices/*',
      '@nestjs/websockets',
      '@nestjs/websockets/*',
      '@fastify/static',
      'class-transformer/storage*',
    ],
    plugins: [keepLocation],
    logLevel: 'warning',
  });

  cpSync(join(API, 'prisma/migrations'), join(OUT, 'prisma/migrations'), { recursive: true });
  cpSync(join(CHALLENGES, 'dist/content.bundle.json'), join(OUT, 'dist/content.bundle.json'));
  for (const f of ['runner.py', 'wasi-worker.mjs']) cpSync(join(CHALLENGES, 'python', f), join(OUT, 'python', f));
  cpSync(join(CHALLENGES, 'python-wasi'), join(OUT, 'python-wasi'), { recursive: true });
  // O cpSync preserva o só-leitura da stdlib; o sidecar sai gravável para o Tauri e o instalador copiarem por cima.
  // O app protege a cópia que faz na pasta de dados (PYTHON_WASI_RUNTIME_DIR).
  chmodTree(join(OUT, 'python-wasi/lib'), true);

  const sqliteOut = join(OUT, 'node_modules/better-sqlite3');
  cpSync(join(SQLITE, 'package.json'), join(sqliteOut, 'package.json'));
  cpSync(join(SQLITE, 'LICENSE'), join(sqliteOut, 'LICENSE'));
  cpSync(join(SQLITE, 'lib'), join(sqliteOut, 'lib'), { recursive: true });
  mkdirSync(join(sqliteOut, 'prebuilds'));
  for (const target of new Set(['win32-x64', `${process.platform}-${process.arch}`])) {
    cpSync(join(SQLITE, 'prebuilds', `${target}.node`), join(sqliteOut, 'prebuilds', `${target}.node`));
  }

  await smokeTest();
  console.log(`Sidecar pronto em ${relative(process.cwd(), OUT) || '.'}`);
}

/** Sobe o sidecar num banco novo, como o app desktop faz, e confere banco, conteúdo, Python e encerramento. */
async function smokeTest() {
  const data = mkdtempSync(join(tmpdir(), 'bts-sidecar-'));
  const port = await freePort();
  const api = spawn(process.execPath, ['main.cjs'], {
    cwd: OUT,
    env: {
      PATH: process.env.PATH,
      SYSTEMROOT: process.env.SYSTEMROOT,
      NODE_ENV: 'production',
      DATABASE_URL: `file:${join(data, 'bts.db')}`,
      API_PORT: String(port),
      FRONTEND_URL: 'http://tauri.localhost',
      EXIT_ON_STDIN_END: 'true',
      API_TOKEN: 'conferencia',
      PYTHON_WASI_RUNTIME_DIR: join(data, 'python-wasi'),
    },
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  let log = '';
  api.stdout.on('data', (d) => (log += d));
  api.stderr.on('data', (d) => (log += d));
  const exited = new Promise<number | null>((done) => api.on('exit', done));

  try {
    const base = `http://127.0.0.1:${port}/api`;
    const headers = { 'x-bts-token': 'conferencia' };
    const health = await waitFor(async () => {
      const res = await fetch(`${base}/health`, { headers }).catch(() => null);
      return res?.ok ? ((await res.json()) as { checks: { name: string; status: string; detail?: string }[] }) : null;
    }, 60_000);
    const down = health.checks.filter((c) => c.name !== 'youtube' && c.status !== 'up');
    if (down.length) throw new Error(`Serviços fora do ar: ${JSON.stringify(down)}`);
    const progress = (await (await fetch(`${base}/progress`, { headers })).json()) as { totalChallenges: number };
    if ((await fetch(`${base}/progress`)).status !== 403) throw new Error('A API aceitou uma requisição sem o token');
    if (progress.totalChallenges !== 100) throw new Error(`Seed incompleto: ${progress.totalChallenges} desafios`);

    api.stdin.end(); // o app desktop fechou
    const code = await Promise.race([exited, new Promise((done) => setTimeout(() => done('timeout'), 10_000))]);
    if (code !== 0) throw new Error(`A API não saiu ao fechar o stdin (${code})`);
    if (!existsSync(join(data, 'python-wasi/python.wasm'))) throw new Error('O runtime não foi copiado para a pasta de dados');
    if (!(statSync(join(OUT, 'python-wasi/lib/python3.14/os.py')).mode & 0o200)) throw new Error('A API mexeu na pasta de instalação');

    // O banco que a conferência criou vira o inicial do app: o seed completo leva segundos na primeira abertura.
    const db = new DatabaseSync(join(data, 'bts.db'));
    db.prepare('VACUUM INTO ?').run(join(OUT, 'seed.db'));
    db.close();
    const python = health.checks.find((c) => c.detail?.includes('WebAssembly'))?.detail;
    console.log(`Conferência: banco novo migrado, 100 desafios, ${python}, saiu ao fechar o stdin.`);
  } catch (err) {
    api.kill();
    console.error(log);
    throw err;
  } finally {
    if (existsSync(join(data, 'python-wasi/lib'))) chmodTree(join(data, 'python-wasi/lib'), true);
    rmSync(data, { recursive: true, force: true });
  }
}

function freePort(): Promise<number> {
  return new Promise((done, fail) => {
    const srv = createServer().listen(0, '127.0.0.1', () => {
      const { port } = srv.address() as { port: number };
      srv.close(() => done(port));
    });
    srv.on('error', fail);
  });
}

async function waitFor<T>(probe: () => Promise<T | null>, timeoutMs: number): Promise<T> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const value = await probe();
    if (value) return value;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`A API não respondeu em ${timeoutMs / 1000} s`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
