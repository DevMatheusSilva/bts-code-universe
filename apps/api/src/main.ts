import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { configureApp } from './bootstrap';
import { AppConfigService } from './config/app-config.service';
import { migrate } from './prisma/migrate';
import { PrismaService } from './prisma/prisma.service';
import { seed } from './prisma/seed';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bodyParser: false });
  configureApp(app);
  const config = app.get(AppConfigService);

  // Banco pronto antes de atender. No app desktop não há o CLI do Prisma: as migrations e o conteúdo
  // (idempotente) entram aqui a cada inicialização.
  const applied = migrate(config.get('DATABASE_URL'));
  if (applied.length) Logger.log(`Migrations aplicadas: ${applied.join(', ')}`, 'Bootstrap');
  const prisma = app.get(PrismaService);
  // Com WAL, NORMAL não sincroniza o disco a cada commit: uma queda de energia pode perder os últimos segundos
  // gravados, mas não corrompe o banco.
  await prisma.$executeRawUnsafe('PRAGMA synchronous = NORMAL');
  const report = await seed(prisma);
  if (report.created.length || report.updated.length) {
    Logger.log(`Desafios: ${report.created.length} criado(s), ${report.updated.length} atualizado(s)`, 'Bootstrap');
  }

  // Sidecar do app desktop: o stdin é um pipe do processo pai; quando ele fecha (o app saiu ou caiu), a API sai junto.
  if (config.get('EXIT_ON_STDIN_END')) {
    process.stdin.on('end', () => void app.close().finally(() => process.exit(0)));
    process.stdin.resume();
  }

  const port = config.get('API_PORT');
  const host = config.get('API_HOST');
  await app.listen(port, host);
  Logger.log(`API ouvindo em http://${host}:${port}/api`, 'Bootstrap');
}

void bootstrap();
