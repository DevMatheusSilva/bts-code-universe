import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type { ChallengeSummary, LevelProgress, ProgressSummary, RecentCompletion } from '@bts/shared';
import { CurrentUserService } from '../../common/user/current-user.service';
import { ProgressService } from './progress.service';

@ApiTags('progress')
@Controller('progress')
export class ProgressController {
  constructor(
    private readonly progress: ProgressService,
    private readonly user: CurrentUserService,
  ) {}

  @Get()
  @ApiOkResponse({ description: 'Resumo do progresso: totais, nível atual, próximo desafio, sequência de dias.' })
  summary(): Promise<ProgressSummary> {
    return this.progress.summary(this.user.getUserId());
  }

  @Get('challenges')
  @ApiOkResponse({ description: 'Todos os desafios publicados com o progresso da aprendiz.' })
  challenges(): Promise<ChallengeSummary[]> {
    return this.progress.challenges(this.user.getUserId());
  }

  @Get('levels')
  @ApiOkResponse({ description: 'Progresso por nível.' })
  levels(): Promise<LevelProgress[]> {
    return this.progress.levels(this.user.getUserId());
  }

  @Get('recent')
  @ApiOkResponse({ description: 'Desafios concluídos mais recentemente.' })
  recent(): Promise<RecentCompletion[]> {
    return this.progress.recent(this.user.getUserId());
  }
}
