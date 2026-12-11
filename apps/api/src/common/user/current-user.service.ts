import { Injectable } from '@nestjs/common';
import { DEFAULT_USER_ID } from './default-user';

@Injectable()
export class CurrentUserService {
  /** Sem autenticação no protótipo local: sempre a aprendiz padrão. */
  getUserId(): string {
    return DEFAULT_USER_ID;
  }
}
