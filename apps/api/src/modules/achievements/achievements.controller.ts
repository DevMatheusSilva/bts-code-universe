import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type { AchievementView } from '@bts/shared';
import { CurrentUserService } from '../../common/user/current-user.service';
import { AchievementsService } from './achievements.service';

@ApiTags('achievements')
@Controller('achievements')
export class AchievementsController {
  constructor(
    private readonly achievements: AchievementsService,
    private readonly user: CurrentUserService,
  ) {}

  @Get()
  @ApiOkResponse({ description: 'Todas as conquistas, com progresso e data de desbloqueio.' })
  list(): Promise<AchievementView[]> {
    return this.achievements.list(this.user.getUserId());
  }

  @Get('unlocked')
  @ApiOkResponse({ description: 'Conquistas desbloqueadas, mais recentes primeiro.' })
  unlocked(): Promise<AchievementView[]> {
    return this.achievements.unlocked(this.user.getUserId());
  }
}
