import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AppEnv } from './env';

/** Acesso tipado à configuração. Os módulos nunca leem process.env diretamente. */
@Injectable()
export class AppConfigService {
  constructor(private readonly config: ConfigService<AppEnv, true>) {}

  get<K extends keyof AppEnv>(key: K): AppEnv[K] {
    return this.config.get(key, { infer: true });
  }

  get isYoutubeConfigured(): boolean {
    return Boolean(this.get('YOUTUBE_API_KEY'));
  }
}
