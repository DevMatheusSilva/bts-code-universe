// Worker do runWasiPython (src/wasi.ts): uma instância nova do python.wasm por execução.
// JS puro de propósito: roda igual a partir de src/ (testes, tsx) e de dist/.
import { parentPort, workerData } from 'node:worker_threads';
import { WASI } from 'node:wasi';

const { module, libDir, workDir, fds } = workerData;
const wasi = new WASI({
  version: 'preview1',
  // -I isola de variáveis e site do usuário; -S pula o site (mais rápido); -B não grava .pyc.
  args: ['python', '-I', '-S', '-B', '-X', 'utf8', '/app/main.py'],
  env: { PYTHONHOME: '/' },
  // Só a stdlib (só-leitura no disco) e a pasta temporária desta execução ficam visíveis.
  preopens: { '/lib': libDir, '/app': workDir },
  stdin: fds.stdin,
  stdout: fds.stdout,
  stderr: fds.stderr,
  returnOnExit: true,
});
const instance = await WebAssembly.instantiate(module, wasi.getImportObject());
parentPort.postMessage(wasi.start(instance));
