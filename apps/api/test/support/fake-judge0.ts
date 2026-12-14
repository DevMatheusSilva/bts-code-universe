/**
 * ⚠️ DUPLO DE TESTE DO JUDGE0 — SOMENTE PARA TESTES AUTOMATIZADOS (integração e E2E).
 *
 * Implementa o subconjunto da API REST do Judge0 CE 1.13 usado pelo Judge0Provider
 * (POST /submissions?wait=false, GET /submissions/:token, base64) e executa o programa com
 * o Python 3.8 local, SEM sandbox. Serve para testar a API ponta a ponta onde não há Docker.
 * Nunca use em desenvolvimento ou produção: lá o código da aprendiz só roda no Judge0 real.
 */
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PYTHON_BIN = process.env.PYTHON_BIN ?? 'python3.8';

export type FakeJudge0Mode = 'normal' | 'internal_error' | 'http_503' | 'stuck_in_queue' | 'slow';

interface Job {
  status: { id: number; description: string };
  stdout?: string;
  stderr?: string;
  message?: string;
  time?: string;
  memory?: number;
  exit_code?: number;
  polls: number;
}

export interface FakeJudge0 {
  url: string;
  mode: FakeJudge0Mode;
  /** Corpos recebidos em POST /submissions (decodificados), para inspeção nos testes. */
  received: { source: string; stdin: string; body: Record<string, unknown> }[];
  close(): Promise<void>;
}

const b64 = (s: string) => Buffer.from(s, 'utf8').toString('base64');
const unb64 = (s: unknown) => (typeof s === 'string' ? Buffer.from(s, 'base64').toString('utf8') : '');

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c: Buffer) => (data += c.toString('utf8')));
    req.on('end', () => resolve(data));
  });
}

function runPython(source: string, stdin: string, wallSeconds: number): Promise<Omit<Job, 'polls'>> {
  const dir = mkdtempSync(join(tmpdir(), 'fake-judge0-'));
  const file = join(dir, 'main.py');
  writeFileSync(file, source);
  return new Promise((resolve) => {
    const started = Date.now();
    const child = spawn(PYTHON_BIN, ['-I', '-X', 'utf8', file], { cwd: dir });
    let stdout = '';
    let stderr = '';
    let killed = false;
    const timer = setTimeout(() => {
      killed = true;
      child.kill('SIGKILL');
    }, wallSeconds * 1000);
    child.stdout.on('data', (d: Buffer) => (stdout += d.toString('utf8')));
    child.stderr.on('data', (d: Buffer) => (stderr += d.toString('utf8')));
    child.on('close', (code) => {
      clearTimeout(timer);
      rmSync(dir, { recursive: true, force: true });
      const time = ((Date.now() - started) / 1000).toFixed(3);
      const io = { stdout: b64(stdout), stderr: stderr ? b64(stderr) : undefined, time, memory: 9000 };
      if (killed) resolve({ status: { id: 5, description: 'Time Limit Exceeded' }, ...io });
      else if (code === 0) resolve({ status: { id: 3, description: 'Accepted' }, ...io, exit_code: 0 });
      else resolve({ status: { id: 11, description: 'Runtime Error (NZEC)' }, ...io, exit_code: code ?? 1 });
    });
    child.stdin.end(stdin);
  });
}

export async function startFakeJudge0(port = 0, mode: FakeJudge0Mode = 'normal'): Promise<FakeJudge0> {
  const jobs = new Map<string, Job>();
  const fake: FakeJudge0 = { url: '', mode, received: [], close: async () => {} };

  const server: Server = createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const send = (status: number, body: unknown) => {
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(body));
    };
    if (fake.mode === 'http_503') return send(503, { error: 'queue is full' });

    if (req.method === 'POST' && url.pathname.replace(/\/$/, '') === '/submissions') {
      const body = JSON.parse(await readBody(req)) as Record<string, unknown>;
      const source = unb64(body.source_code);
      const stdin = unb64(body.stdin);
      fake.received.push({ source, stdin, body });
      const token = randomUUID();
      const job: Job = { status: { id: 1, description: 'In Queue' }, polls: 0 };
      jobs.set(token, job);
      if (fake.mode === 'internal_error') {
        Object.assign(job, { status: { id: 13, description: 'Internal Error' }, message: b64('Failed to create control group') });
      } else if (fake.mode === 'normal' || fake.mode === 'slow') {
        const delay = fake.mode === 'slow' ? 800 : 0;
        void new Promise((r) => setTimeout(r, delay))
          .then(() => runPython(source, stdin, Number(body.wall_time_limit ?? 10)))
          .then((r) => Object.assign(job, r));
      }
      return send(201, { token });
    }

    if (req.method === 'GET' && url.pathname === '/about') return send(200, { version: '1.13.1-duplo-de-teste' });
    const lang = /^\/languages\/(\d+)$/.exec(url.pathname);
    if (req.method === 'GET' && lang) {
      return lang[1] === '71'
        ? send(200, { id: 71, name: 'Python (3.8.1)', is_archived: false })
        : send(404, { error: 'Language not found' });
    }

    const match = /^\/submissions\/([\w-]+)$/.exec(url.pathname);
    if (req.method === 'GET' && match) {
      const job = jobs.get(match[1]!);
      if (!job) return send(404, { error: 'Not found' });
      job.polls++;
      const { polls: _polls, ...rest } = job;
      // Primeira consulta sempre "Processing", para exercitar o polling.
      return send(200, job.polls === 1 && rest.status.id !== 13 ? { ...rest, status: { id: 2, description: 'Processing' } } : rest);
    }
    send(404, { error: 'Not found' });
  });

  await new Promise<void>((resolve) => server.listen(port, '127.0.0.1', resolve));
  const address = server.address() as { port: number };
  fake.url = `http://127.0.0.1:${address.port}`;
  fake.close = () => new Promise((resolve) => server.close(() => resolve()));
  return fake;
}
