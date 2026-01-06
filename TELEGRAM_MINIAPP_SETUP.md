# Configuração do Telegram Mini App

Este guia explica como configurar o Mini App do Telegram para o ChipFácilBot.

## 1. Pré-requisitos

- Bot criado no @BotFather
- Token do bot configurado nas secrets do Supabase (`TELEGRAM_BOT_TOKEN`)
- Domínio configurado: `https://chipfacilbot.com.br`

## 2. Configuração no @BotFather

### 2.1. Configurar Web App URL

Abra o @BotFather no Telegram e execute:

```
/setmenubutton
```

1. Selecione seu bot
2. Escolha "Edit menu button"
3. Digite o texto do botão: `Abrir ChipFácil`
4. Cole a URL do app: `https://chipfacilbot.com.br`

### 2.2. Configurar Comandos (Opcional)

```
/setcommands
```

Adicione os comandos:
```
start - Iniciar o bot e abrir o aplicativo
help - Obter ajuda
```

### 2.3. Verificar Domínio

```
/setdomain
```

1. Selecione seu bot
2. Cole o domínio: `chipfacilbot.com.br`

## 3. Configuração no Lovable

### 3.1. Configurar Domínio

1. Vá em **Settings → Domains**
2. Clique em **Connect Domain**
3. Adicione:
   - `chipfacilbot.com.br`
   - `www.chipfacilbot.com.br`
4. Configure os registros DNS conforme instruído
5. Aguarde a ativação (pode levar até 72h)

### 3.2. Configurar Redirect URLs

1. Vá em **Cloud → Authentication**
2. Em **Redirect URLs**, adicione:
   - `https://chipfacilbot.com.br`
   - `https://www.chipfacilbot.com.br`
   - `https://chipfacilbot.com.br/**`
   - `https://www.chipfacilbot.com.br/**`

## 4. Fluxo de Autenticação

O Mini App implementa autenticação automática:

1. **Detecção**: O app detecta quando está rodando dentro do Telegram via `window.Telegram.WebApp.initData`
2. **Autenticação Automática**: Se detectado, o app automaticamente:
   - Extrai os dados do usuário do Telegram
   - Chama a função `telegram-auth` no backend
   - Valida o `initData` usando o bot token
   - Cria/atualiza o perfil do usuário
   - Faz login automático
   - Redireciona para `/dashboard`

## 5. Componentes Principais

### TelegramWebAppInit
- Inicializa o WebApp do Telegram
- Expande o app para tela cheia
- Realiza autenticação automática

### useTelegramWebApp
- Hook que detecta se está no Telegram
- Fornece acesso ao objeto WebApp
- Retorna dados do usuário e initData

### telegram-auth (Edge Function)
- Valida o initData do Telegram
- Verifica a assinatura HMAC-SHA256
- Cria/atualiza perfil do usuário
- Retorna tokens de sessão

## 6. Testando o Mini App

1. **Abra o bot no Telegram**
2. **Clique no botão do menu** (deve mostrar "Abrir ChipFácil")
3. **Verifique se o app abre em tela cheia**
4. **Confirme o login automático**
5. **Verifique se é redirecionado para o dashboard**

## 7. Debugging

### Console Logs
O app loga informações úteis no console:
- `Telegram WebApp initialized` - WebApp configurado
- `Attempting Telegram authentication` - Tentando autenticar
- `Telegram authentication successful` - Sucesso

### Erros Comuns

**"initData validation failed"**
- Verifique se o `TELEGRAM_BOT_TOKEN` está correto
- Certifique-se de que o token corresponde ao bot usado

**"User stuck on loading"**
- Verifique logs do edge function `telegram-auth`
- Confirme que as redirect URLs estão configuradas

**"App não abre no Telegram"**
- Verifique se o domínio está ativo no Lovable
- Confirme a URL no @BotFather

## 8. Recursos Adicionais

- **Haptic Feedback**: Use `webApp.HapticFeedback.impactOccurred('light')`
- **Main Button**: Configure botões na barra inferior
- **Back Button**: Controle navegação customizada
- **Theme Colors**: Acesse cores do tema do Telegram

## 9. Segurança

✅ **Validação Server-Side**: Todo initData é validado no backend
✅ **HMAC-SHA256**: Assinatura verificada com bot token
✅ **RLS Policies**: Dados protegidos no banco
✅ **Auto Refresh Token**: Sessão mantida automaticamente
