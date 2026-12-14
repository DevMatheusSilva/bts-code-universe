import { describe, expect, it } from 'vitest';
import { validateEnv } from './env';

const base = { DATABASE_URL: 'postgresql://u:p@localhost:5432/db' };

describe('validateEnv', () => {
  it('aplica padrões e aceita integrações opcionais ausentes', () => {
    const env = validateEnv(base);
    expect(env.API_PORT).toBe(3000);
    expect(env.FRONTEND_URL).toBe('http://localhost:5173');
    expect(env.JUDGE0_BASE_URL).toBeUndefined();
    expect(env.YOUTUBE_API_KEY).toBeUndefined();
    expect(env.JUDGE0_PYTHON_LANGUAGE_ID).toBe(71);
    expect(env.EXECUTION_PROVIDER).toBe('wasi');
  });

  it('trata strings vazias como ausentes', () => {
    const env = validateEnv({ ...base, JUDGE0_BASE_URL: '', YOUTUBE_API_KEY: '  ' });
    expect(env.JUDGE0_BASE_URL).toBeUndefined();
    expect(env.YOUTUBE_API_KEY).toBeUndefined();
  });

  it('falha com mensagem clara quando DATABASE_URL falta', () => {
    expect(() => validateEnv({})).toThrow(/DATABASE_URL/);
  });

  it('rejeita URL do Judge0 inválida', () => {
    expect(() => validateEnv({ ...base, JUDGE0_BASE_URL: 'não é url' })).toThrow(/JUDGE0_BASE_URL/);
  });
});
