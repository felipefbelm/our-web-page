import { test, expect } from '@playwright/test';

test.describe('Responsividade', () => {
  const viewports = [
    { name: 'Mobile', width: 375, height: 667 },
    { name: 'Tablet', width: 768, height: 1024 },
    { name: 'Desktop', width: 1920, height: 1080 },
  ];

  for (const viewport of viewports) {
    test.describe(`${viewport.name} (${viewport.width}x${viewport.height})`, () => {
      test.beforeEach(async ({ page }) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
      });

      test('deve exibir página inicial corretamente', async ({ page }) => {
        await page.goto('/');
        
        await expect(page.getByRole('heading', { name: /entrar/i })).toBeVisible();
        await expect(page.getByPlaceholder(/email/i)).toBeVisible();
      });

      test('deve exibir dashboard corretamente após login', async ({ page }) => {
        await page.goto('/');
        await page.getByPlaceholder(/email/i).fill('admin@chipfacil.com');
        await page.getByPlaceholder(/senha/i).fill('admin123');
        await page.getByRole('button', { name: /entrar/i }).click();
        
        await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
        await expect(page.getByText(/saldo disponível/i)).toBeVisible();
      });

      test('deve exibir menu de navegação', async ({ page }) => {
        await page.goto('/');
        await page.getByPlaceholder(/email/i).fill('admin@chipfacil.com');
        await page.getByPlaceholder(/senha/i).fill('admin123');
        await page.getByRole('button', { name: /entrar/i }).click();
        
        await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
        
        // Em mobile, pode ter menu hambúrguer
        if (viewport.width < 768) {
          const menuButton = page.getByRole('button', { name: /menu/i });
          if (await menuButton.isVisible()) {
            await menuButton.click();
          }
        }
        
        // Verificar links de navegação
        await expect(page.getByRole('link', { name: /dashboard|serviços|histórico/i }).first()).toBeVisible();
      });

      test('deve permitir scroll em listas longas', async ({ page }) => {
        await page.goto('/');
        await page.getByPlaceholder(/email/i).fill('admin@chipfacil.com');
        await page.getByPlaceholder(/senha/i).fill('admin123');
        await page.getByRole('button', { name: /entrar/i }).click();
        
        await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
        
        // Ir para serviços
        await page.goto('/services');
        
        // Aguardar carregamento
        await page.waitForTimeout(2000);
        
        // Fazer scroll
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await page.waitForTimeout(500);
        
        // Voltar ao topo
        await page.evaluate(() => window.scrollTo(0, 0));
      });
    });
  }
});
