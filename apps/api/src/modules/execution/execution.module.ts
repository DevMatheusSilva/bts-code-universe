import { Module } from '@nestjs/common';
import { ExecutionGate } from './execution-gate';
import { EXECUTION_PROVIDER } from './execution-provider';
import { WasiProvider } from './wasi.provider';

@Module({
  providers: [WasiProvider, { provide: EXECUTION_PROVIDER, useExisting: WasiProvider }, ExecutionGate],
  exports: [EXECUTION_PROVIDER, ExecutionGate],
})
export class ExecutionModule {}
