import { describe, expect, it } from 'vitest';
import { nextQuotaReset, quotaDay } from './search-usage.service';
import { decodeEntities, mapYoutubeError, safeThumbnail } from './youtube.client';

describe('dia da cota (horário do Pacífico)', () => {
  it('usa a data de Los Angeles', () => {
    // 05:00 UTC de 15/12 = 21:00 de 14/12 em LA (PST, UTC−8).
    expect(quotaDay(new Date('2026-12-15T05:00:00Z'))).toBe('2026-12-14');
    expect(quotaDay(new Date('2026-12-15T08:00:00Z'))).toBe('2026-12-15');
  });

  it('próxima meia-noite considera horário padrão e de verão', () => {
    expect(nextQuotaReset(new Date('2026-12-14T12:00:00Z')).toISOString()).toBe('2026-12-15T08:00:00.000Z');
    expect(nextQuotaReset(new Date('2026-07-14T12:00:00Z')).toISOString()).toBe('2026-07-15T07:00:00.000Z');
    // Dia da mudança para o horário de verão (08/03/2026).
    expect(nextQuotaReset(new Date('2026-03-08T12:00:00Z')).toISOString()).toBe('2026-03-09T07:00:00.000Z');
  });
});

describe('erros do Google', () => {
  const code = (status: number, body: object) => (mapYoutubeError(status, body).getResponse() as { code: string }).code;
  it('mapeia motivos conhecidos', () => {
    expect(code(403, { error: { errors: [{ reason: 'quotaExceeded' }] } })).toBe('youtube_quota_exceeded');
    expect(code(403, { error: { errors: [{ reason: 'accessNotConfigured' }] } })).toBe('youtube_api_disabled');
    expect(code(400, { error: { message: 'API key not valid. Please pass a valid API key.', errors: [{ reason: 'badRequest' }] } })).toBe('youtube_invalid_key');
    expect(code(400, { error: { details: [{ reason: 'API_KEY_INVALID' }] } })).toBe('youtube_invalid_key');
    expect(code(403, { error: { details: [{ reason: 'API_KEY_HTTP_REFERRER_BLOCKED' }] } })).toBe('youtube_invalid_key');
    expect(code(500, {})).toBe('youtube_unavailable');
  });
});

describe('utilitários', () => {
  it('decodifica entidades HTML dos títulos', () => {
    expect(decodeEntities('BTS (방탄소년단) &#39;Butter&#39; &amp; &quot;MV&quot; &#x1F49C;')).toBe('BTS (방탄소년단) \'Butter\' & "MV" 💜');
    expect(decodeEntities('&naoexiste; &#0;')).toBe('&naoexiste; &#0;');
  });
  it('só aceita miniaturas do YouTube', () => {
    expect(safeThumbnail('https://i.ytimg.com/vi/abcDEF12_-3/hq.jpg', 'abcDEF12_-3')).toBe('https://i.ytimg.com/vi/abcDEF12_-3/hq.jpg');
    expect(safeThumbnail('http://i.ytimg.com/x.jpg', 'abcDEF12_-3')).toBe('https://i.ytimg.com/vi/abcDEF12_-3/mqdefault.jpg');
    expect(safeThumbnail('javascript:alert(1)', 'abcDEF12_-3')).toBe('https://i.ytimg.com/vi/abcDEF12_-3/mqdefault.jpg');
  });
});
