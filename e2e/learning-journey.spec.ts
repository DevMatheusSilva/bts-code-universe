import { expect, test, type Page } from '@playwright/test';

/**
 * Jornada central (PRD §17): dashboard → desafio → editor Monaco real → Executar → Enviar errado →
 * Enviar certo → progresso persistido → rascunho restaurado após recarregar.
 * A API é a real e o código roda no Python WASI (ver apps/api/test/support/e2e-stack.ts).
 */

const SOLUTION = [
  'def remaining_stock(delivered: list[str], drunk: list[str]) -> dict[str, int]:',
  '    stock = {}',
  '    for flavor in delivered:',
  '        stock[flavor] = stock.get(flavor, 0) + 1',
  '    for flavor in drunk:',
  '        if stock.get(flavor, 0) > 0:',
  '            stock[flavor] -= 1',
  '    return {f: c for f, c in stock.items() if c > 0}',
  '',
].join('\n');

const WRONG = 'def remaining_stock(delivered, drunk):\n    return {}\n';

async function replaceCode(page: Page, code: string) {
  const editor = page.locator('.monaco-editor').first();
  await editor.click();
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.press('Delete');
  // Cola pela área de transferência, como a aprendiz faria (digitar dispararia a auto-indentação).
  await page.evaluate((text) => navigator.clipboard.writeText(text), code);
  await page.keyboard.press('ControlOrMeta+V');
}

test('jornada completa de aprendizagem', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: /bem-vinda de volta/i })).toBeVisible();
  await expect(page.getByText('0/100')).toBeVisible();
  await page.screenshot({ path: 'test-results/screens/01-dashboard.png', fullPage: true });

  await page.getByRole('link', { name: /começar/i }).click();
  await expect(page).toHaveURL(/\/desafios\/estoque-de-leite-de-banana$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Leite de Banana');
  await expect(page.locator('.monaco-editor')).toBeVisible();
  await expect(page.locator('.view-lines')).toContainText('def remaining_stock');
  await page.screenshot({ path: 'test-results/screens/02-workspace.png' });

  // Executar com o código inicial: falha nos exemplos, sem quebrar.
  await page.getByRole('button', { name: /executar/i }).click();
  const results = page.getByRole('region', { name: 'Resultados' });
  await expect(results.getByRole('heading', { name: 'Resposta incorreta' })).toBeVisible();

  // Enviar errado: tentativa registrada, ocultos resumidos.
  await replaceCode(page, WRONG);
  await page.getByRole('button', { name: /enviar/i }).click();
  await expect(results.getByText(/testes passaram|nenhum teste passou/i)).toBeVisible();
  await expect(results.getByText(/Ocultos:/)).toBeVisible();

  // Solução correta: Executar e depois Enviar.
  await replaceCode(page, SOLUTION);
  await expect(page.locator('.view-lines')).toContainText('stock.get(flavor, 0) + 1');
  await page.getByRole('button', { name: /executar/i }).click();
  await expect(results.getByRole('heading', { name: 'Aceito' })).toBeVisible();
  await expect(results.getByText(/exemplos passaram/)).toBeVisible();

  await page.getByRole('button', { name: /enviar/i }).click();

  // Primeira conclusão: comemoração completa (houve reprovação antes → Debugging Queen também).
  const party = page.getByRole('dialog', { name: /O Estoque de Leite de Banana/ });
  await expect(party).toBeVisible();
  await expect(party.getByText(/seu primeiro desafio!/i)).toBeVisible();
  await expect(party.getByText('Primeira Nota Roxa')).toBeVisible();
  await expect(party.getByText('Debugging Queen')).toBeVisible();
  await expect(party.getByText('1/5')).toBeVisible();
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'test-results/screens/03a-celebration.png' });
  await page.keyboard.press('Escape');
  await expect(party).toBeHidden();

  await expect(results.getByText(/desafio concluído! seu progresso foi salvo/i)).toBeVisible();
  await page.screenshot({ path: 'test-results/screens/03-accepted.png' });

  // Enviar de novo: só o feedback menor, sem comemoração completa.
  await page.getByRole('button', { name: /enviar/i }).click();
  await expect(results.getByText(/aceito de novo|revisitar|de novo e com estilo/i)).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await results.getByRole('button', { name: /ver explicação da solução/i }).click();
  await expect(page.getByText(/Tempo: O\(n \+ m\)/)).toBeVisible();

  // Rascunho e progresso persistem após recarregar.
  await page.waitForTimeout(1500);
  await page.reload();
  await expect(page.locator('.view-lines')).toContainText('stock.get(flavor, 0) + 1');
  await page.getByRole('tab', { name: /submissões/i }).click();
  await expect(page.getByRole('tabpanel').getByText('Aceito')).toHaveCount(2);

  await page.goto('/');
  await expect(page.getByText('1/100')).toBeVisible();
  await expect(page.getByRole('link', { name: /#1 O Estoque de Leite de Banana/ })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Conquistas recentes' })).toContainText('Primeira Nota Roxa');
  await page.goto('/conquistas');
  await expect(page.getByRole('region', { name: 'Desbloqueadas' }).getByRole('listitem')).toHaveCount(2);
  await page.screenshot({ path: 'test-results/screens/06-achievements.png', fullPage: true });
  await page.goto('/aprender');
  await expect(page.getByText('1/20')).toBeVisible();
  await page.screenshot({ path: 'test-results/screens/04-path.png', fullPage: true });

  expect(errors).toEqual([]);
});

test('workspace e dashboard no celular @mobile', async ({ page }) => {
  await page.goto('/desafios/colecao-de-photocards');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Photocards');
  await expect(page.locator('.monaco-editor')).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await page.screenshot({ path: 'test-results/screens/05-mobile-workspace.png', fullPage: true });
  await page.goto('/desafios');
  await expect(page.getByRole('list', { name: 'Desafios' }).getByRole('link')).toHaveCount(100);
  const listOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(listOverflow).toBeLessThanOrEqual(0);
  await page.screenshot({ path: 'test-results/screens/06-mobile-list.png' });
});
