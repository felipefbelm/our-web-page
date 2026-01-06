import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface EmailData {
  token: string;
  token_hash: string;
  redirect_to: string;
  email_action_type: string;
  site_url: string;
  token_new?: string;
  token_hash_new?: string;
}

interface WebhookPayload {
  user: {
    id: string;
    email: string;
    email_confirmed_at?: string;
  };
  email_data: EmailData;
}

function getEmailTemplate(type: string, token: string, confirmUrl: string): string {
  const baseStyles = `
    <style>
      body {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        line-height: 1.6;
        color: #1A2433;
        max-width: 600px;
        margin: 0 auto;
        padding: 20px;
        background-color: #f5f5f5;
      }
      .container {
        background: white;
        border-radius: 12px;
        padding: 40px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      }
      .header {
        text-align: center;
        margin-bottom: 30px;
      }
      .logo {
        font-size: 32px;
        font-weight: bold;
        color: #4B9DD2;
        margin-bottom: 10px;
      }
      h1 {
        color: #1A2433;
        font-size: 24px;
        margin: 0 0 20px 0;
      }
      .text {
        color: #4A5568;
        margin: 16px 0;
      }
      .button {
        display: inline-block;
        background: #4B9DD2;
        color: white !important;
        text-decoration: none;
        padding: 14px 32px;
        border-radius: 8px;
        font-weight: 600;
        margin: 24px 0;
        font-size: 16px;
      }
      .button:hover {
        background: #3A8BC2;
      }
      .warning {
        background: #FFF3CD;
        border-left: 4px solid #FFC107;
        padding: 16px;
        margin: 24px 0;
        border-radius: 4px;
      }
      .features {
        background: #F7FAFC;
        padding: 20px;
        border-radius: 8px;
        margin: 24px 0;
      }
      .feature {
        padding: 8px 0;
        color: #4A5568;
      }
      .footer {
        text-align: center;
        margin-top: 30px;
        padding-top: 20px;
        border-top: 1px solid #E2E8F0;
        color: #718096;
        font-size: 14px;
      }
      .link {
        color: #4B9DD2;
        text-decoration: none;
        word-break: break-all;
      }
    </style>
  `;

  if (type === 'recovery') {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        ${baseStyles}
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">🤖 ChipFacilBot</div>
            <h1>Recuperação de Senha</h1>
          </div>
          
          <p class="text">Olá! Recebemos sua solicitação para redefinir a senha da sua conta.</p>
          
          <p class="text">Clique no botão abaixo para criar uma nova senha:</p>
          
          <div style="text-align: center;">
            <a href="${confirmUrl}" class="button">🔑 Redefinir Senha</a>
          </div>

          <div class="warning">
            <strong>⚠️ Importante:</strong> Este link expira em 1 hora por segurança. Se você não solicitou esta recuperação, ignore este email - sua senha permanecerá inalterada.
          </div>

          <p class="text" style="font-size: 13px; color: #718096;">
            Se o botão não funcionar, copie e cole este link no seu navegador:<br>
            <a href="${confirmUrl}" class="link">${confirmUrl}</a>
          </p>

          <div class="footer">
            <p>© 2025 ChipFacilBot - SMS Temporários</p>
            <p>Este é um email automático, por favor não responda.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  if (type === 'signup') {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        ${baseStyles}
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">🤖 ChipFacilBot</div>
            <h1>Bem-vindo ao ChipFacilBot! 🎉</h1>
          </div>
          
          <p class="text">Obrigado por se cadastrar! Para começar a usar nossos serviços de SMS temporários, confirme seu email clicando no botão abaixo:</p>
          
          <div style="text-align: center;">
            <a href="${confirmUrl}" class="button">✉️ Confirmar Email</a>
          </div>

          <div class="features">
            <p style="margin: 0 0 12px 0; font-weight: bold; color: #1A2433;">🚀 O que você pode fazer:</p>
            <div class="feature">📲 Receber SMS temporários de diversos serviços</div>
            <div class="feature">🔒 Proteger sua privacidade</div>
            <div class="feature">⚡ Ativação instantânea</div>
            <div class="feature">💰 Recargas rápidas e seguras</div>
          </div>

          <div class="warning">
            <strong>🔐 Segurança:</strong> Este link de confirmação é único e pessoal. Não compartilhe com ninguém.
          </div>

          <p class="text" style="font-size: 13px; color: #718096;">
            Se o botão não funcionar, copie e cole este link no seu navegador:<br>
            <a href="${confirmUrl}" class="link">${confirmUrl}</a>
          </p>

          <div class="footer">
            <p>© 2025 ChipFacilBot - SMS Temporários</p>
            <p>Este é um email automático, por favor não responda.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  if (type === 'magiclink') {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        ${baseStyles}
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">🤖 ChipFacilBot</div>
            <h1>Acesso à Conta</h1>
          </div>
          
          <p class="text">Recebemos sua solicitação para acessar sua conta ChipFacilBot.</p>
          
          <p class="text">Clique no botão abaixo para fazer login automaticamente:</p>
          
          <div style="text-align: center;">
            <a href="${confirmUrl}" class="button">🚀 Acessar Conta</a>
          </div>

          <div class="warning">
            <strong>⚠️ Segurança:</strong> Este link de acesso funciona apenas uma vez e expira em breve. Se você não solicitou este acesso, ignore este email.
          </div>

          <p class="text" style="font-size: 13px; color: #718096;">
            Se o botão não funcionar, copie e cole este link no seu navegador:<br>
            <a href="${confirmUrl}" class="link">${confirmUrl}</a>
          </p>

          <div class="footer">
            <p>© 2025 ChipFacilBot - SMS Temporários</p>
            <p>Este é um email automático, por favor não responda.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  return '';
}

serve(async (req: Request) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const payload: WebhookPayload = await req.json();
    console.log('Received webhook payload:', JSON.stringify(payload, null, 2));

    const { user, email_data } = payload;
    
    if (!user?.email || !email_data) {
      console.error('Missing required data in payload');
      return new Response(
        JSON.stringify({ error: 'Missing required data' }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Build confirmation URL
    const token = email_data.token_hash;
    const redirectTo = email_data.redirect_to || email_data.site_url;
    const type = email_data.email_action_type;
    
    // Construct Supabase confirmation URL
    const confirmUrl = `${email_data.site_url}/auth/v1/verify?token=${token}&type=${type}&redirect_to=${encodeURIComponent(redirectTo)}`;
    
    console.log('Email type:', type);
    console.log('Confirmation URL:', confirmUrl);

    // Get appropriate email template
    const htmlContent = getEmailTemplate(type, token, confirmUrl);
    
    if (!htmlContent) {
      console.error('Unknown email type:', type);
      return new Response(
        JSON.stringify({ error: 'Unknown email type' }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Determine email subject
    let subject = 'ChipFacilBot - Email de Autenticação';
    if (type === 'signup') {
      subject = '🎉 Bem-vindo ao ChipFacilBot - Confirme seu email';
    } else if (type === 'recovery') {
      subject = '🔑 Recuperação de Senha - ChipFacilBot';
    } else if (type === 'magiclink') {
      subject = '🚀 Acesso à sua conta - ChipFacilBot';
    }

    // Send email via Resend API
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "ChipFacilBot <onboarding@resend.dev>",
        to: [user.email],
        subject: subject,
        html: htmlContent,
      }),
    });

    if (!emailResponse.ok) {
      const errorData = await emailResponse.json();
      console.error('Resend API error:', errorData);
      throw new Error(`Resend API error: ${JSON.stringify(errorData)}`);
    }

    const emailData = await emailResponse.json();
    console.log('Email sent successfully:', emailData);

    return new Response(
      JSON.stringify({ success: true, messageId: emailData.id }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error('Error in send-auth-email function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
