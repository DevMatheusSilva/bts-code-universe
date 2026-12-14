import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { AppConfigService } from '../../config/app-config.service';

/**
 * Controla a pressão sobre o ambiente de execução (PRD §14.5):
 * - no máximo N execuções simultâneas por processo, com fila limitada;
 * - uma execução por aprendiz de cada vez (cliques repetidos não enfileiram trabalho inútil).
 * Acima disso, 429 com mensagem clara. Nada é registrado como tentativa.
 */
@Injectable()
export class ExecutionGate {
  private running = 0;
  private readonly waiting: (() => void)[] = [];
  private readonly busyUsers = new Set<string>();
  private readonly max: number;
  private readonly maxQueue: number;

  constructor(config: AppConfigService) {
    this.max = config.get('EXECUTION_MAX_CONCURRENCY');
    this.maxQueue = config.get('EXECUTION_MAX_QUEUE');
  }

  get stats() {
    return { running: this.running, waiting: this.waiting.length, max: this.max, maxQueue: this.maxQueue };
  }

  async run<T>(userId: string, task: () => Promise<T>): Promise<T> {
    if (this.busyUsers.has(userId)) {
      throw new HttpException('Já existe uma execução sua em andamento. Espere ela terminar.', HttpStatus.TOO_MANY_REQUESTS);
    }
    if (this.running >= this.max && this.waiting.length >= this.maxQueue) {
      throw new HttpException(
        'O ambiente de execução está cheio agora. Tente de novo em alguns segundos — seu código está salvo.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    this.busyUsers.add(userId);
    try {
      await this.acquire();
      try {
        return await task();
      } finally {
        this.release();
      }
    } finally {
      this.busyUsers.delete(userId);
    }
  }

  private acquire(): Promise<void> {
    if (this.running < this.max) {
      this.running++;
      return Promise.resolve();
    }
    return new Promise((resolve) => this.waiting.push(resolve));
  }

  private release(): void {
    const next = this.waiting.shift();
    if (next) next(); // a vaga passa direto para quem esperava
    else this.running--;
  }
}
