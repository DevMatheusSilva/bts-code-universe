import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { mapJudge0Submission, type Judge0Submission } from './judge0.mapper';

/**
 * Replays the raw responses recorded from a REAL Judge0 with `pnpm judge0:check --record`.
 * The suite is skipped while nothing has been recorded (for example in environments without Docker).
 */
const dir = join(__dirname, '__recorded__');
const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')) : [];

interface Recording {
  judge0: string;
  responses: { probe: string; expectedKinds: string[]; memoryLimitKb: number; raw: Judge0Submission }[];
}

describe.skipIf(files.length === 0)('mapping of responses recorded from the real Judge0', () => {
  for (const file of files) {
    const rec = JSON.parse(readFileSync(join(dir, file), 'utf8')) as Recording;
    for (const r of rec.responses) {
      it(`${rec.judge0} · ${r.probe}`, () => {
        const outcome = mapJudge0Submission(r.raw, r.memoryLimitKb);
        expect(outcome).not.toBeNull();
        expect(r.expectedKinds).toContain(outcome!.kind);
      });
    }
  }
});
