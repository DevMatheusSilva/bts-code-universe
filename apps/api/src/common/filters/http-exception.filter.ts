import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { ApiErrorBody } from '@bts/shared';
import type { Request, Response } from 'express';

/**
 * Normaliza todos os erros em ApiErrorBody. Erros inesperados viram 500 genérico:
 * nenhum detalhe interno (stack, SQL, tokens do provedor) chega ao cliente (PRD §14.5).
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('ExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Algo deu errado do nosso lado. Tente novamente em instantes.';
    let details: string[] | undefined;
    let code: string | undefined;

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'string') {
        message = body;
      } else if (body && typeof body === 'object') {
        const raw = (body as { message?: unknown }).message;
        if (Array.isArray(raw)) {
          message = 'A requisição contém dados inválidos.';
          details = raw.map(String);
        } else if (typeof raw === 'string') {
          message = raw;
        }
        const rawCode = (body as { code?: unknown }).code;
        if (typeof rawCode === 'string') code = rawCode;
      }
    } else {
      this.logger.error(
        `Erro não tratado em ${req.method} ${req.originalUrl}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    const payload: ApiErrorBody = {
      statusCode,
      error: HttpStatus[statusCode] ?? 'ERROR',
      message,
      ...(details ? { details } : {}),
      ...(code ? { code } : {}),
      path: req.originalUrl,
      timestamp: new Date().toISOString(),
    };
    res.status(statusCode).json(payload);
  }
}
