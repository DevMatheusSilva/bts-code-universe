import { describe, expect, it } from 'vitest';
import { validateEnv } from './env';

const base = { DATABASE_URL: 'file:./test.db' };

describe('validateEnv', () => {
  it('aplica padrões e aceita integrações opcionais ausentes', () => {
    const env = validateEnv(base);
    expect(env.API_PORT).toBe(3000);
    expect(env.FRONTEND_URL).toBe('http://localhost:5173');
    expect(env.API_HOST).toBe('127.0.0.1');
    expect(env.YOUTUBE_API_KEY).toBeUndefined();
    expect(env.API_TOKEN).toBeUndefined();
  });

  it('trata strings vazias como ausentes', () => {
    const env = validateEnv({ ...base, API_TOKEN: '', YOUTUBE_API_KEY: '  ' });
    expect(env.API_TOKEN).toBeUndefined();
    expect(env.YOUTUBE_API_KEY).toBeUndefined();
  });

  it('falha com mensagem clara quando DATABASE_URL falta', () => {
    expect(() => validateEnv({})).toThrow(/DATABASE_URL/);
  });

  it('rejeita banco que não é SQLite', () => {
    expect(() => validateEnv({ DATABASE_URL: 'postgresql://localhost/bts' })).toThrow(/SQLite/);
  });
});
