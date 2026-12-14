import { Module } from '@nestjs/common';
import { EXECUTION_PROVIDER } from './execution-provider';
import { JUDGE0_OPTIONS, Judge0Provider } from './judge0.provider';

@Module({
  providers: [
    { provide: JUDGE0_OPTIONS, useValue: {} },
    Judge0Provider, { provide: EXECUTION_PROVIDER, useExisting: Judge0Provider }],
  exports: [EXECUTION_PROVIDER],
})
export class ExecutionModule {}
