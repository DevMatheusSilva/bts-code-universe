import { Module } from '@nestjs/common';
import { AppConfigService } from '../../config/app-config.service';
import { MusicController, YoutubeSettingsController } from './music.controller';
import { MusicService } from './music.service';
import { SearchUsageService } from './search-usage.service';
import { YoutubeClient } from './youtube.client';
import { YoutubeKeyService } from './youtube-key.service';
import { YOUTUBE_OPTIONS, type YoutubeOptions } from './youtube.options';

@Module({
  controllers: [MusicController, YoutubeSettingsController],
  providers: [
    MusicService,
    YoutubeClient,
    YoutubeKeyService,
    SearchUsageService,
    {
      provide: YOUTUBE_OPTIONS,
      useFactory: (config: AppConfigService): Partial<YoutubeOptions> => ({
        apiBaseUrl: config.get('YOUTUBE_API_BASE_URL').replace(/\/$/, ''),
        oembedUrl: config.get('YOUTUBE_OEMBED_URL'),
      }),
      inject: [AppConfigService],
    },
  ],
  exports: [YoutubeKeyService, SearchUsageService],
})
export class MusicModule {}
