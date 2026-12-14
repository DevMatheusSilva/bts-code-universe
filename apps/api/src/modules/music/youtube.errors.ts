import { HttpException, HttpStatus } from '@nestjs/common';
import { MUSIC_ERROR_CODES, type MusicErrorCode } from '@bts/shared';

/** Erro de negócio da Sala de Música: mensagem amigável + código estável para a interface. */
export class MusicError extends HttpException {
  constructor(readonly code: MusicErrorCode, message: string, status: HttpStatus) {
    super({ message, code }, status);
  }
}

export const musicErrors = {
  notConfigured: () =>
    new MusicError(MUSIC_ERROR_CODES.notConfigured, 'A busca do YouTube não está configurada. Adicione uma chave em Perfil → Integrações ou use o link do YouTube.', HttpStatus.SERVICE_UNAVAILABLE),
  dailyLimit: (limit: number, resetsAt: Date) =>
    new MusicError(
      MUSIC_ERROR_CODES.dailyLimit,
      `Limite de ${limit} pesquisas por dia atingido, para não gastar a cota do YouTube. A busca volta ${formatReset(resetsAt)}. Enquanto isso, as pesquisas já feitas, os favoritos e os links colados continuam funcionando.`,
      HttpStatus.TOO_MANY_REQUESTS,
    ),
  quotaExceeded: () =>
    new MusicError(MUSIC_ERROR_CODES.quotaExceeded, 'A cota diária do YouTube desta chave acabou. A busca volta quando o Google zerar a cota; links colados continuam funcionando.', HttpStatus.SERVICE_UNAVAILABLE),
  invalidKey: (detail = 'A chave do YouTube foi recusada pelo Google.') =>
    new MusicError(MUSIC_ERROR_CODES.invalidKey, `${detail} Confira a chave em Perfil → Integrações.`, HttpStatus.SERVICE_UNAVAILABLE),
  apiDisabled: () =>
    new MusicError(MUSIC_ERROR_CODES.apiDisabled, 'A YouTube Data API v3 não está ativada no projeto do Google Cloud desta chave.', HttpStatus.SERVICE_UNAVAILABLE),
  unavailable: () =>
    new MusicError(MUSIC_ERROR_CODES.unavailable, 'Não foi possível falar com o YouTube agora. Tente de novo em instantes.', HttpStatus.BAD_GATEWAY),
  videoUnavailable: () =>
    new MusicError(MUSIC_ERROR_CODES.videoUnavailable, 'Esse vídeo não existe, é privado ou não pode ser tocado fora do YouTube.', HttpStatus.UNPROCESSABLE_ENTITY),
};

function formatReset(at: Date): string {
  const time = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: process.env.APP_TIMEZONE || 'America/Sao_Paulo' }).format(at);
  return `às ${time}`;
}
