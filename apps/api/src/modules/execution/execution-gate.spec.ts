import { HttpException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import type { AppConfigService } from '../../config/app-config.service';
import { ExecutionGate } from './execution-gate';

const gate = (max: number, maxQueue: number) =>
  new ExecutionGate({ get: (k: string) => (k === 'EXECUTION_MAX_CONCURRENCY' ? max : maxQueue) } as unknown as AppConfigService);

function deferred() {
  let resolve!: () => void;
  const promise = new Promise<void>((r) => (resolve = r));
  return { promise, resolve };
}

describe('ExecutionGate', () => {
  it('limita a concorrência e libera a fila em ordem', async () => {
    const g = gate(2, 5);
    const order: string[] = [];
    const ds = [deferred(), deferred(), deferred()];
    const runs = ['a', 'b', 'c'].map((u, i) =>
      g.run(u, async () => {
        order.push(`start ${u}`);
        await ds[i]!.promise;
        return u;
      }),
    );
    await Promise.resolve();
    await Promise.resolve();
    expect(order).toEqual(['start a', 'start b']);
    expect(g.stats).toMatchObject({ running: 2, waiting: 1 });
    ds[0]!.resolve();
    await runs[0];
    await new Promise((r) => setTimeout(r, 0));
    expect(order).toEqual(['start a', 'start b', 'start c']);
    ds[1]!.resolve();
    ds[2]!.resolve();
    expect(await Promise.all(runs)).toEqual(['a', 'b', 'c']);
    expect(g.stats).toMatchObject({ running: 0, waiting: 0 });
  });

  it('recusa uma segunda execução da mesma aprendiz enquanto a primeira roda', async () => {
    const g = gate(4, 4);
    const d = deferred();
    const first = g.run('u', () => d.promise);
    await expect(g.run('u', async () => 1)).rejects.toMatchObject({ status: 429 });
    d.resolve();
    await first;
    await expect(g.run('u', async () => 2)).resolves.toBe(2);
  });

  it('recusa quando a fila está cheia', async () => {
    const g = gate(1, 1);
    const d = deferred();
    const a = g.run('a', () => d.promise);
    const b = g.run('b', () => d.promise);
    const err = await g.run('c', async () => 0).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(HttpException);
    expect((err as HttpException).getStatus()).toBe(429);
    d.resolve();
    await Promise.all([a, b]);
  });

  it('libera a vaga mesmo quando a tarefa falha', async () => {
    const g = gate(1, 0);
    await expect(g.run('a', async () => { throw new Error('x'); })).rejects.toThrow('x');
    await expect(g.run('a', async () => 'ok')).resolves.toBe('ok');
  });
});
