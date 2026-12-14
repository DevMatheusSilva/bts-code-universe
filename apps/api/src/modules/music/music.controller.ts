import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, Query } from '@nestjs/common';
import { ApiOkResponse, ApiTags, ApiTooManyRequestsResponse } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { YOUTUBE_VIDEO_ID, type MusicFavoriteItem, type MusicHistoryItem, type MusicSearchResult, type MusicVideo, type YoutubeSettingsView } from '@bts/shared';
import { CurrentUserService } from '../../common/user/current-user.service';
import { MusicSearchQueryDto, MusicVideoDto, ResolveLinkDto, YoutubeKeyDto } from './music.dto';
import { MusicService } from './music.service';
import { musicErrors } from './youtube.errors';

@ApiTags('music')
@Controller('music')
export class MusicController {
  constructor(
    private readonly music: MusicService,
    private readonly user: CurrentUserService,
  ) {}

  @Get('search')
  @Throttle({ default: { ttl: 60_000, limit: 15 } })
  @ApiOkResponse({ description: 'Resultados reais da YouTube Data API (ou do cache).' })
  @ApiTooManyRequestsResponse({ description: 'Limite diário de pesquisas atingido (code: youtube_daily_limit).' })
  search(@Query() dto: MusicSearchQueryDto): Promise<MusicSearchResult> {
    return this.music.search(dto.q);
  }

  @Post('resolve')
  @HttpCode(200)
  @Throttle({ default: { ttl: 60_000, limit: 30 } })
  @ApiOkResponse({ description: 'Título e canal de um link do YouTube (oEmbed, sem cota).' })
  resolve(@Body() dto: ResolveLinkDto): Promise<MusicVideo> {
    return this.music.resolveLink(dto.url);
  }

  @Get('favorites')
  favorites(): Promise<MusicFavoriteItem[]> {
    return this.music.favorites(this.user.getUserId());
  }

  @Post('favorites')
  addFavorite(@Body() dto: MusicVideoDto): Promise<MusicFavoriteItem> {
    return this.music.addFavorite(this.user.getUserId(), dto);
  }

  @Delete('favorites/:videoId')
  @HttpCode(204)
  async removeFavorite(@Param('videoId') videoId: string): Promise<void> {
    if (!YOUTUBE_VIDEO_ID.test(videoId)) throw musicErrors.videoUnavailable();
    await this.music.removeFavorite(this.user.getUserId(), videoId);
  }

  @Get('history')
  history(): Promise<MusicHistoryItem[]> {
    return this.music.history(this.user.getUserId());
  }

  @Post('history')
  @HttpCode(204)
  async recordPlay(@Body() dto: MusicVideoDto): Promise<void> {
    await this.music.recordPlay(this.user.getUserId(), dto);
  }
}

@ApiTags('settings')
@Controller('settings/youtube')
export class YoutubeSettingsController {
  constructor(private readonly music: MusicService) {}

  @Get()
  @ApiOkResponse({ description: 'Situação da chave (nunca a chave) e uso de pesquisas do dia.' })
  get(): Promise<YoutubeSettingsView> {
    return this.music.settings();
  }

  @Put()
  @Throttle({ default: { ttl: 60_000, limit: 10 } })
  @ApiOkResponse({ description: 'Valida a chave com o Google e salva no servidor.' })
  set(@Body() dto: YoutubeKeyDto): Promise<YoutubeSettingsView> {
    return this.music.setKey(dto.apiKey);
  }

  @Delete()
  @ApiOkResponse({ description: 'Remove a chave configurada pela interface (a do .env, se houver, volta a valer).' })
  clear(): Promise<YoutubeSettingsView> {
    return this.music.clearKey();
  }
}
