import { test, expect } from '@playwright/test';

test.describe('Autenticação', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('deve exibir página de login', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /entrar/i })).toBeVisible();
    await expect(page.getByPlaceholder(/email/i)).toBeVisible();
    await expect(page.getByPlaceholder(/senha/i)).toBeVisible();
  });

  test('deve validar email inválido', async ({ page }) => {
    await page.getByPlaceholder(/email/i).fill('email-invalido');
    await page.getByPlaceholder(/senha/i).fill('123456');
    await page.getByRole('button', { name: /entrar/i }).click();
    
    // Aguardar mensagem de erro
    await expect(page.getByText(/email inválido/i)).toBeVisible({ timeout: 5000 });
  });

  test('deve validar senha curta no cadastro', async ({ page }) => {
    await page.getByRole('tab', { name: /cadastrar/i }).click();
    
    await page.getByPlaceholder(/nome completo/i).fill('Teste Usuário');
    await page.getByPlaceholder(/email/i).fill('teste@exemplo.com');
    await page.getByPlaceholder(/^senha$/i).fill('123');
    await page.getByPlaceholder(/confirmar senha/i).fill('123');
    
    await page.getByRole('button', { name: /criar conta/i }).click();
    
    // Validação HTML5 ou mensagem de erro
    const passwordInput = page.getByPlaceholder(/^senha$/i);
    const validationMessage = await passwordInput.evaluate((el: HTMLInputElement) => el.validationMessage);
    expect(validationMessage).toBeTruthy();
  });

  test('deve validar senhas não coincidem', async ({ page }) => {
    await page.getByRole('tab', { name: /cadastrar/i }).click();
    
    await page.getByPlaceholder(/nome completo/i).fill('Teste Usuário');
    await page.getByPlaceholder(/email/i).fill('teste@exemplo.com');
    await page.getByPlaceholder(/^senha$/i).fill('senha123');
    await page.getByPlaceholder(/confirmar senha/i).fill('senha456');
    
    await page.getByRole('button', { name: /criar conta/i }).click();
    
    await expect(page.getByText(/as senhas não coincidem/i)).toBeVisible({ timeout: 5000 });
  });

  test('deve redirecionar para dashboard após login bem-sucedido', async ({ page }) => {
    // Login com credenciais válidas
    await page.getByPlaceholder(/email/i).fill('admin@chipfacil.com');
    await page.getByPlaceholder(/senha/i).fill('admin123');
    await page.getByRole('button', { name: /entrar/i }).click();
    
    // Aguardar redirecionamento
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
  });

  test('deve permitir logout', async ({ page }) => {
    // Login
    await page.getByPlaceholder(/email/i).fill('admin@chipfacil.com');
    await page.getByPlaceholder(/senha/i).fill('admin123');
    await page.getByRole('button', { name: /entrar/i }).click();
    
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
    
    // Logout
    await page.getByRole('button', { name: /sair/i }).click();
    
    // Deve voltar para página de login
    await expect(page).toHaveURL(/\//, { timeout: 5000 });
  });

  test('deve proteger rotas sem autenticação', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Deve redirecionar para login
    await expect(page).toHaveURL(/\//, { timeout: 5000 });
  });

  test('deve exibir página de recuperação de senha', async ({ page }) => {
    await page.getByText(/esqueceu sua senha/i).click();
    
    await expect(page.getByRole('heading', { name: /recuperar senha/i })).toBeVisible();
    await expect(page.getByPlaceholder(/email/i)).toBeVisible();
  });
});
