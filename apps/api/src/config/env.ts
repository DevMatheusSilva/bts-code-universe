import { z } from 'zod';

const optionalString = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? v : undefined));

/**
 * Configuração validada na inicialização. Falha cedo e com mensagem clara se algo obrigatório faltar.
 * Integrações opcionais (Judge0, YouTube) podem ficar vazias: a aplicação sobe e degrada com elegância.
 */
export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  /** Só a própria máquina por padrão: no app desktop, ninguém na rede deve alcançar a API. */
  API_HOST: z.string().default('127.0.0.1'),
  /** Sidecar do app desktop: encerra a API quando o stdin (pipe do processo pai) fecha. */
  EXIT_ON_STDIN_END: z.stringbool().default(false),
  /** Banco SQLite. Caminho relativo à pasta apps/api (onde a API, o Prisma e o seed rodam). */
  DATABASE_URL: z.string().startsWith('file:', { message: 'DATABASE_URL deve ser um SQLite no formato file:caminho/do/banco.db' }),
  FRONTEND_URL: z.string().url().default('http://localhost:5173'),

  /** Motor de execução: 'wasi' (Python em WebAssembly dentro da API) ou 'judge0' (legado, sai na Fase F). */
  EXECUTION_PROVIDER: z.enum(['wasi', 'judge0']).default('wasi'),
  /** Pasta do runtime Python WASI (python.wasm + lib/). Padrão: a instalada pelo build de @bts/challenges. */
  PYTHON_WASI_DIR: optionalString,
  /** App instalado: pasta gravável para onde o runtime é copiado e de onde roda; a de origem fica intacta. */
  PYTHON_WASI_RUNTIME_DIR: optionalString,

  JUDGE0_BASE_URL: optionalString.pipe(z.string().url().optional()),
  JUDGE0_AUTH_TOKEN: optionalString,
  /** Header usado para autenticar no Judge0 (self-hosted: X-Auth-Token). */
  JUDGE0_AUTH_HEADER: z.string().default('X-Auth-Token'),
  /** ID da linguagem Python no Judge0. CE 1.13.x: 71 = Python 3.8.1. */
  JUDGE0_PYTHON_LANGUAGE_ID: z.coerce.number().int().positive().default(71),

  /** Execuções simultâneas enviadas ao Judge0 por este processo da API. */
  EXECUTION_MAX_CONCURRENCY: z.coerce.number().int().min(1).max(64).default(4),
  /** Execuções aguardando vaga; acima disso a API responde 429. */
  EXECUTION_MAX_QUEUE: z.coerce.number().int().min(0).max(500).default(20),

  /** Chave da YouTube Data API v3. Opcional: também pode ser configurada pela interface (Perfil). */
  YOUTUBE_API_KEY: optionalString,
  /**
   * Máximo de pesquisas na YouTube Data API por dia da cota (cada uma gasta 100 das 10.000 unidades
   * gratuitas). Ao atingir, novas pesquisas são bloqueadas até a cota zerar. Respostas do cache não contam.
   */
  YOUTUBE_DAILY_SEARCH_LIMIT: z.coerce.number().int().min(0).max(100).default(80),
  /** Endereços da API do YouTube. Só mude para usar um proxy ou nos testes E2E. */
  YOUTUBE_API_BASE_URL: z.string().url().default('https://www.googleapis.com/youtube/v3'),
  YOUTUBE_OEMBED_URL: z.string().url().default('https://www.youtube.com/oembed'),

  /** Fuso usado para "dias seguidos" de estudo. */
  APP_TIMEZONE: z
    .string()
    .default('America/Sao_Paulo')
    .refine((tz) => {
      try {
        new Intl.DateTimeFormat('en-CA', { timeZone: tz });
        return true;
      } catch {
        return false;
      }
    }, { message: 'fuso horário IANA inválido (ex.: America/Sao_Paulo)' }),
});

export type AppEnv = z.infer<typeof envSchema>;

export function validateEnv(raw: Record<string, unknown>): AppEnv {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    const issues = result.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Configuração de ambiente inválida:\n${issues}`);
  }
  return result.data;
}
