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
        JSON.stringify({ error: "Authorization required" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // User client for auth
    const supabaseUser = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    // Service client for operations
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    const { data: { user }, error: authError } = await supabaseUser.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Verify caller is admin
    const { data: isAdmin, error: roleError } = await supabaseAdmin.rpc("has_role", {
      _user_id: user.id,
      _role: "admin",
    });

    if (roleError || !isAdmin) {
      return new Response(
        JSON.stringify({ error: "Acesso negado. Apenas administradores podem criar bots." }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { bot_token, bot_username, bot_name, admin_email, profit_margin, theme_config } = await req.json();

    // Validate required fields
    if (!bot_token || !bot_username || !bot_name || !admin_email) {
      return new Response(
        JSON.stringify({ error: "bot_token, bot_username, bot_name e admin_email são obrigatórios" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Find user by email in profiles table
    const { data: adminProfile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("id, email, full_name")
      .ilike("email", admin_email)
      .maybeSingle();

    if (profileError) {
      console.error("Error finding user:", profileError);
      return new Response(
        JSON.stringify({ error: "Erro ao buscar usuário" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!adminProfile) {
      return new Response(
        JSON.stringify({ error: `Usuário com email "${admin_email}" não encontrado. O usuário precisa ter uma conta na plataforma.` }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const adminUserId = adminProfile.id;

    // Check if bot_username is already taken
    const { data: usernameExists } = await supabaseAdmin
      .from("telegram_bots")
      .select("id")
      .eq("bot_username", bot_username)
      .single();

    if (usernameExists) {
      return new Response(
        JSON.stringify({ error: "Este username de bot já está em uso" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Admin ${user.id} creating bot ${bot_username} with admin ${admin_email} (${adminUserId})`);

    // Create the bot as approved
    const { data: newBot, error: insertError } = await supabaseAdmin
      .from("telegram_bots")
      .insert({
        owner_id: adminUserId,
        bot_token,
        bot_username,
        bot_name,
        profit_margin: profit_margin || 20,
        theme_config: theme_config || {
          primary_color: "#10B981",
          welcome_message: "Bem-vindo!",
          bot_description: "Números virtuais"
        },
        status: "approved",
        is_active: true,
        requested_at: new Date().toISOString(),
        approved_at: new Date().toISOString(),
        approved_by: user.id,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Error creating bot:", insertError);
      return new Response(
        JSON.stringify({ error: "Erro ao criar bot" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Bot created: ${newBot.id}`);

    // Create bot_admins entry
    const { error: botAdminError } = await supabaseAdmin
      .from("bot_admins")
      .insert({
        bot_id: newBot.id,
        user_id: adminUserId,
        assigned_by: user.id,
        role: "owner",
      });

    if (botAdminError) {
      console.error("Error creating bot admin:", botAdminError);
      // Don't fail - bot is created, admin entry is secondary
    }

    // Setup Telegram webhook
    try {
      const webhookResponse = await fetch(`${supabaseUrl}/functions/v1/setup-telegram-webhook`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${supabaseServiceKey}`,
        },
        body: JSON.stringify({
          bot_id: newBot.id,
          bot_token: bot_token,
        }),
      });

      if (!webhookResponse.ok) {
        const webhookError = await webhookResponse.text();
        console.error("Webhook setup failed:", webhookError);
        // Don't fail the whole operation, bot is created
      } else {
        console.log("Webhook setup successful");
      }
    } catch (webhookErr) {
      console.error("Error setting up webhook:", webhookErr);
      // Don't fail the whole operation
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Bot criado e configurado com sucesso!",
        bot: newBot 
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in request-reseller-bot:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
