import { test, expect } from '@playwright/test';

test.describe('Painel Administrativo', () => {
  test.beforeEach(async ({ page }) => {
    // Login como admin
    await page.goto('/');
    await page.getByPlaceholder(/email/i).fill('admin@chipfacil.com');
    await page.getByPlaceholder(/senha/i).fill('admin123');
    await page.getByRole('button', { name: /entrar/i }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
  });

  test('deve permitir acesso ao painel admin', async ({ page }) => {
    await page.goto('/admin/dashboard');
    
    await expect(page.getByRole('heading', { name: /dashboard administrativo/i })).toBeVisible({ timeout: 10000 });
  });

  test('deve exibir métricas gerais', async ({ page }) => {
    await page.goto('/admin/dashboard');
    
    await expect(page.getByText(/total de usuários/i)).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/ativações/i)).toBeVisible();
    await expect(page.getByText(/receita/i)).toBeVisible();
  });

  test('deve navegar para gestão de usuários', async ({ page }) => {
    await page.goto('/admin/users');
    
    await expect(page.getByRole('heading', { name: /usuários/i })).toBeVisible({ timeout: 10000 });
  });

  test('deve listar usuários', async ({ page }) => {
    await page.goto('/admin/users');
    
    // Aguardar tabela carregar
    await page.waitForSelector('table', { timeout: 10000 }).catch(() => {});
    
    // Verificar se há pelo menos uma linha na tabela
    const rows = page.locator('tbody tr');
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);
  });

  test('deve navegar para gestão de ativações', async ({ page }) => {
    await page.goto('/admin/activations');
    
    await expect(page.getByRole('heading', { name: /ativações/i })).toBeVisible({ timeout: 10000 });
  });

  test('deve navegar para gestão de transações', async ({ page }) => {
    await page.goto('/admin/transactions');
    
    await expect(page.getByRole('heading', { name: /transações/i })).toBeVisible({ timeout: 10000 });
  });

  test('deve navegar para gestão de serviços', async ({ page }) => {
    await page.goto('/admin/services');
    
    await expect(page.getByRole('heading', { name: /serviços/i })).toBeVisible({ timeout: 10000 });
  });

  test('deve navegar para configurações', async ({ page }) => {
    await page.goto('/admin/settings');
    
    await expect(page.getByRole('heading', { name: /configurações/i })).toBeVisible({ timeout: 10000 });
  });

  test('deve navegar para broadcasts', async ({ page }) => {
    await page.goto('/admin/broadcasts');
    
    await expect(page.getByRole('heading', { name: /broadcasts/i })).toBeVisible({ timeout: 10000 });
  });

  test('deve navegar para anti-spam', async ({ page }) => {
    await page.goto('/admin/anti-spam');
    
    await expect(page.getByRole('heading', { name: /anti-spam/i })).toBeVisible({ timeout: 10000 });
  });

  test('deve bloquear acesso de não-admin', async ({ page, context }) => {
    // Logout
    await page.getByRole('button', { name: /sair/i }).click();
    
    // Login como usuário comum (se existir)
    await page.getByPlaceholder(/email/i).fill('user@example.com');
    await page.getByPlaceholder(/senha/i).fill('password123');
    await page.getByRole('button', { name: /entrar/i }).click();
    
    // Tentar acessar admin
    await page.goto('/admin/dashboard');
    
    // Deve redirecionar ou mostrar erro
    await expect(page).not.toHaveURL(/\/admin/, { timeout: 5000 });
  });
});
