import { BadRequestException, Injectable } from '@nestjs/common';
import { AppConfigService } from '../../config/app-config.service';
import { PrismaService } from '../../prisma/prisma.service';

export const YOUTUBE_KEY_SETTING = 'youtube_api_key';

export interface ResolvedKey {
  key: string;
  source: 'app' | 'env';
}

/** Formato das chaves de API do Google: letras, números, "-" e "_". */
const KEY_FORMAT = /^[A-Za-z0-9_-]{30,64}$/;

/**
 * De onde vem a chave do YouTube: a configurada pela interface (banco) tem prioridade; senão a do .env.
 * A chave nunca sai do backend: a interface só recebe se existe, a origem e os 4 últimos caracteres.
 */
@Injectable()
export class YoutubeKeyService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: AppConfigService,
  ) {}

  async resolve(): Promise<ResolvedKey | null> {
    const row = await this.prisma.appSetting.findUnique({ where: { key: YOUTUBE_KEY_SETTING } });
    if (row?.value) return { key: row.value, source: 'app' };
    const env = this.config.get('YOUTUBE_API_KEY');
    return env ? { key: env, source: 'env' } : null;
  }

  normalize(raw: string): string {
    const key = raw.trim();
    if (!KEY_FORMAT.test(key)) {
      throw new BadRequestException('Isso não parece uma chave de API do Google (normalmente começa com "AIza" e tem 39 caracteres).');
    }
    return key;
  }

  async save(key: string): Promise<void> {
    await this.prisma.appSetting.upsert({ where: { key: YOUTUBE_KEY_SETTING }, update: { value: key }, create: { key: YOUTUBE_KEY_SETTING, value: key } });
  }

  async clear(): Promise<void> {
    await this.prisma.appSetting.deleteMany({ where: { key: YOUTUBE_KEY_SETTING } });
  }
}

export function keyHint(key: string): string {
  return `••••${key.slice(-4)}`;
}
