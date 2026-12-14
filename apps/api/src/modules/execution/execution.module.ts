import { Module } from '@nestjs/common';
import { AppConfigService } from '../../config/app-config.service';
import { ExecutionGate } from './execution-gate';
import { EXECUTION_PROVIDER } from './execution-provider';
import { JUDGE0_OPTIONS, Judge0Provider } from './judge0.provider';
import { WasiProvider } from './wasi.provider';

@Module({
  providers: [
    { provide: JUDGE0_OPTIONS, useValue: {} },
    Judge0Provider,
    WasiProvider,
    {
      provide: EXECUTION_PROVIDER,
      useFactory: (config: AppConfigService, judge0: Judge0Provider, wasi: WasiProvider) =>
        config.get('EXECUTION_PROVIDER') === 'judge0' ? judge0 : wasi,
      inject: [AppConfigService, Judge0Provider, WasiProvider],
    },
    ExecutionGate,
  ],
  exports: [EXECUTION_PROVIDER, ExecutionGate],
})
export class ExecutionModule {}
