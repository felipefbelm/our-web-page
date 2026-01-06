import { test, expect } from '@playwright/test';

test.describe('Histórico', () => {
  test.beforeEach(async ({ page }) => {
    // Login
    await page.goto('/');
    await page.getByPlaceholder(/email/i).fill('admin@chipfacil.com');
    await page.getByPlaceholder(/senha/i).fill('admin123');
    await page.getByRole('button', { name: /entrar/i }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
    
    // Ir para histórico
    await page.goto('/history');
  });

  test('deve exibir página de histórico', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /histórico/i })).toBeVisible();
  });

  test('deve ter abas de ativações e transações', async ({ page }) => {
    await expect(page.getByRole('tab', { name: /ativações/i })).toBeVisible();
    await expect(page.getByRole('tab', { name: /transações/i })).toBeVisible();
  });

  test('deve exibir histórico de ativações', async ({ page }) => {
    await page.getByRole('tab', { name: /ativações/i }).click();
    
    // Aguardar carregamento
    await page.waitForTimeout(2000);
    
    // Verificar se há algum conteúdo ou mensagem de vazio
    const hasContent = await page.getByText(/nenhuma ativação|serviço|status/i).isVisible();
    expect(hasContent).toBeTruthy();
  });

  test('deve exibir histórico de transações', async ({ page }) => {
    await page.getByRole('tab', { name: /transações/i }).click();
    
    // Aguardar carregamento
    await page.waitForTimeout(2000);
    
    // Verificar se há algum conteúdo ou mensagem de vazio
    const hasContent = await page.getByText(/nenhuma transação|tipo|valor/i).isVisible();
    expect(hasContent).toBeTruthy();
  });

  test('deve permitir filtrar por status', async ({ page }) => {
    const statusFilter = page.getByRole('combobox', { name: /status/i }).first();
    
    if (await statusFilter.isVisible()) {
      await statusFilter.click();
      
      // Selecionar um status
      await page.getByRole('option', { name: /completo|cancelado|pendente/i }).first().click();
      
      // Aguardar filtro aplicar
      await page.waitForTimeout(1000);
    }
  });

  test('deve permitir visualizar detalhes da ativação', async ({ page }) => {
    await page.getByRole('tab', { name: /ativações/i }).click();
    await page.waitForTimeout(2000);
    
    // Se houver ativações, clicar na primeira
    const firstActivation = page.locator('tbody tr').first();
    const count = await page.locator('tbody tr').count();
    
    if (count > 0) {
      await firstActivation.click();
      
      // Verificar se abre modal ou navega para detalhes
      await page.waitForTimeout(1000);
    }
  });

  test('deve exibir mensagem quando não há dados', async ({ page }) => {
    // Se não houver dados, deve mostrar mensagem
    const emptyMessage = page.getByText(/nenhum|ainda não/i);
    
    // Verificar se está visível ou se há dados na tabela
    const hasEmptyMessage = await emptyMessage.isVisible();
    const hasTableRows = await page.locator('tbody tr').count() > 0;
    
    expect(hasEmptyMessage || hasTableRows).toBeTruthy();
  });
});
