import { ApiProperty } from '@nestjs/swagger';
import { MUSIC_QUERY_MAX_LENGTH, MUSIC_QUERY_MIN_LENGTH, YOUTUBE_VIDEO_ID } from '@bts/shared';
import { Transform } from 'class-transformer';
import { IsString, IsUrl, Length, Matches, MaxLength } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : value);
// Remove caracteres de controle (não fazem sentido em busca nem em títulos).
const clean = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, '').trim() : value);

export class MusicSearchQueryDto {
  @ApiProperty({ minLength: MUSIC_QUERY_MIN_LENGTH, maxLength: MUSIC_QUERY_MAX_LENGTH })
  @Transform(clean)
  @Transform(trim)
  @IsString()
  @Length(MUSIC_QUERY_MIN_LENGTH, MUSIC_QUERY_MAX_LENGTH, { message: `A busca deve ter entre ${MUSIC_QUERY_MIN_LENGTH} e ${MUSIC_QUERY_MAX_LENGTH} caracteres.` })
  q!: string;
}

export class MusicVideoDto {
  @ApiProperty()
  @IsString()
  @Matches(YOUTUBE_VIDEO_ID, { message: 'ID de vídeo do YouTube inválido.' })
  videoId!: string;

  @ApiProperty()
  @Transform(clean)
  @IsString()
  @Length(1, 200)
  title!: string;

  @ApiProperty()
  @Transform(clean)
  @IsString()
  @MaxLength(120)
  channelTitle!: string;

  @ApiProperty()
  @IsString()
  @IsUrl({ protocols: ['https'], require_protocol: true })
  @MaxLength(300)
  thumbnailUrl!: string;
}

export class ResolveLinkDto {
  @ApiProperty({ description: 'Link do YouTube ou ID do vídeo.' })
  @IsString()
  @Length(11, 300)
  url!: string;
}

export class YoutubeKeyDto {
  @ApiProperty({ description: 'Chave da YouTube Data API v3. Nunca é devolvida pela API.' })
  @IsString()
  @Length(1, 200)
  apiKey!: string;
}
