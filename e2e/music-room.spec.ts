import { expect, test } from '@playwright/test';

/**
 * Sala de Música (PRD §10) com a API real e o DUPLO DE TESTE da YouTube Data API (e2e-stack):
 * configurar a chave pela interface → buscar → favoritar → persistir → limite visível.
 */
const KEY = 'AIzaSyTESTE_valid_key_0000000000000000';

test('configurar a chave, buscar e favoritar @desktop', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));

  // Sem chave: a Sala aponta para a configuração.
  await page.goto('/musica');
  await expect(page.getByRole('link', { name: 'Configurar chave' })).toBeVisible();
  await page.getByRole('link', { name: 'Configurar chave' }).click();
  await expect(page).toHaveURL(/\/perfil#integracoes$/);

  // Chave recusada pelo "Google" e depois aceita.
  const input = page.getByLabel('Chave da YouTube Data API v3');
  await input.fill('AIzaSyTESTE_invalid_key_000000000000000');
  await page.getByRole('button', { name: 'Verificar e salvar' }).click();
  await expect(page.getByRole('alert')).toContainText('recusada pelo Google');
  await input.fill(KEY);
  await page.getByRole('button', { name: 'Verificar e salvar' }).click();
  await expect(page.getByText('Busca do YouTube ativada')).toBeVisible();
  await expect(page.getByText('••••0000')).toBeVisible();
  await expect(page.locator('body')).not.toContainText(KEY);
  await page.screenshot({ path: 'test-results/screens/07-youtube-settings.png', fullPage: true });

  // Busca dentro da plataforma, contando o uso.
  await page.goto('/musica');
  await expect(page.getByText(/0 de 80 pesquisas usadas hoje/)).toBeVisible();
  await page.getByRole('searchbox').fill('spring day');
  await page.getByRole('button', { name: 'Buscar' }).click();
  const results = page.getByRole('region', { name: 'Resultados da busca' });
  await expect(results.getByRole('listitem')).toHaveCount(3);
  await expect(results).toContainText("BTS spring day 'Teste' #1 & mais");
  await expect(page.getByText(/1 de 80 pesquisas usadas hoje/)).toBeVisible();

  await results.getByRole('button', { name: /^Favoritar BTS spring day 'Teste' #1/ }).click();
  await expect(page.getByRole('list', { name: 'Músicas favoritas' }).getByRole('listitem')).toHaveCount(1);
  await page.screenshot({ path: 'test-results/screens/08-music-room.png', fullPage: true });

  // Persistência no servidor.
  await page.reload();
  await expect(page.getByRole('list', { name: 'Músicas favoritas' })).toContainText("BTS spring day 'Teste' #1 & mais");
  await expect(page.getByText(/1 de 80 pesquisas usadas hoje/)).toBeVisible();

  expect(errors).toEqual([]);
});

test('Sala de Música no celular @mobile', async ({ page }) => {
  await page.goto('/musica');
  await expect(page.getByRole('heading', { name: 'Trilha sonora para codar' })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await page.screenshot({ path: 'test-results/screens/09-music-mobile.png', fullPage: true });
});
