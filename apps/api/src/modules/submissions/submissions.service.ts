import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { buildPythonProgram, evaluate, signatureSchema } from '@bts/challenges';
import type {
  ExecutionResultView,
  Language,
  SubmissionDetail,
  SubmissionHistoryItem,
  SubmitResultView,
} from '@bts/shared';
import type { Submission } from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { progressView, toLink } from '../challenges/challenge.mapper';
import { AchievementsService } from '../achievements/achievements.service';
import { ExecutionGate } from '../execution/execution-gate';
import { EXECUTION_PROVIDER, limitsFor, type ExecutionProvider } from '../execution/execution-provider';
import { ProgressService } from '../progress/progress.service';
import { toPublicResult } from './public-result';

type Mode = 'run' | 'submit';

interface ExecutionInput {
  challengeId: string;
  language: Language;
  sourceCode: string;
}

@Injectable()
export class SubmissionsService {
  private readonly logger = new Logger(SubmissionsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly progress: ProgressService,
    @Inject(EXECUTION_PROVIDER) private readonly provider: ExecutionProvider,
    private readonly gate: ExecutionGate,
    private readonly achievements: AchievementsService,
  ) {}

  /** Run: só os exemplos visíveis. Não conta tentativa nem conclui o desafio (PRD §6.5). */
  async run(userId: string, input: ExecutionInput): Promise<ExecutionResultView> {
    const { view, challenge } = await this.execute('run', userId, input);
    await this.progress.markStarted(userId, challenge.id);
    return view;
  }

  /** Submit: todos os testes, inclusive os ocultos. Persiste a submissão e atualiza o progresso. */
  async submit(userId: string, input: ExecutionInput): Promise<SubmitResultView> {
    const { view, challenge } = await this.execute('submit', userId, input);

    if (view.status === 'internal_error') {
      // Falha nossa (harness/conteúdo), não da aprendiz: não registra tentativa.
      const progress = await this.prisma.userChallengeProgress.findUnique({ where: { userId_challengeId: { userId, challengeId: challenge.id } } });
      return { ...view, mode: 'submit', submission: { submissionId: '', firstCompletion: false, progress: progressView(progress), solution: null, nextChallenge: null, celebration: null } };
    }

    const accepted = view.status === 'accepted';
    const now = new Date();
    const { submission, firstCompletion, progress } = await this.prisma.$transaction(async (tx) => {
      const submission = await tx.submission.create({
        data: {
          userId,
          challengeId: challenge.id,
          language: input.language,
          sourceCode: input.sourceCode,
          status: view.status,
          passedTests: view.passed,
          totalTests: view.total,
          executionTimeMs: view.timeMs === null ? null : Math.round(view.timeMs),
          memoryKb: view.memoryKb,
        },
      });

      await tx.userChallengeProgress.upsert({
        where: { userId_challengeId: { userId, challengeId: challenge.id } },
        update: { attempts: { increment: 1 }, lastAttemptAt: now },
        create: { userId, challengeId: challenge.id, status: 'in_progress', attempts: 1, lastAttemptAt: now, viewedHints: [] },
      });

      let firstCompletion = false;
      if (accepted) {
        // Condicional no próprio UPDATE: duas submissões aceitas simultâneas não "concluem" duas vezes.
        const res = await tx.userChallengeProgress.updateMany({
          where: { userId, challengeId: challenge.id, status: { not: 'completed' } },
          data: { status: 'completed', completedAt: now, firstAcceptedSubmissionId: submission.id },
        });
        firstCompletion = res.count === 1;
      } else {
        await tx.userChallengeProgress.updateMany({
          where: { userId, challengeId: challenge.id, status: { not: 'completed' } },
          data: { failedBeforeAccepted: true },
        });
      }

      const progress = await tx.userChallengeProgress.findUniqueOrThrow({
        where: { userId_challengeId: { userId, challengeId: challenge.id } },
      });
      return { submission, firstCompletion, progress };
    });

    const next = accepted ? await this.progress.nextChallenge(userId, challenge.number) : null;
    // Comemoração completa só na primeira conclusão (PRD §7.3).
    const celebration = firstCompletion ? await this.achievements.celebrate(userId, challenge.id, challenge.title) : null;
    return {
      ...view,
      mode: 'submit',
      submission: {
        submissionId: submission.id,
        firstCompletion,
        progress: progressView(progress),
        solution: accepted
          ? { explanation: challenge.solutionExplanation, timeComplexity: challenge.timeComplexity, spaceComplexity: challenge.spaceComplexity }
          : null,
        nextChallenge: next ? toLink(next) : null,
        celebration,
      },
    };
  }

