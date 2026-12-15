import { INestApplication, ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { desktopGuard } from './common/desktop-guard';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { AppConfigService } from './config/app-config.service';

/** Configuração HTTP compartilhada entre main.ts e os testes de integração. */
export function configureApp(app: NestExpressApplication): INestApplication {
  const config = app.get(AppConfigService);

  app.setGlobalPrefix('api');
  app.use(helmet());
  // Limite de tamanho de requisição (PRD §14.5). Código-fonte tem limite próprio no DTO.
  app.useBodyParser('json', { limit: '128kb' });
  app.enableCors({ origin: config.get('FRONTEND_URL'), credentials: false });
  const token = config.get('API_TOKEN');
  if (token) app.use(desktopGuard(token)); // depois do CORS: o preflight não leva o token
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
  app.enableShutdownHooks();

  if (config.get('NODE_ENV') !== 'production') {
    const doc = new DocumentBuilder()
      .setTitle('BTS Code Universe API')
      .setDescription('API REST do BTS Code Universe (projeto fan-made, não oficial).')
      .setVersion('0.1.0')
      .build();
    SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, doc));
  }
  return app;
}
