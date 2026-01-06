import { test, expect } from '@playwright/test';

test.describe('Sistema de Recarga PIX', () => {
  test.beforeEach(async ({ page }) => {
    // Login
    await page.goto('/');
    await page.getByPlaceholder(/email/i).fill('admin@chipfacil.com');
    await page.getByPlaceholder(/senha/i).fill('admin123');
    await page.getByRole('button', { name: /entrar/i }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
    
    // Ir para página de recarga
    await page.goto('/recharge');
  });

  test('deve exibir página de recarga', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /adicionar saldo/i })).toBeVisible();
  });

  test('deve exibir valores pré-definidos', async ({ page }) => {
    await expect(page.getByText(/R\$ 10/)).toBeVisible();
    await expect(page.getByText(/R\$ 20/)).toBeVisible();
    await expect(page.getByText(/R\$ 50/)).toBeVisible();
    await expect(page.getByText(/R\$ 100/)).toBeVisible();
  });

  test('deve permitir valor customizado', async ({ page }) => {
    const customInput = page.getByPlaceholder(/digite o valor/i);
    await expect(customInput).toBeVisible();
    
    await customInput.fill('75');
    await expect(customInput).toHaveValue('75');
  });

  test('deve validar valor mínimo', async ({ page }) => {
    const customInput = page.getByPlaceholder(/digite o valor/i);
    await customInput.fill('5');
    
    await page.getByRole('button', { name: /gerar pix/i }).click();
    
    await expect(page.getByText(/valor mínimo/i)).toBeVisible({ timeout: 5000 });
  });

  test('deve gerar QR Code PIX', async ({ page }) => {
    // Selecionar valor
    await page.getByText(/^R\$ 10$/).click();
    
    // Gerar PIX
    await page.getByRole('button', { name: /gerar pix/i }).click();
    
    // Aguardar QR Code
    await expect(page.getByText(/pix gerado com sucesso/i)).toBeVisible({ timeout: 10000 });
    await expect(page.locator('canvas')).toBeVisible();
  });

  test('deve permitir copiar código PIX', async ({ page }) => {
    await page.getByText(/^R\$ 10$/).click();
    await page.getByRole('button', { name: /gerar pix/i }).click();
    
    await expect(page.getByText(/pix gerado com sucesso/i)).toBeVisible({ timeout: 10000 });
    
    const copyButton = page.getByRole('button', { name: /copiar código/i });
    await expect(copyButton).toBeVisible();
    await copyButton.click();
    
    await expect(page.getByText(/código copiado/i)).toBeVisible({ timeout: 3000 });
  });
});
