import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Authentication required" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    
    // Check if this is an internal call with service role key
    const token = authHeader.replace("Bearer ", "");
    const isInternalCall = token === supabaseServiceKey;
    
    let userId: string | null = null;
    let isAdmin = false;
    
    if (isInternalCall) {
      // Internal call from another edge function - skip user auth, grant full access
      console.log("Internal service call detected");
      isAdmin = true;
    } else {
      // Create client with user's JWT to verify authentication
      const supabaseUser = createClient(supabaseUrl, supabaseAnonKey, {
        global: { headers: { Authorization: authHeader } }
      });
      
      // Get authenticated user
      const { data: { user }, error: userError } = await supabaseUser.auth.getUser();
      if (userError || !user) {
        console.error("Auth error:", userError);
        return new Response(
          JSON.stringify({ error: "Invalid authentication" }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      userId = user.id;
    }

    const { bot_id } = await req.json();

    if (!bot_id) {
      return new Response(
        JSON.stringify({ error: "bot_id is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    // Get bot details including token (only accessible via service role)
    const { data: bot, error: botError } = await supabaseAdmin
      .from("telegram_bots")
      .select("bot_username, bot_name, bot_token, owner_id")
      .eq("id", bot_id)
      .single();

    if (botError || !bot) {
      console.error("Bot not found:", botError);
      return new Response(
        JSON.stringify({ error: "Bot not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check permissions only if not an internal call
    if (!isInternalCall && userId) {
      const { data: hasAdminRole } = await supabaseAdmin.rpc("has_role", {
        _user_id: userId,
        _role: "admin"
      });

      const { data: isBotAdmin } = await supabaseAdmin.rpc("is_bot_admin", {
        _user_id: userId,
        _bot_id: bot_id
      });

      const isOwner = bot.owner_id === userId;
      if (!hasAdminRole && !isBotAdmin && !isOwner) {
        console.error(`User ${userId} denied access to bot ${bot_id}`);
        return new Response(
          JSON.stringify({ error: "You don't have permission to configure this bot" }),
          { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    console.log(`Setting up webhook for bot: ${bot.bot_username}`);

    // Build webhook URL - include bot_id as query param so we know which bot received the message
    const webhookUrl = `${supabaseUrl}/functions/v1/reseller-webhook?bot_id=${bot_id}`;

    // 1. Set webhook using token from database (not from request!)
    const setWebhookResponse = await fetch(
      `https://api.telegram.org/bot${bot.bot_token}/setWebhook`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: webhookUrl,
          allowed_updates: ["message", "callback_query"],
          drop_pending_updates: true,
        }),
      }
    );

    const webhookResult = await setWebhookResponse.json();
    console.log("setWebhook result:", webhookResult);

    if (!webhookResult.ok) {
      return new Response(
        JSON.stringify({ error: "Failed to set webhook", details: webhookResult }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 2. Set bot commands
    const commands = [
      { command: "start", description: "Iniciar o bot" },
      { command: "help", description: "Ver ajuda" },
      { command: "comprar", description: "Comprar número virtual" },
    ];

    const setCommandsResponse = await fetch(
      `https://api.telegram.org/bot${bot.bot_token}/setMyCommands`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commands }),
      }
    );

    const commandsResult = await setCommandsResponse.json();
    console.log("setMyCommands result:", commandsResult);

    // 3. Get MiniApp URL from environment or construct it
    const rawMiniappUrl = Deno.env.get("MINIAPP_URL") || "https://ozkbpkobuihzfyxkqfup.lovable.app";
    // Remove trailing slash to avoid double slashes
    const miniappUrl = rawMiniappUrl.replace(/\/$/, '');
    
    // Build the reseller-specific URL using the /r/:username path
    const resellerMiniAppUrl = `${miniappUrl}/r/${bot.bot_username}`;

    // 4. Set menu button to open MiniApp
    const setMenuResponse = await fetch(
      `https://api.telegram.org/bot${bot.bot_token}/setChatMenuButton`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          menu_button: {
            type: "web_app",
            text: "🛒 Comprar Número",
            web_app: {
              url: resellerMiniAppUrl,
            },
          },
        }),
      }
    );

    const menuResult = await setMenuResponse.json();
    console.log("setChatMenuButton result:", menuResult);

    // 5. Verify webhook was set correctly
    const getWebhookResponse = await fetch(
      `https://api.telegram.org/bot${bot.bot_token}/getWebhookInfo`
    );
    const webhookInfo = await getWebhookResponse.json();
    console.log("Webhook info:", webhookInfo);

    return new Response(
      JSON.stringify({
        success: true,
        message: "Webhook configurado com sucesso",
        webhook_url: webhookUrl,
        miniapp_url: resellerMiniAppUrl,
        webhook_info: webhookInfo.result,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in setup-telegram-webhook:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});