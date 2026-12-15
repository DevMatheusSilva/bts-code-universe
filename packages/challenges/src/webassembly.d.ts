// O TypeScript só declara WebAssembly na lib DOM, que este pacote de backend não usa. Cobre o que wasi.ts usa.
declare namespace WebAssembly {
  class Module {
    constructor(bytes: Uint8Array);
  }
  class Instance {
    constructor(module: Module, imports?: object);
    readonly exports: Record<string, unknown>;
  }
  class Memory {
    grow(delta: number): number;
  }
  function compile(bytes: Uint8Array): Promise<Module>;
}