  private async execute(mode: Mode, userId: string, input: ExecutionInput) {
    const challenge = await this.prisma.challenge.findUnique({
      where: { id: input.challengeId },
      select: {
        id: true,
        number: true,
        title: true,
        signature: true,
        timeLimitSeconds: true,
        supportedLanguages: true,
        solutionExplanation: true,
        timeComplexity: true,
        spaceComplexity: true,
        testCases: {
          where: mode === 'run' ? { isHidden: false } : {},
          orderBy: { order: 'asc' },
          select: { input: true, expectedOutput: true, isHidden: true },
        },
      },
    });
    if (!challenge) throw new NotFoundException('Desafio não encontrado.');
    if (!(challenge.supportedLanguages as string[]).includes(input.language)) {
      throw new BadRequestException('Esta linguagem não está disponível para este desafio.');
    }
    if (!this.provider.isConfigured() || !this.provider.languages().includes(input.language)) {
      throw new ServiceUnavailableException(
        'A execução de código não está disponível: o ambiente isolado não está configurado neste servidor. Seu código continua salvo.',
      );
    }

    const signature = signatureSchema.parse(challenge.signature);
    const tests = challenge.testCases;
    const program = buildPythonProgram(
      input.sourceCode,
      signature,
      tests.map((t) => t.input as Record<string, unknown>),
      challenge.timeLimitSeconds,
    );
    const outcome = await this.gate.run(userId, () =>
      this.provider.execute({
        language: input.language,
        source: program.source,
        stdin: program.stdin,
        limits: limitsFor(challenge.timeLimitSeconds),
        harness: { marker: program.marker, testTimeSeconds: challenge.timeLimitSeconds },
      }),
    );
    if (outcome.kind === 'provider_error') {
      // Indisponibilidade do provedor: não é falha da aprendiz, nada é registrado (PRD §16).
      throw new ServiceUnavailableException(outcome.message);
    }

    const evaluation = evaluate(outcome, program.marker, tests.map((t) => t.expectedOutput), signature.comparator);
    if (evaluation.status === 'internal_error') {
      this.logger.error(`Erro interno avaliando o desafio ${challenge.number}: ${evaluation.setupError?.message ?? 'teste interno falhou'}`);
    }
    const view = toPublicResult(
      mode,
      evaluation,
      tests.map((t) => ({ args: t.input as Record<string, unknown>, hidden: t.isHidden })),
    );
    return { view, challenge };
  }

  async history(userId: string, challengeId: string): Promise<SubmissionHistoryItem[]> {
    const rows = await this.prisma.submission.findMany({
      where: { userId, challengeId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return rows.map(toHistoryItem);
  }

  async detail(userId: string, id: string): Promise<SubmissionDetail> {
    const row = await this.prisma.submission.findFirst({ where: { id, userId } });
    if (!row) throw new NotFoundException('Submissão não encontrada.');
    return { ...toHistoryItem(row), sourceCode: row.sourceCode };
  }
}

function toHistoryItem(s: Submission): SubmissionHistoryItem {
  return {
    id: s.id,
    challengeId: s.challengeId,
    language: s.language as Language,
    status: s.status,
    passedTests: s.passedTests,
    totalTests: s.totalTests,
    executionTimeMs: s.executionTimeMs,
    memoryKb: s.memoryKb,
    createdAt: s.createdAt.toISOString(),
  };
}
