# Guia de Configuração do Webhook do Telegram

## 1. Configurar o Token do Bot ✅

O token já foi atualizado:
```
7975900410:AAGIq9JbttGT5AcZz4_kik9Gfi7U9jcds1s
```

## 2. Configurar o Webhook Automaticamente

Execute a edge function `setup-telegram-webhook` para configurar o webhook automaticamente:

### Via cURL:
```bash
curl -X POST https://ozkbpkobuihzfyxkqfup.supabase.co/functions/v1/setup-telegram-webhook \
  -H "Content-Type: application/json" \
  -d '{"domain": "https://chipfacilbot.com.br"}'
```

### Via JavaScript (no console do navegador ou app):
```javascript
const response = await fetch('https://ozkbpkobuihzfyxkqfup.supabase.co/functions/v1/setup-telegram-webhook', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ domain: 'https://chipfacilbot.com.br' })
});

const result = await response.json();
console.log(result);
```

## 3. O que o Script Faz

A função `setup-telegram-webhook` automaticamente:
- ✅ Configura o webhook do Telegram para: `https://ozkbpkobuihzfyxkqfup.supabase.co/functions/v1/telegram-webhook`
- ✅ Define comandos do bot: `/start` e `/help`
- ✅ Limpa atualizações pendentes
- ✅ Retorna informações sobre o webhook configurado

## 4. Configurar o Menu Button no @BotFather

**IMPORTANTE:** Você ainda precisa configurar o botão do menu manualmente no @BotFather:

1. Abra [@BotFather](https://t.me/BotFather) no Telegram
2. Digite: `/setmenubutton`
3. Selecione seu bot
4. Digite o texto do botão: `🚀 Abrir ChipFácil`
5. Digite a URL: `https://chipfacilbot.com.br`

## 5. Verificar a Configuração

### Verificar Webhook:
```bash
curl https://api.telegram.org/bot7975900410:AAGIq9JbttGT5AcZz4_kik9Gfi7U9jcds1s/getWebhookInfo
```

Resposta esperada:
```json
{
  "ok": true,
  "result": {
    "url": "https://ozkbpkobuihzfyxkqfup.supabase.co/functions/v1/telegram-webhook",
    "has_custom_certificate": false,
    "pending_update_count": 0
  }
}
```

## 6. Testar o Bot

1. Abra o bot no Telegram
2. Clique no botão do menu (deve mostrar "🚀 Abrir ChipFácil")
3. O miniapp deve abrir em: `https://chipfacilbot.com.br`
4. O usuário deve ser autenticado automaticamente
5. Deve ser redirecionado para `/dashboard`

## 7. Configurar Domínio no Lovable

1. Vá em **Settings → Domains**
2. Adicione:
   - `chipfacilbot.com.br`
   - `www.chipfacilbot.com.br`
3. Configure os registros DNS:
   - **A Record** (@): `185.158.133.1`
   - **A Record** (www): `185.158.133.1`
   - **TXT Record** (_lovable): valor fornecido pelo Lovable

## 8. Configurar Redirect URLs

1. Vá em **Cloud → Authentication**
2. Adicione as seguintes URLs:
   - `https://chipfacilbot.com.br`
   - `https://www.chipfacilbot.com.br`
   - `https://chipfacilbot.com.br/**`
   - `https://www.chipfacilbot.com.br/**`
   - `https://ozkbpkobuihzfyxkqfup.lovable.app/**` (manter para staging)

## 9. Fluxo Completo

```
1. Usuário abre o bot no Telegram
   ↓
2. Clica no botão do menu "🚀 Abrir ChipFácil"
   ↓
3. Telegram abre: https://chipfacilbot.com.br
   ↓
4. App detecta que está no Telegram (via window.Telegram.WebApp.initData)
   ↓
5. Chama edge function telegram-auth com initData
   ↓
6. Backend valida e autentica usuário
   ↓
7. App redireciona para /dashboard
   ↓
8. Usuário já está logado e pode usar o app
```

## 10. Troubleshooting

### Webhook não está recebendo mensagens:
```bash
# Verificar webhook
curl https://api.telegram.org/bot7975900410:AAGIq9JbttGT5AcZz4_kik9Gfi7U9jcds1s/getWebhookInfo

# Reconfigurar webhook
curl -X POST https://ozkbpkobuihzfyxkqfup.supabase.co/functions/v1/setup-telegram-webhook
```

### MiniApp não abre:
- Verifique se o domínio está ativo no Lovable
- Confirme a URL no @BotFather com `/setmenubutton`
- Teste se o site abre normalmente no navegador

### Autenticação falha:
- Verifique logs da edge function `telegram-auth`
- Confirme que o TELEGRAM_BOT_TOKEN está correto
- Verifique se as redirect URLs estão configuradas

## URLs Importantes

- **Domínio Principal:** https://chipfacilbot.com.br
- **Staging:** https://ozkbpkobuihzfyxkqfup.lovable.app
- **Webhook:** https://ozkbpkobuihzfyxkqfup.supabase.co/functions/v1/telegram-webhook
- **Auth:** https://ozkbpkobuihzfyxkqfup.supabase.co/functions/v1/telegram-auth
