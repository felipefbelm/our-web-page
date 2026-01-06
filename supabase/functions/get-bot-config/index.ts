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
    const { bot_username } = await req.json();

    if (!bot_username) {
      return new Response(
        JSON.stringify({ error: "bot_username is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log(`Fetching config for bot: ${bot_username}`);

    // Get bot configuration
    const { data: bot, error: botError } = await supabase
      .from("telegram_bots")
      .select(`
        id,
        bot_username,
        bot_name,
        profit_margin,
        is_active,
        status,
        theme_config,
        owner_id
      `)
      .eq("bot_username", bot_username)
      .eq("status", "approved")
      .eq("is_active", true)
      .single();

    if (botError || !bot) {
      console.log(`Bot not found or not approved: ${bot_username}`, botError);
      return new Response(
        JSON.stringify({ error: "Bot not found or not approved" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get global margin and exchange rate for price calculation
    const { data: globalMarginSetting } = await supabase
      .from("system_settings")
      .select("value")
      .eq("key", "global_profit_margin")
      .single();

    const globalMargin = globalMarginSetting?.value ?? 110;

    // Return bot config (public info only)
    const config = {
      bot_id: bot.id,
      bot_username: bot.bot_username,
      bot_name: bot.bot_name,
      reseller_margin: bot.profit_margin,
      theme: bot.theme_config,
      global_margin: globalMargin,
    };

    console.log(`Returning config for bot: ${bot_username}`);

    return new Response(
      JSON.stringify(config),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in get-bot-config:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
