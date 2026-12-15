import type { ApiErrorBody } from '@bts/shared';
import type { NextFunction, Request, Response } from 'express';
import { timingSafeEqual } from 'node:crypto';

const LOCAL_HOST = /^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/;

/**
 * App desktop: só a interface do próprio app fala com a API. Exige o token desta abertura (o shell Tauri passa à API
 * e injeta na página) e um Host local, o que barra outras páginas abertas no navegador, inclusive por DNS rebinding.
 */
export function desktopGuard(token: string) {
  const expected = Buffer.from(token);
  return (req: Request, res: Response, next: NextFunction): void => {
    const given = Buffer.from(req.get('x-bts-token') ?? '');
    if (LOCAL_HOST.test(req.get('host') ?? '') && given.length === expected.length && timingSafeEqual(given, expected)) return next();
    const body: ApiErrorBody = { statusCode: 403, error: 'FORBIDDEN', message: 'Acesso negado.', path: req.originalUrl, timestamp: new Date().toISOString() };
    res.status(403).json(body);
  };
}
