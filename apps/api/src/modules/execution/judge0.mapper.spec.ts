import { describe, expect, it } from 'vitest';
import { judge0FailureDetail, mapJudge0Submission } from './judge0.mapper';

const b64 = (s: string) => Buffer.from(s).toString('base64');

/** Respostas no formato real do Judge0 CE 1.13.1 (GET /submissions/:token?base64_encoded=true). */
const recorded = {
  accepted: { status: { id: 3, description: 'Accepted' }, stdout: b64('6\n'), stderr: null, time: '0.012', memory: 3420, exit_code: 0 },
  queued: { status: { id: 1, description: 'In Queue' }, stdout: null, time: null, memory: null },
  processing: { status: { id: 2, description: 'Processing' }, stdout: null, time: null, memory: null },
  tle: { status: { id: 5, description: 'Time Limit Exceeded' }, stdout: b64('partial'), stderr: null, time: '8.001', memory: 9000 },
  nzec: { status: { id: 11, description: 'Runtime Error (NZEC)' }, stdout: null, stderr: b64('Traceback...'), time: '0.02', memory: 3000, exit_code: 1 },
  sigkillMem: { status: { id: 7, description: 'Runtime Error (SIGSEGV)' }, stdout: null, stderr: null, time: '0.5', memory: 255000 },
  internal: {
    status: { id: 13, description: 'Internal Error' }, stdout: null, time: null, memory: null,
    message: b64('Failed to create control group /sys/fs/cgroup/memory/box-1/'),
  },
};

describe('mapJudge0Submission', () => {
  it('retorna null enquanto está na fila ou processando', () => {
    expect(mapJudge0Submission(recorded.queued, 256000)).toBeNull();
    expect(mapJudge0Submission(recorded.processing, 256000)).toBeNull();
  });

  it('decodifica stdout e métricas de uma execução normal', () => {
    expect(mapJudge0Submission(recorded.accepted, 256000)).toEqual({ kind: 'finished', stdout: '6\n', stderr: '', timeMs: 12, memoryKb: 3420 });
  });

  it('mapeia tempo limite', () => {
    expect(mapJudge0Submission(recorded.tle, 256000)).toMatchObject({ kind: 'time_limit', stdout: 'partial' });
  });

  it('mapeia erro de execução e estouro de memória', () => {
    expect(mapJudge0Submission(recorded.nzec, 256000)).toMatchObject({ kind: 'crashed', stderr: 'Traceback...', message: 'Runtime Error (NZEC)' });
    expect(mapJudge0Submission(recorded.sigkillMem, 256000)).toMatchObject({ kind: 'memory_limit' });
  });

  it('trata Internal Error (ex.: cgroup v2) como falha do provedor', () => {
    const out = mapJudge0Submission(recorded.internal, 256000);
    expect(out).toMatchObject({ kind: 'provider_error' });
    expect(out && 'message' in out && out.message).not.toContain('control group');
    expect(judge0FailureDetail(recorded.internal)).toContain('control group');
  });

  it('trata resposta sem status como falha do provedor', () => {
    expect(mapJudge0Submission({}, 256000)).toMatchObject({ kind: 'provider_error' });
  });
});
