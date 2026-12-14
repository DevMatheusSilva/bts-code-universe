import { Module } from '@nestjs/common';
import { ProgressModule } from '../progress/progress.module';
import { DraftsController } from './drafts.controller';
import { DraftsService } from './drafts.service';

@Module({
  imports: [ProgressModule],
  controllers: [DraftsController],
  providers: [DraftsService],
})
export class DraftsModule {}
