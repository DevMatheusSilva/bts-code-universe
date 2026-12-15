import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { detail, runAccepted, submitAccepted, submitWrong } from '@/test/fixtures';
import { renderApp } from '@/test/render';
import { API, healthOk, server } from '@/test/server';

// O Monaco não roda no jsdom: nos testes, o editor vira um <textarea> com a mesma interface.
vi.mock('./editor/CodeEditor', () => ({
  default: ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
    <textarea aria-label="Editor de código" value={value} onChange={(e) => onChange(e.target.value)} />
  ),
}));

const PATH = `/desafios/${detail.slug}`;

async function openWorkspace() {
  const result = renderApp(PATH);
  // Rota e editor são carregados sob demanda: sob carga (suíte inteira em paralelo) pode passar de 1 s.
  const editor = await screen.findByRole('textbox', { name: 'Editor de código' }, { timeout: 5000 });
  return { ...result, editor: editor as HTMLTextAreaElement };
}

describe('Workspace do desafio', () => {
  it('mostra a história separada do enunciado, exemplos em Python e o código inicial', async () => {
    const { editor } = await openWorkspace();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('A Coleção de Photocards');
    expect(screen.getByRole('complementary', { name: 'História' })).toHaveTextContent('RM organiza a coleção');
    expect(screen.getByText(/owned = \[1, 3\], n = 3/)).toBeInTheDocument();
    expect(editor.value).toBe(detail.starterCode.python);
    expect(screen.getByRole('combobox', { name: 'Linguagem' })).toHaveDisplayValue('Python 3');
  });

  it('Executar envia o código e mostra cada exemplo', async () => {
    let body: unknown;
    server.use(
      http.post(`${API}/submissions/run`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(runAccepted);
      }),
    );
    await openWorkspace();
    await userEvent.click(screen.getByRole('button', { name: /executar/i }));
    const results = screen.getByRole('region', { name: 'Resultados' });
    expect(await within(results).findByText('Aceito')).toBeInTheDocument();
    expect(within(results).getByText('2 / 2 exemplos')).toBeInTheDocument();
    expect(within(results).getAllByRole('tab')).toHaveLength(2);
    expect(within(results).getByText('owned = [1, 3], n = 3')).toBeInTheDocument();
    expect(body).toEqual({ challengeId: detail.id, language: 'python', sourceCode: detail.starterCode.python });
  });

  it('resolver de novo não repete a comemoração completa', async () => {
    server.use(
      http.post(`${API}/submissions/submit`, () =>
        HttpResponse.json({ ...submitAccepted, submission: { ...submitAccepted.submission, firstCompletion: false, celebration: null } }),
      ),
    );
    await openWorkspace();
    await userEvent.click(screen.getByRole('button', { name: /enviar/i }));
    const results = screen.getByRole('region', { name: 'Resultados' });
    expect(await within(results).findByRole('heading', { name: 'Aceito' })).toBeInTheDocument();
    expect(within(results).queryByText(/desafio concluído! seu progresso foi salvo/i)).not.toBeInTheDocument();
    expect(within(results).getByText(/aceito de novo|revisitar|de novo e com estilo/i)).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('Enviar com erro: resume os ocultos sem detalhes e encoraja', async () => {
    server.use(http.post(`${API}/submissions/submit`, () => HttpResponse.json(submitWrong)));
    await openWorkspace();
    await userEvent.click(screen.getByRole('button', { name: /enviar/i }));
    const results = screen.getByRole('region', { name: 'Resultados' });
    expect(await within(results).findByText('Resposta incorreta')).toBeInTheDocument();
    expect(within(results).getByText(/você está chegando perto/i)).toBeInTheDocument();
    expect(within(results).getByText('Ocultos: 1/2')).toBeInTheDocument();
  });

  it('Enviar aceito: confirma, mostra complexidade, abre a solução e recomenda o próximo', async () => {
    server.use(
      http.post(`${API}/submissions/submit`, () => HttpResponse.json(submitAccepted)),
      http.get(`${API}/challenges/${detail.slug}`, () =>
        HttpResponse.json({ ...detail, progress: submitAccepted.submission.progress, solution: submitAccepted.submission.solution }),
      ),
    );
    await openWorkspace();
    await userEvent.click(screen.getByRole('button', { name: /enviar/i }));

    // Primeira conclusão: comemoração completa com arte fan-made, mensagem do marco e conquista nova.
    const dialog = await screen.findByRole('dialog', { name: 'A Coleção de Photocards' });
    expect(within(dialog).getByRole('img', { name: /ilustração fan-made/i })).toBeInTheDocument();
    expect(within(dialog).getByText(/seu primeiro desafio!/i)).toBeInTheDocument();
    expect(within(dialog).getByText('1/5')).toBeInTheDocument();
    expect(within(dialog).getByText('Primeira Nota Roxa')).toBeInTheDocument();
    expect(within(dialog).getByText(/não são falas nem imagens do Jungkook/i)).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Continuar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    expect(await screen.findByText(/desafio concluído! seu progresso foi salvo/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /próximo: #3 o próximo/i })).toHaveAttribute('href', '/desafios/proximo');
    await userEvent.click(screen.getByRole('button', { name: /ver explicação da solução/i }));
    expect(await screen.findByText('Tempo: O(n)')).toBeInTheDocument();
  });

  it('sem o motor de execução: botões desabilitados e aviso honesto', async () => {
    server.use(
      http.get(`${API}/health`, () =>
        HttpResponse.json({ ...healthOk, checks: [{ name: 'database', status: 'up' }, { name: 'execution', status: 'not_configured', detail: 'Python WASI não instalado.' }] }),
      ),
    );
    await openWorkspace();
    expect(await screen.findByText(/execução indisponível/i)).toHaveTextContent('Python WASI não instalado.');
    expect(screen.getByRole('button', { name: /executar/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /enviar/i })).toBeDisabled();
  });

  it('falha do provedor: mensagem clara, código preservado e opção de tentar de novo', async () => {
    let calls = 0;
    server.use(
      http.post(`${API}/submissions/run`, () => {
        calls++;
        return calls === 1
          ? HttpResponse.json({ statusCode: 503, error: 'SERVICE_UNAVAILABLE', message: 'O ambiente de execução está sobrecarregado agora.', path: '', timestamp: '' }, { status: 503 })
          : HttpResponse.json(runAccepted);
      }),
    );
    const { editor } = await openWorkspace();
    await userEvent.clear(editor);
    await userEvent.type(editor, 'print(1)');
    await userEvent.click(screen.getByRole('button', { name: /executar/i }));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('sobrecarregado');
    expect(alert).toHaveTextContent('Isso não contou como tentativa');
    expect(editor.value).toBe('print(1)');
    await userEvent.click(within(alert).getByRole('button', { name: /tentar de novo/i }));
    expect(await screen.findByText('2 / 2 exemplos')).toBeInTheDocument();
  });

  it('salva o rascunho localmente na hora e no backend depois de uma pausa', async () => {
    const saved: unknown[] = [];
    server.use(
      http.put(`${API}/drafts/:id`, async ({ request }) => {
        const body = (await request.json()) as { language: string; sourceCode: string };
        saved.push(body);
        return HttpResponse.json({ challengeId: detail.id, ...body, updatedAt: new Date().toISOString() });
      }),
    );
    const { editor } = await openWorkspace();
    await userEvent.clear(editor);
    await userEvent.type(editor, 'x = 1');
    expect(JSON.parse(localStorage.getItem(`bts:draft:${detail.id}:python`)!).sourceCode).toBe('x = 1');
    await waitFor(() => expect(saved.at(-1)).toEqual({ language: 'python', sourceCode: 'x = 1' }), { timeout: 3000 });
    expect(await screen.findByText('Rascunho salvo')).toBeInTheDocument();
  });

  it('restaura o rascunho do backend ao abrir', async () => {
    server.use(
      http.get(`${API}/drafts/:id`, () =>
        HttpResponse.json({ draft: { challengeId: detail.id, language: 'python', sourceCode: 'def salvo(): pass', updatedAt: '2026-12-14T09:00:00.000Z' } }),
      ),
    );
    const { editor } = await openWorkspace();
    await waitFor(() => expect(editor.value).toBe('def salvo(): pass'));
  });

  it('usa a cópia local quando ela é mais nova que a do backend (edição offline) e reenvia', async () => {
    localStorage.setItem(`bts:draft:${detail.id}:python`, JSON.stringify({ sourceCode: 'offline = True', updatedAt: '2026-12-14T11:00:00.000Z' }));
    const saved: string[] = [];
    server.use(
      http.get(`${API}/drafts/:id`, () =>
        HttpResponse.json({ draft: { challengeId: detail.id, language: 'python', sourceCode: 'antigo', updatedAt: '2026-12-14T09:00:00.000Z' } }),
      ),
      http.put(`${API}/drafts/:id`, async ({ request }) => {
        const body = (await request.json()) as { sourceCode: string };
        saved.push(body.sourceCode);
        return HttpResponse.json({ challengeId: detail.id, language: 'python', sourceCode: body.sourceCode, updatedAt: new Date().toISOString() });
      }),
    );
    const { editor } = await openWorkspace();
    expect(editor.value).toBe('offline = True');
    await waitFor(() => expect(saved).toEqual(['offline = True']));
    expect(editor.value).toBe('offline = True');
  });

  it('resetar pede confirmação e volta ao código inicial', async () => {
    const { editor } = await openWorkspace();
    await userEvent.clear(editor);
    await userEvent.type(editor, 'bagunça');
    await userEvent.click(screen.getByRole('button', { name: /resetar código/i }));
    expect(editor.value).toBe('bagunça');
    await userEvent.click(screen.getByRole('button', { name: /confirmar: voltar ao código inicial/i }));
    expect(editor.value).toBe(detail.starterCode.python);
  });

  it('revela dicas uma por vez', async () => {
    server.use(http.post(`${API}/challenges/${detail.slug}/hints/0`, () => HttpResponse.json({ index: 0, text: 'Pense num **set**.' })));
    await openWorkspace();
    await userEvent.click(screen.getByRole('tab', { name: /dicas/i }));
    await userEvent.click(screen.getByRole('button', { name: /mostrar dica 1 de 3/i }));
    expect(await screen.findByText('set')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /mostrar dica 2 de 3/i })).toBeInTheDocument();
  });

  it('mantém a solução trancada antes do aceite', async () => {
    await openWorkspace();
    await userEvent.click(screen.getByRole('tab', { name: /solução/i }));
    expect(screen.getByText(/a explicação abre quando o desafio for aceito/i)).toBeInTheDocument();
  });

  it('desafio inexistente mostra 404 amigável', async () => {
    renderApp('/desafios/nao-existe');
    expect(await screen.findByRole('heading', { name: 'Desafio não encontrado' }, { timeout: 5000 })).toBeInTheDocument();
  });
});

describe('Histórico de submissões', () => {
  it('mostra o código de uma submissão antiga e carrega no editor', async () => {
    server.use(
      http.get(`${API}/challenges/:id/submissions`, () =>
        HttpResponse.json([
          { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', challengeId: detail.id, language: 'python', status: 'wrong_answer', passedTests: 3, totalTests: 4, executionTimeMs: 3, memoryKb: 9000, createdAt: '2026-12-14T10:00:00.000Z' },
        ]),
      ),
      http.get(`${API}/submissions/:id`, () =>
        HttpResponse.json({ id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', challengeId: detail.id, language: 'python', status: 'wrong_answer', passedTests: 3, totalTests: 4, executionTimeMs: 3, memoryKb: 9000, createdAt: '2026-12-14T10:00:00.000Z', sourceCode: 'def antiga(): return 1' }),
      ),
    );
    const { editor } = await openWorkspace();
    await userEvent.click(screen.getByRole('tab', { name: /submissões/i }));
    await userEvent.click(await screen.findByRole('button', { name: /resposta incorreta/i }));
    expect(await screen.findByText('def antiga(): return 1')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /carregar no editor/i }));
    expect(editor.value).toBe('def antiga(): return 1');
  });

  it('pedido repetido (429) mostra aviso de espera', async () => {
    server.use(
      http.post(`${API}/submissions/run`, () =>
        HttpResponse.json({ statusCode: 429, error: 'TOO_MANY_REQUESTS', message: 'Já existe uma execução sua em andamento. Espere ela terminar.', path: '', timestamp: '' }, { status: 429 }),
      ),
    );
    await openWorkspace();
    await userEvent.click(screen.getByRole('button', { name: /executar/i }));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Aguarde um instante');
    expect(alert).toHaveTextContent('execução sua em andamento');
  });
});
