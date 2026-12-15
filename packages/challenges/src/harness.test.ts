import { describe, expect, it } from 'vitest';
import { evaluate } from './evaluate.js';
import { buildPythonProgram } from './harness.js';
import type { Signature } from './schema.js';
import { pythonStarterCode } from './starter.js';
import { runWasiPython } from './wasi.js';

const twoSum: Signature = {
  functionName: 'pair_sum',
  params: [{ name: 'nums', type: 'list[int]' }, { name: 'target', type: 'int' }],
  returnType: 'list[int]',
  comparator: 'exact',
};
const tests = [
  { args: { nums: [2, 7, 11, 15], target: 9 }, output: [0, 1] },
  { args: { nums: [3, 2, 4], target: 6 }, output: [1, 2] },
  { args: { nums: [3, 3], target: 6 }, output: [0, 1] },
];

interface Case { args: Record<string, unknown>; output: unknown }

async function run(source: string, sig = twoSum, cases: Case[] = tests, timeLimit = 1) {
  const program = buildPythonProgram(source, sig, cases.map((t) => t.args), timeLimit);
  const outcome = await runWasiPython(program, { testTimeMs: timeLimit * 1000, wallTimeMs: 20_000, memoryMb: 256 });
  return { program, result: evaluate(outcome, program.marker, cases.map((t) => t.output), sig.comparator) };
}

const CORRECT = `
def pair_sum(nums: list[int], target: int) -> list[int]:
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen:
            return [seen[target - n], i]
        seen[n] = i
    return []
`;

