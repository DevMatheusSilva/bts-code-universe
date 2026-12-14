import { Controller, Get, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type { ChallengeDetail, ChallengeSummary, LevelProgress, LevelWithChallenges, RevealedHint } from '@bts/shared';
import { CurrentUserService } from '../../common/user/current-user.service';
import { ProgressService } from '../progress/progress.service';
import { ListChallengesQuery } from './challenges.dto';
import { ChallengesService } from './challenges.service';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

@ApiTags('challenges')
@Controller()
export class ChallengesController {
  constructor(
    private readonly challenges: ChallengesService,
    private readonly progress: ProgressService,
    private readonly user: CurrentUserService,
  ) {}

  @Get('challenges')
  @ApiOkResponse({ description: 'Desafios publicados (sem testes ocultos nem soluções), com filtros.' })
  list(@Query() query: ListChallengesQuery): Promise<ChallengeSummary[]> {
    return this.challenges.list(this.user.getUserId(), query);
  }

  @Get('challenges/:slug')
  @ApiOkResponse({ description: 'Detalhe público do desafio. A explicação da solução só vem depois do aceite.' })
  detail(@Param('slug') slug: string): Promise<ChallengeDetail> {
    return this.challenges.detail(this.user.getUserId(), safeSlug(slug));
  }

  @Post('challenges/:slug/hints/:index')
  @ApiOkResponse({ description: 'Revela a próxima dica progressiva e registra a visualização.' })
  revealHint(@Param('slug') slug: string, @Param('index', ParseIntPipe) index: number): Promise<RevealedHint> {
    return this.challenges.revealHint(this.user.getUserId(), safeSlug(slug), index);
  }

  @Get('levels')
  @ApiOkResponse({ description: 'Os cinco níveis com progresso.' })
  levels(): Promise<LevelProgress[]> {
    return this.progress.levels(this.user.getUserId());
  }

  @Get('levels/:slug/challenges')
  @ApiOkResponse({ description: 'Um nível e seus desafios publicados.' })
  levelChallenges(@Param('slug') slug: string): Promise<LevelWithChallenges> {
    return this.challenges.levelWithChallenges(this.user.getUserId(), safeSlug(slug));
  }
}

/** Slugs fora do formato nem chegam ao banco: 404 direto. */
function safeSlug(slug: string): string {
  return SLUG.test(slug) && slug.length <= 80 ? slug : '__invalid__';
}
