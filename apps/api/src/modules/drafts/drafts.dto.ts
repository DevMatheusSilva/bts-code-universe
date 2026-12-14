import { LANGUAGES, MAX_SOURCE_CODE_LENGTH, type Language } from '@bts/shared';
import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsString, MaxLength } from 'class-validator';

export class SaveDraftDto {
  @ApiProperty({ enum: LANGUAGES })
  @IsIn(LANGUAGES)
  language!: Language;

  @ApiProperty({ maxLength: MAX_SOURCE_CODE_LENGTH })
  @IsString()
  @MaxLength(MAX_SOURCE_CODE_LENGTH, { message: `o código pode ter no máximo ${MAX_SOURCE_CODE_LENGTH} caracteres` })
  sourceCode!: string;
}

export class DraftQuery {
  @ApiProperty({ enum: LANGUAGES, required: false })
  @IsIn(LANGUAGES)
  language: Language = 'python';
}
