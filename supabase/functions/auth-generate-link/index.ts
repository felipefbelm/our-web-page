import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.81.1";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Generate pure HTML email templates
const getEmailTemplate = (type: string, confirmUrl: string, token: string): string => {
  const baseStyles = `
    body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif; background-color: #f5f5f5; }
    .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
    .header { background: linear-gradient(135deg, #4B9DD2 0%, #3a7ba8 100%); padding: 40px 20px; text-align: center; }
    .logo { color: #ffffff; font-size: 32px; font-weight: bold; margin: 0; }
    .content { padding: 40px 30px; }
    .title { color: #1A2433; font-size: 24px; font-weight: bold; margin: 0 0 20px 0; }
    .text { color: #4a5568; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0; }
    .button { display: inline-block; background: linear-gradient(135deg, #4B9DD2 0%, #3a7ba8 100%); color: #ffffff; text-decoration: none; padding: 16px 32px; border-radius: 8px; font-weight: bold; font-size: 16px; margin: 20px 0; }
    .button:hover { background: linear-gradient(135deg, #3a7ba8 0%, #2d5f85 100%); }
    .code-box { background-color: #f7fafc; border: 2px solid #4B9DD2; border-radius: 8px; padding: 20px; margin: 20px 0; text-align: center; }
    .code { font-family: 'Courier New', monospace; font-size: 24px; font-weight: bold; color: #1A2433; letter-spacing: 2px; }
    .features { background-color: #f7fafc; padding: 20px; border-radius: 8px; margin: 20px 0; }
    .feature { margin: 12px 0; color: #4a5568; font-size: 14px; }
    .footer { background-color: #1A2433; color: #a0aec0; padding: 30px; text-align: center; font-size: 14px; }
    .footer-link { color: #4B9DD2; text-decoration: none; }
    .warning { background-color: #fff5f5; border-left: 4px solid #fc8181; padding: 16px; margin: 20px 0; color: #742a2a; font-size: 14px; }
  `;

  if (type === 'recovery') {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Recuperação de Senha - ChipFacilBot</title>
  <style>${baseStyles}</style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 class="logo">🔐 CHIP FÁCIL BOT</h1>
    </div>
    <div class="content">
      <h2 class="title">Recuperação de Senha</h2>
      <p class="text">Olá!</p>
      <p class="text">Recebemos uma solicitação para redefinir a senha da sua conta. Clique no botão abaixo para criar uma nova senha:</p>
      
      <div style="text-align: center;">
        <a href="${confirmUrl}" class="button">🔑 Redefinir Senha</a>
      </div>

      <div class="warning">
        <strong>⚠️ Importante:</strong> Este link expira em 1 hora por segurança. Se você não solicitou esta recuperação, ignore este email - sua senha permanecerá inalterada.
      </div>

      <p class="text" style="font-size: 14px; color: #718096;">
        Se o botão não funcionar, copie e cole este link no seu navegador:<br>
        <a href="${confirmUrl}" style="color: #4B9DD2; word-break: break-all;">${confirmUrl}</a>
      </p>
    </div>
    <div class="footer">
      <p style="margin: 0 0 10px 0;"><strong>CHIP FÁCIL BOT</strong></p>
      <p style="margin: 0 0 10px 0;">Receba SMS temporários de forma fácil e segura</p>
      <p style="margin: 0; font-size: 12px; color: #718096;">Este é um email automático, por favor não responda.</p>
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
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Bem-vindo ao ChipFacilBot</title>
  <style>${baseStyles}</style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 class="logo">📱 CHIP FÁCIL BOT</h1>
    </div>
    <div class="content">
      <h2 class="title">Bem-vindo ao CHIP FÁCIL BOT! 🎉</h2>
      <p class="text">Olá!</p>
      <p class="text">Estamos muito felizes em ter você conosco! Para começar a usar nossos serviços de números temporários, confirme seu email clicando no botão abaixo:</p>
      
      <div style="text-align: center;">
        <a href="${confirmUrl}" class="button">✉️ Confirmar Email</a>
      </div>

      <div class="features">
        <p style="margin: 0 0 12px 0; font-weight: bold; color: #1A2433;">🚀 O que você pode fazer:</p>
        <div class="feature">📲 Receber SMS temporários de diversos serviços</div>
        <div class="feature">🌍 Números de vários países disponíveis</div>
        <div class="feature">⚡ Ativação instantânea</div>
        <div class="feature">🔒 100% seguro e privado</div>
        <div class="feature">💰 Preços acessíveis e transparentes</div>
      </div>

      <p class="text" style="font-size: 14px; color: #718096;">
        Se o botão não funcionar, copie e cole este link no seu navegador:<br>
        <a href="${confirmUrl}" style="color: #4B9DD2; word-break: break-all;">${confirmUrl}</a>
      </p>
    </div>
    <div class="footer">
      <p style="margin: 0 0 10px 0;"><strong>CHIP FÁCIL BOT</strong></p>
      <p style="margin: 0 0 10px 0;">Receba SMS temporários de forma fácil e segura</p>
      <p style="margin: 0; font-size: 12px; color: #718096;">Este é um email automático, por favor não responda.</p>
    </div>
  </div>
</body>
</html>
    `;
  }

  // magiclink
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Seu Link de Acesso - ChipFacilBot</title>
  <style>${baseStyles}</style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 class="logo">🔑 CHIP FÁCIL BOT</h1>
    </div>
    <div class="content">
      <h2 class="title">Seu Link de Acesso</h2>
      <p class="text">Olá!</p>
      <p class="text">Use o botão abaixo para fazer login na sua conta de forma rápida e segura:</p>
      
      <div style="text-align: center;">
        <a href="${confirmUrl}" class="button">🚀 Acessar Conta</a>
      </div>

      <div class="warning">
        <strong>⚠️ Segurança:</strong> Este link expira em 1 hora. Se você não solicitou este acesso, ignore este email e sua conta permanecerá segura.
      </div>

      <p class="text" style="font-size: 14px; color: #718096;">
        Se o botão não funcionar, copie e cole este link no seu navegador:<br>
        <a href="${confirmUrl}" style="color: #4B9DD2; word-break: break-all;">${confirmUrl}</a>
      </p>
    </div>
    <div class="footer">
      <p style="margin: 0 0 10px 0;"><strong>CHIP FÁCIL BOT</strong></p>
      <p style="margin: 0 0 10px 0;">Receba SMS temporários de forma fácil e segura</p>
      <p style="margin: 0; font-size: 12px; color: #718096;">Este é um email automático, por favor não responda.</p>
    </div>
  </div>
</body>
</html>
  `;
};

serve(async (req: Request) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, type, redirectTo } = await req.json();

    console.log("Generating auth link:", { email, type, redirectTo });

    if (!email || !type) {
      throw new Error("Email and type are required");
    }

    // Input validation - Email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error("Invalid email format");
    }

    // Input validation - Redirect URL whitelist
    const ALLOWED_REDIRECT_DOMAINS = [
      'lovable.app',
      'sms-sparkle-studio.lovable.app',
    ];
    
    if (redirectTo) {
      try {
        const parsedUrl = new URL(redirectTo);
        const isAllowed = ALLOWED_REDIRECT_DOMAINS.some(domain => 
          parsedUrl.hostname === domain || parsedUrl.hostname.endsWith('.' + domain)
        );
        
        if (!isAllowed) {
          throw new Error("Invalid redirect URL - domain not whitelisted");
        }
      } catch (urlError) {
        throw new Error("Invalid redirect URL format");
      }
    }

    // Create admin client with service role key
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // Generate the authentication link based on type
    let data, error;
    
    if (type === 'recovery') {
      const result = await supabaseAdmin.auth.admin.generateLink({
        type: 'recovery',
        email,
        options: {
          redirectTo: redirectTo || 'https://sms-sparkle-studio.lovable.app/reset-password',
        },
      });
      data = result.data;
      error = result.error;
    } else if (type === 'magiclink') {
      const result = await supabaseAdmin.auth.admin.generateLink({
        type: 'magiclink',
        email,
        options: {
          redirectTo: redirectTo || 'https://sms-sparkle-studio.lovable.app',
        },
      });
      data = result.data;
      error = result.error;
    } else {
      throw new Error(`Invalid type: ${type}. Only 'recovery' and 'magiclink' are supported.`);
    }

    if (error) {
      console.error("Error generating link:", error);
      throw error;
    }

    console.log("Link generated successfully");

    // Get the action link and token
    const actionLink = data.properties?.action_link;
    const token = data.properties?.hashed_token || '';
    
    if (!actionLink) {
      throw new Error("Failed to generate action link");
    }

    // Get email subject based on type
    const subjects = {
      recovery: "🔐 Recupere sua senha - ChipFacilBot",
      signup: "✉️ Confirme seu e-mail - ChipFacilBot",
      magiclink: "🔑 Seu link de acesso - ChipFacilBot",
    };

    // Generate HTML email using pure HTML templates
    const emailHtml = getEmailTemplate(type, actionLink, token);
    
    const emailResponse = await resend.emails.send({
      from: "ChipFacilBot <onboarding@resend.dev>",
      to: [email],
      subject: subjects[type as keyof typeof subjects] || "ChipFacilBot",
      html: emailHtml,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(
      JSON.stringify({ success: true, message: "Email sent successfully" }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error in auth-generate-link function:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
