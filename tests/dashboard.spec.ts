import { test, expect } from '@playwright/test';

test.describe('Dashboard do Usuário', () => {
  test.beforeEach(async ({ page }) => {
    // Login antes de cada teste
    await page.goto('/');
    await page.getByPlaceholder(/email/i).fill('admin@chipfacil.com');
    await page.getByPlaceholder(/senha/i).fill('admin123');
    await page.getByRole('button', { name: /entrar/i }).click();
    
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
  });

  test('deve exibir saldo do usuário', async ({ page }) => {
    await expect(page.getByText(/saldo disponível/i)).toBeVisible();
    await expect(page.getByText(/R\$/)).toBeVisible();
  });

  test('deve exibir botão de recarga', async ({ page }) => {
    await expect(page.getByRole('button', { name: /adicionar saldo/i })).toBeVisible();
  });

  test('deve exibir ativações recentes', async ({ page }) => {
    const activationsSection = page.getByText(/ativações recentes/i);
    await expect(activationsSection).toBeVisible();
  });

  test('deve navegar para página de serviços', async ({ page }) => {
    await page.getByRole('link', { name: /serviços/i }).click();
    await expect(page).toHaveURL(/\/services/, { timeout: 5000 });
  });

  test('deve navegar para histórico', async ({ page }) => {
    await page.getByRole('link', { name: /histórico/i }).click();
    await expect(page).toHaveURL(/\/history/, { timeout: 5000 });
  });

  test('deve navegar para perfil', async ({ page }) => {
    await page.getByRole('link', { name: /perfil/i }).click();
    await expect(page).toHaveURL(/\/profile/, { timeout: 5000 });
  });

  test('deve exibir modal de termos na primeira vez', async ({ page, context }) => {
    // Limpar storage para simular primeiro acesso
    await context.clearCookies();
    await page.evaluate(() => localStorage.clear());
    
    await page.reload();
    
    // Aguardar modal de termos
    await expect(page.getByText(/termos de uso/i)).toBeVisible({ timeout: 5000 });
  });
});
