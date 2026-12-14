import { LANGUAGES, MAX_SOURCE_CODE_LENGTH, type Language } from '@bts/shared';
import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class ExecutionRequestDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  challengeId!: string;

  @ApiProperty({ enum: LANGUAGES })
  @IsIn(LANGUAGES)
  language!: Language;

  @ApiProperty({ maxLength: MAX_SOURCE_CODE_LENGTH })
  @IsString()
  @MinLength(1, { message: 'o código não pode ficar vazio' })
  @MaxLength(MAX_SOURCE_CODE_LENGTH, { message: `o código pode ter no máximo ${MAX_SOURCE_CODE_LENGTH} caracteres` })
  sourceCode!: string;
}
