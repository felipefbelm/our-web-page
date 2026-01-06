import { test, expect } from '@playwright/test';

test.describe('Perfil do Usuário', () => {
  test.beforeEach(async ({ page }) => {
    // Login
    await page.goto('/');
    await page.getByPlaceholder(/email/i).fill('admin@chipfacil.com');
    await page.getByPlaceholder(/senha/i).fill('admin123');
    await page.getByRole('button', { name: /entrar/i }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
    
    // Ir para perfil
    await page.goto('/profile');
  });

  test('deve exibir informações do perfil', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /meu perfil/i })).toBeVisible();
    await expect(page.getByText(/email/i)).toBeVisible();
  });

  test('deve exibir estatísticas', async ({ page }) => {
    await expect(page.getByText(/ativações completadas/i)).toBeVisible();
    await expect(page.getByText(/total gasto/i)).toBeVisible();
  });

  test('deve exibir link de indicação', async ({ page }) => {
    await expect(page.getByText(/link de indicação/i)).toBeVisible();
    
    const referralLink = page.locator('input[readonly]').filter({ hasText: /ref=/i });
    await expect(referralLink).toBeVisible();
  });

  test('deve permitir copiar link de indicação', async ({ page }) => {
    const copyButton = page.getByRole('button', { name: /copiar link/i });
    await expect(copyButton).toBeVisible();
    
    await copyButton.click();
    
    await expect(page.getByText(/link copiado/i)).toBeVisible({ timeout: 3000 });
  });

  test('deve permitir atualizar nome completo', async ({ page }) => {
    const nameInput = page.getByLabel(/nome completo/i);
    await expect(nameInput).toBeVisible();
    
    await nameInput.fill('Novo Nome Teste');
    
    const saveButton = page.getByRole('button', { name: /salvar alterações/i });
    await saveButton.click();
    
    await expect(page.getByText(/perfil atualizado/i)).toBeVisible({ timeout: 5000 });
  });

  test('deve validar alteração de senha', async ({ page }) => {
    // Abrir aba de segurança
    await page.getByRole('tab', { name: /segurança/i }).click();
    
    const currentPasswordInput = page.getByLabel(/senha atual/i);
    const newPasswordInput = page.getByLabel(/nova senha/i);
    const confirmPasswordInput = page.getByLabel(/confirmar nova senha/i);
    
    await currentPasswordInput.fill('senha-errada');
    await newPasswordInput.fill('nova-senha123');
    await confirmPasswordInput.fill('nova-senha123');
    
    const changePasswordButton = page.getByRole('button', { name: /alterar senha/i });
    await changePasswordButton.click();
    
    // Deve mostrar erro de senha incorreta
    await expect(page.getByText(/senha atual incorreta/i)).toBeVisible({ timeout: 5000 });
  });

  test('deve exibir ganhos com indicações', async ({ page }) => {
    await expect(page.getByText(/ganhos com indicações/i)).toBeVisible();
    await expect(page.getByText(/R\$/)).toBeVisible();
  });
});
