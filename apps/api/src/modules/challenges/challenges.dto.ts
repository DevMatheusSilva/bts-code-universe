import { DIFFICULTIES, LEVELS, PROGRESS_STATUSES, type Difficulty, type LevelSlug, type ProgressStatus } from '@bts/shared';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class ListChallengesQuery {
  @ApiPropertyOptional({ enum: LEVELS.map((l) => l.slug) })
  @IsOptional()
  @IsIn(LEVELS.map((l) => l.slug))
  level?: LevelSlug;

  @ApiPropertyOptional({ enum: DIFFICULTIES })
  @IsOptional()
  @IsIn(DIFFICULTIES)
  difficulty?: Difficulty;

  @ApiPropertyOptional({ description: 'ID do tópico (ex.: hash-maps)' })
  @IsOptional()
  @Matches(/^[a-z0-9-]{1,40}$/)
  topic?: string;

  @ApiPropertyOptional({ enum: PROGRESS_STATUSES })
  @IsOptional()
  @IsIn(PROGRESS_STATUSES)
  status?: ProgressStatus;

  @ApiPropertyOptional({ description: 'Busca por título ou número' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  q?: string;
}
