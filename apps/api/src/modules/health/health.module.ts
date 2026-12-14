import { Module } from '@nestjs/common';
import { ExecutionModule } from '../execution/execution.module';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

@Module({
  imports: [ExecutionModule],
  controllers: [HealthController],
  providers: [HealthService],
})
export class HealthModule {}