describe('harness Python (execução real no runtime de produção, Python WASI)', () => {
  it('aceita uma solução correta', async () => {
    const { result } = await run(CORRECT);
    expect(result.status).toBe('accepted');
    expect(result.passed).toBe(3);
    expect(result.tests.every((t) => t.verdict === 'passed')).toBe(true);
  });

  it('nunca envia as saídas esperadas ao sandbox', async () => {
    const secret = [{ args: { nums: [1, 2], target: 3 }, output: [987654, 123456] }];
    const { program } = await run(CORRECT, twoSum, secret);
    expect(program.source + program.stdin).not.toContain('987654');
  });

  it('detecta resposta errada e informa obtido x esperado', async () => {
    const { result } = await run('def pair_sum(nums, target):\n    return [0, 1]\n');
    expect(result.status).toBe('wrong_answer');
    expect(result.passed).toBe(2);
    expect(result.tests[1]).toMatchObject({ verdict: 'wrong_answer', actual: [0, 1], expected: [1, 2] });
  });

  it('o código inicial gerado compila mas não passa', async () => {
    const { result } = await run(pythonStarterCode(twoSum));
    expect(result.status).toBe('wrong_answer');
    expect(result.passed).toBe(0);
  });

  it('erro de execução aponta a linha do código do aluno, sem quadros do harness', async () => {
    const src = 'def pair_sum(nums, target):\n    x = 1\n    return nums[100]\n';
    const { result } = await run(src);
    expect(result.status).toBe('runtime_error');
    const msg = result.tests[0]!.message!;
    expect(msg).toContain('File "solution.py", line 3');
    expect(msg).toContain('IndexError');
    expect(msg).not.toContain('main.py');
    expect(msg).not.toContain('__BTS');
  });

  it('erro de sintaxe vira erro de compilação com a linha', async () => {
    const { result } = await run('def pair_sum(nums, target)\n    return []\n');
    expect(result.status).toBe('compilation_error');
    expect(result.setupError?.line).toBe(1);
  });

  it('função renomeada gera mensagem clara', async () => {
    const { result } = await run('def outra(nums, target):\n    return []\n');
    expect(result.status).toBe('compilation_error');
    expect(result.setupError?.message).toMatch(/pair_sum/);
  });

  it('erro no nível do módulo vira erro de execução', async () => {
    const { result } = await run('import modulo_que_nao_existe\n');
    expect(result.status).toBe('runtime_error');
    expect(result.setupError?.message).toContain('ModuleNotFoundError');
  });

  it('laço infinito estoura o tempo do teste e interrompe os seguintes', async () => {
    const src = 'def pair_sum(nums, target):\n    while True:\n        pass\n';
    const { result } = await run(src, twoSum, tests, 0.3);
    expect(result.status).toBe('time_limit_exceeded');
    expect(result.tests.map((t) => t.verdict)).toEqual(['time_limit_exceeded', 'not_run', 'not_run']);
  });

  it('teste lento depois de testes rápidos: os que já terminaram continuam valendo', async () => {
    const src = CORRECT.replace('    seen = {}', '    while nums == [3, 3]:\n        pass\n    seen = {}');
    const { result } = await run(src, twoSum, tests, 0.3);
    expect(result.status).toBe('time_limit_exceeded');
    expect(result.tests.map((t) => t.verdict)).toEqual(['passed', 'passed', 'time_limit_exceeded']);
  });

  it('timeout não é engolido por "except Exception" do aluno', async () => {
    const src = 'def pair_sum(nums, target):\n    try:\n        while True:\n            pass\n    except Exception:\n        return [0, 1]\n';
    const { result } = await run(src, twoSum, tests.slice(0, 1), 0.3);
    expect(result.status).toBe('time_limit_exceeded');
  });

  it('captura prints por teste sem corromper o resultado', async () => {
    const src = CORRECT.replace('    seen = {}', '    print("debug", nums)\n    print("@@BTS_RESULT_fake@@{}")\n    seen = {}');
    const { result } = await run(src);
    expect(result.status).toBe('accepted');
    expect(result.tests[0]!.stdout).toContain('debug [2, 7, 11, 15]');
  });

  it('sys.exit no código do aluno não derruba o harness', async () => {
    const { result } = await run('import sys\ndef pair_sum(nums, target):\n    sys.exit(0)\n');
    expect(result.status).toBe('runtime_error');
    expect(result.tests[0]!.message).toContain('SystemExit');
  });

  it('retornar set gera orientação em vez de erro obscuro', async () => {
    const { result } = await run('def pair_sum(nums, target):\n    return {0, 1}\n');
    expect(result.status).toBe('wrong_answer');
    expect(result.tests[0]!.message).toMatch(/lista em vez de um set/);
  });

  it('recursão infinita é reportada com dica', async () => {
    const { result } = await run('def pair_sum(nums, target):\n    return pair_sum(nums, target)\n');
    expect(result.status).toBe('runtime_error');
    expect(result.tests[0]!.message).toMatch(/caso base/);
  });

  it('converte ListNode na entrada e na saída', async () => {
    const sig: Signature = { functionName: 'reverse', params: [{ name: 'head', type: 'Optional[ListNode]' }], returnType: 'Optional[ListNode]', comparator: 'exact' };
    const src = `
def reverse(head: Optional[ListNode]) -> Optional[ListNode]:
    prev = None
    while head:
        head.next, prev, head = prev, head, head.next
    return prev
`;
    const { result } = await run(src, sig, [
      { args: { head: [1, 2, 3] }, output: [3, 2, 1] },
      { args: { head: [] }, output: [] },
    ]);
    expect(result.status).toBe('accepted');
  });

  it('converte TreeNode (ordem de nível com null)', async () => {
    const sig: Signature = { functionName: 'mirror', params: [{ name: 'root', type: 'Optional[TreeNode]' }], returnType: 'Optional[TreeNode]', comparator: 'exact' };
    const src = `
def mirror(root):
    if root is None:
        return None
    root.left, root.right = mirror(root.right), mirror(root.left)
    return root
`;
    const { result } = await run(src, sig, [
      { args: { root: [4, 2, 7, 1, 3, 6, 9] }, output: [4, 7, 2, 9, 6, 3, 1] },
      { args: { root: [1, null, 2] }, output: [1, 2] },
      { args: { root: [] }, output: [] },
    ]);
    expect(result.status).toBe('accepted');
  });

  it('lista ligada com ciclo é detectada', async () => {
    const sig: Signature = { functionName: 'loop', params: [{ name: 'head', type: 'ListNode' }], returnType: 'ListNode', comparator: 'exact' };
    const { result } = await run('def loop(head):\n    head.next = head\n    return head\n', sig, [{ args: { head: [1, 2] }, output: [1, 2] }]);
    expect(result.tests[0]!.message).toMatch(/ciclo/);
  });

  it('caracteres especiais e aspas no código do aluno não quebram o programa', async () => {
    const src = 'def pair_sum(nums, target):\n    s = "aspas \\" \'simples\' \\\\ e acentuação: ção 💜"\n    return [0, 1] if s else []\n';
    const { result } = await run(src, twoSum, tests.slice(0, 1));
    expect(result.status).toBe('accepted');
  });
});
