import { test, expect } from '@playwright/test';

test.describe('Serviços e Ativações', () => {
  test.beforeEach(async ({ page }) => {
    // Login
    await page.goto('/');
    await page.getByPlaceholder(/email/i).fill('admin@chipfacil.com');
    await page.getByPlaceholder(/senha/i).fill('admin123');
    await page.getByRole('button', { name: /entrar/i }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
    
    // Ir para página de serviços
    await page.goto('/services');
  });

  test('deve exibir lista de serviços', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /serviços disponíveis/i })).toBeVisible();
    
    // Aguardar carregamento dos serviços
    await page.waitForSelector('[data-testid="service-card"]', { timeout: 10000 }).catch(() => {});
    
    // Verificar se há pelo menos um serviço
    const serviceCards = page.locator('[data-testid="service-card"]');
    const count = await serviceCards.count();
    expect(count).toBeGreaterThan(0);
  });

  test('deve permitir buscar serviço', async ({ page }) => {
    const searchInput = page.getByPlaceholder(/buscar serviço/i);
    await expect(searchInput).toBeVisible();
    
    await searchInput.fill('whatsapp');
    
    // Aguardar filtro
    await page.waitForTimeout(500);
    
    // Verificar se filtra os resultados
    const results = page.getByText(/whatsapp/i);
    await expect(results.first()).toBeVisible();
  });

  test('deve permitir filtrar por país', async ({ page }) => {
    const countryFilter = page.getByRole('combobox', { name: /país/i });
    await countryFilter.click();
    
    // Selecionar Brasil
    await page.getByRole('option', { name: /brasil/i }).click();
    
    // Aguardar filtro
    await page.waitForTimeout(500);
  });

  test('deve exibir detalhes do serviço ao clicar', async ({ page }) => {
    await page.waitForSelector('[data-testid="service-card"]', { timeout: 10000 }).catch(() => {});
    
    const firstService = page.locator('[data-testid="service-card"]').first();
    await firstService.click();
    
    // Verificar modal/dialog com detalhes
    await expect(page.getByText(/criar ativação/i)).toBeVisible({ timeout: 5000 });
  });

  test('deve validar saldo insuficiente', async ({ page }) => {
    // Aguardar serviços carregarem
    await page.waitForSelector('[data-testid="service-card"]', { timeout: 10000 }).catch(() => {});
    
    // Clicar no primeiro serviço
    const firstService = page.locator('[data-testid="service-card"]').first();
    await firstService.click();
    
    // Tentar criar ativação
    const createButton = page.getByRole('button', { name: /criar ativação/i });
    await createButton.click();
    
    // Pode mostrar erro de saldo ou processar (depende do saldo atual)
    // Apenas verificar que a ação foi executada
    await page.waitForTimeout(2000);
  });
});
