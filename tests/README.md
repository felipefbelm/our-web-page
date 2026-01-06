# Testes Automatizados com Playwright

## 📦 Instalação

```bash
npm install
npx playwright install
```

## 🚀 Executar Testes

### Executar todos os testes
```bash
npx playwright test
```

### Executar testes em modo UI (recomendado)
```bash
npx playwright test --ui
```

### Executar testes em modo debug
```bash
npx playwright test --debug
```

### Executar testes específicos
```bash
# Por arquivo
npx playwright test tests/auth.spec.ts

# Por nome do teste
npx playwright test -g "deve validar email inválido"
```

### Executar apenas em um navegador
```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

### Executar em modo headed (ver o navegador)
```bash
npx playwright test --headed
```

## 📊 Relatórios

### Ver relatório HTML
```bash
npx playwright show-report
```

### Gerar trace para debug
```bash
npx playwright test --trace on
```

## 📁 Estrutura de Testes

- `tests/auth.spec.ts` - Testes de autenticação (login, cadastro, logout)
- `tests/dashboard.spec.ts` - Testes do dashboard do usuário
- `tests/recharge.spec.ts` - Testes do sistema de recarga PIX
- `tests/services.spec.ts` - Testes de serviços e ativações
- `tests/profile.spec.ts` - Testes do perfil do usuário
- `tests/history.spec.ts` - Testes do histórico
- `tests/admin.spec.ts` - Testes do painel administrativo
- `tests/responsive.spec.ts` - Testes de responsividade

## 🔧 Configuração

A configuração está em `playwright.config.ts` e inclui:

- **Navegadores**: Chromium, Firefox, WebKit, Mobile Chrome
- **Base URL**: http://localhost:8080
- **Screenshots**: Apenas em falhas
- **Traces**: Apenas em retry
- **Retries**: 2x em CI, 0x em dev
- **Relatório**: HTML

## 📝 Cobertura de Testes

### ✅ Autenticação
- [x] Validação de email e senha
- [x] Cadastro com confirmação de senha
- [x] Login e logout
- [x] Recuperação de senha
- [x] Proteção de rotas

### ✅ Dashboard
- [x] Exibição de saldo
- [x] Ativações recentes
- [x] Navegação entre páginas
- [x] Modal de termos

### ✅ Recarga PIX
- [x] Valores pré-definidos
- [x] Valor customizado
- [x] Validação de valor mínimo
- [x] Geração de QR Code
- [x] Copiar código PIX

### ✅ Serviços
- [x] Listagem de serviços
- [x] Busca de serviços
- [x] Filtro por país
- [x] Detalhes do serviço
- [x] Validação de saldo

### ✅ Perfil
- [x] Informações do usuário
- [x] Estatísticas
- [x] Link de indicação
- [x] Atualizar dados
- [x] Alterar senha

### ✅ Histórico
- [x] Histórico de ativações
- [x] Histórico de transações
- [x] Filtros
- [x] Detalhes

### ✅ Admin
- [x] Dashboard administrativo
- [x] Gestão de usuários
- [x] Gestão de ativações
- [x] Gestão de transações
- [x] Gestão de serviços
- [x] Configurações
- [x] Broadcasts
- [x] Anti-spam

### ✅ Responsividade
- [x] Mobile (375px)
- [x] Tablet (768px)
- [x] Desktop (1920px)

## 🐛 Debugging

### Para debugar um teste específico:
```bash
npx playwright test tests/auth.spec.ts --debug
```

### Para ver screenshots de falhas:
```bash
npx playwright show-report
```

### Para gerar trace completo:
```bash
npx playwright test --trace on
npx playwright show-trace trace.zip
```

## 📦 CI/CD

Para executar em CI:
```bash
npx playwright test --reporter=github
```

## 🎯 Próximos Passos

1. ✅ Configurar Playwright
2. ✅ Criar testes de autenticação
3. ✅ Criar testes de funcionalidades principais
4. ✅ Criar testes de admin
5. ✅ Criar testes de responsividade
6. ⏳ Adicionar testes de performance
7. ⏳ Adicionar testes de acessibilidade
8. ⏳ Integrar com CI/CD
9. ⏳ Adicionar code coverage

## 📚 Recursos

- [Documentação Playwright](https://playwright.dev/)
- [Best Practices](https://playwright.dev/docs/best-practices)
- [Debugging](https://playwright.dev/docs/debug)
