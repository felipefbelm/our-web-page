import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  // Log EVERY request immediately
  console.log("=== RESELLER-WEBHOOK CALLED ===");
  console.log("Method:", req.method);
  console.log("URL:", req.url);
  
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const rawBody = await req.text();
    console.log("Raw body received:", rawBody);
    
    const update = JSON.parse(rawBody);
    console.log("Parsed Telegram update:", JSON.stringify(update, null, 2));

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get bot_id from URL query parameter
    const url = new URL(req.url);
    const botId = url.searchParams.get("bot_id");
    console.log("Bot ID from URL:", botId);

    if (!botId) {
      console.error("No bot_id in webhook URL");
      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Extract message or callback query
    const message = update.message || update.callback_query?.message;
    const chatId = message?.chat?.id;
    const text = update.message?.text || "";

    if (!chatId) {
      console.log("No chat ID found in update");
      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get the specific bot by ID
    const { data: bot, error: botError } = await supabase
      .from("telegram_bots")
      .select("id, bot_token, bot_username, bot_name, theme_config, profit_margin")
      .eq("id", botId)
      .eq("status", "approved")
      .eq("is_active", true)
      .single();

    if (botError || !bot) {
      console.error("Bot not found or not active:", botError);
      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`Processing message for bot: ${bot.bot_username}`);

    const themeConfig = bot.theme_config as {
      primary_color?: string;
      welcome_message?: string;
      bot_description?: string;
      support_username?: string;
    } | null;

    const rawMiniappUrl = Deno.env.get("MINIAPP_URL") || "https://ozkbpkobuihzfyxkqfup.lovable.app";
    const miniappUrl = rawMiniappUrl.replace(/\/$/, '');
    const botUrl = `${miniappUrl}/r/${bot.bot_username}`;
    const supportUsername = themeConfig?.support_username || "chipfacilsuporte";

    // Handle commands
    if (text.startsWith("/start")) {
      const welcomeMessage = themeConfig?.welcome_message || "🔥 Números Virtuais Premium 🔥";
      const description = themeConfig?.bot_description || 
        "📱 Números para WhatsApp, Telegram, Instagram e +160 serviços!\n\n" +
        "⚡ SMS em segundos\n" +
        "✅ Verificação garantida\n" +
        "🛡️ 100% seguro e anônimo\n" +
        "💳 Pagamento via PIX\n" +
        "🌍 +200 países disponíveis";

      // Build message
      const hasChooseOption = description.toLowerCase().includes("escolha uma opção");
      const fullMessage = hasChooseOption 
        ? `${welcomeMessage}\n\n${description}`
        : `${welcomeMessage}\n\n${description}\n\n👇 Escolha uma opção:`;

      await sendMessage(bot.bot_token, chatId, fullMessage,
        {
          reply_markup: {
            inline_keyboard: [
              [
                {
                  text: "🛒 Comprar Número",
                  web_app: { url: botUrl },
                },
              ],
              [
                {
                  text: "💬 Falar com Suporte",
                  url: `https://t.me/${supportUsername}`,
                },
              ],
            ],
          },
        }
      );
    } else if (text.startsWith("/help")) {
      await sendMessage(bot.bot_token, chatId,
        `📖 *Como usar:*\n\n` +
        `1. Clique em "🛒 Comprar Número" para abrir a loja\n` +
        `2. Escolha o serviço desejado (WhatsApp, Telegram, etc)\n` +
        `3. Faça o pagamento via PIX\n` +
        `4. Receba seu número virtual\n` +
        `5. Use o número para receber o SMS de verificação\n\n` +
        `💡 *Dica:* Use o menu abaixo do chat para acesso rápido!`,
        { parse_mode: "Markdown" }
      );
    } else if (text.startsWith("/comprar")) {
      await sendMessage(bot.bot_token, chatId,
        "Clique no botão abaixo para acessar nossa loja:",
        {
          reply_markup: {
            inline_keyboard: [
              [
                {
                  text: "🛒 Abrir Loja",
                  web_app: { url: botUrl },
                },
              ],
            ],
          },
        }
      );
    } else if (text && !text.startsWith("/")) {
      // Generic response for non-command messages
      await sendMessage(bot.bot_token, chatId,
        "👋 Olá! Use os comandos abaixo:\n\n" +
        "/start - Iniciar\n" +
        "/comprar - Comprar número\n" +
        "/help - Ajuda\n\n" +
        "Ou clique no botão do menu para abrir a loja!"
      );
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in reseller-webhook:", error);
    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

async function sendMessage(
  botToken: string,
  chatId: number,
  text: string,
  options: Record<string, unknown> = {}
) {
  try {
    const response = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          ...options,
        }),
      }
    );
    const result = await response.json();
    console.log("sendMessage result:", result);
    return result;
  } catch (error) {
    console.error("Error sending message:", error);
    return null;
  }
}
