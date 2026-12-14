import { Body, Controller, Get, Param, ParseUUIDPipe, Put, Query } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type { DraftView } from '@bts/shared';
import { CurrentUserService } from '../../common/user/current-user.service';
import { DraftQuery, SaveDraftDto } from './drafts.dto';
import { DraftsService } from './drafts.service';

@ApiTags('drafts')
@Controller('drafts')
export class DraftsController {
  constructor(
    private readonly drafts: DraftsService,
    private readonly user: CurrentUserService,
  ) {}

  @Get(':challengeId')
  @ApiOkResponse({ description: 'Rascunho salvo (ou null).' })
  async get(@Param('challengeId', ParseUUIDPipe) challengeId: string, @Query() query: DraftQuery): Promise<{ draft: DraftView | null }> {
    return { draft: await this.drafts.get(this.user.getUserId(), challengeId, query.language) };
  }

  @Put(':challengeId')
  @ApiOkResponse({ description: 'Salva o rascunho do editor.' })
  save(@Param('challengeId', ParseUUIDPipe) challengeId: string, @Body() body: SaveDraftDto): Promise<DraftView> {
    return this.drafts.save(this.user.getUserId(), challengeId, body.language, body.sourceCode);
  }
}
