import { Module } from '@nestjs/common';
import { ExecutionModule } from '../execution/execution.module';
import { ProgressModule } from '../progress/progress.module';
import { SubmissionsController } from './submissions.controller';
import { SubmissionsService } from './submissions.service';

@Module({
  imports: [ExecutionModule, ProgressModule],
  controllers: [SubmissionsController],
  providers: [SubmissionsService],
})
export class SubmissionsModule {}
