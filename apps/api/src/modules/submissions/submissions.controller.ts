import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { ApiOkResponse, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { ExecutionResultView, SubmissionDetail, SubmissionHistoryItem, SubmitResultView } from '@bts/shared';
import { CurrentUserService } from '../../common/user/current-user.service';
import { ExecutionRequestDto } from './submissions.dto';
import { SubmissionsService } from './submissions.service';

/** Execuções são caras: limite próprio, bem abaixo do global (PRD §14.5). */
const EXECUTION_THROTTLE = { default: { limit: 20, ttl: 60_000 } };

@ApiTags('submissions')
@Controller()
export class SubmissionsController {
  constructor(
    private readonly submissions: SubmissionsService,
    private readonly user: CurrentUserService,
  ) {}

  @Post('submissions/run')
  @HttpCode(200)
  @Throttle(EXECUTION_THROTTLE)
  @ApiOkResponse({ description: 'Executa os exemplos visíveis. Não conta como tentativa.' })
  @ApiServiceUnavailableResponse({ description: 'Ambiente de execução indisponível ou não configurado.' })
  run(@Body() body: ExecutionRequestDto): Promise<ExecutionResultView> {
    return this.submissions.run(this.user.getUserId(), body);
  }

  @Post('submissions/submit')
  @HttpCode(200)
  @Throttle(EXECUTION_THROTTLE)
  @ApiOkResponse({ description: 'Avalia com todos os testes (inclusive ocultos), registra a submissão e o progresso.' })
  @ApiServiceUnavailableResponse({ description: 'Ambiente de execução indisponível: nada é registrado.' })
  submit(@Body() body: ExecutionRequestDto): Promise<SubmitResultView> {
    return this.submissions.submit(this.user.getUserId(), body);
  }

  @Get('submissions/:id')
  @ApiOkResponse({ description: 'Uma submissão, com o código enviado.' })
  detail(@Param('id', ParseUUIDPipe) id: string): Promise<SubmissionDetail> {
    return this.submissions.detail(this.user.getUserId(), id);
  }

  @Get('challenges/:id/submissions')
  @ApiOkResponse({ description: 'Histórico de submissões do desafio (mais recentes primeiro).' })
  history(@Param('id', ParseUUIDPipe) id: string): Promise<SubmissionHistoryItem[]> {
    return this.submissions.history(this.user.getUserId(), id);
  }
}
