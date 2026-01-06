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

    const supabaseUser = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    const { data: { user }, error: authError } = await supabaseUser.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { bot_id, pix_key, amount } = await req.json();

    if (!bot_id || !pix_key) {
      return new Response(
        JSON.stringify({ error: "bot_id and pix_key are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get bot and verify ownership
    const { data: bot, error: botError } = await supabaseAdmin
      .from("telegram_bots")
      .select("id, owner_id, pending_balance, bot_name, bot_username")
      .eq("id", bot_id)
      .single();

    if (botError || !bot) {
      return new Response(
        JSON.stringify({ error: "Bot não encontrado" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Verify ownership or admin status
    const isOwner = bot.owner_id === user.id;
    
    // Check if user is bot admin
    const { data: botAdmin } = await supabaseAdmin
      .from("bot_admins")
      .select("id")
      .eq("bot_id", bot_id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!isOwner && !botAdmin) {
      return new Response(
        JSON.stringify({ error: "Você não tem permissão para solicitar saque deste bot" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const minimumWithdraw = 10; // R$10 minimum
    const withdrawAmount = amount ? Number(amount) : bot.pending_balance;

    if (withdrawAmount < minimumWithdraw) {
      return new Response(
        JSON.stringify({ error: `Valor mínimo para saque é R$${minimumWithdraw}` }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (withdrawAmount > bot.pending_balance) {
      return new Response(
        JSON.stringify({ error: `Saldo insuficiente. Disponível: R$${bot.pending_balance.toFixed(2)}` }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check if there's already a pending withdrawal for this bot
    const { data: existingWithdrawal } = await supabaseAdmin
      .from("withdrawal_requests")
      .select("id")
      .eq("bot_id", bot_id)
      .eq("status", "pending")
      .maybeSingle();

    if (existingWithdrawal) {
      return new Response(
        JSON.stringify({ error: "Já existe uma solicitação de saque pendente para este bot" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Withdraw request from ${user.id} for R$${withdrawAmount} to ${pix_key}`);

    // Create pending withdrawal request (DON'T deduct balance yet)
    const { error: insertError } = await supabaseAdmin
      .from("withdrawal_requests")
      .insert({
        bot_id,
        user_id: user.id,
        amount: withdrawAmount,
        pix_key,
        status: "pending",
      });

    if (insertError) {
      console.error("Error creating withdrawal request:", insertError);
      return new Response(
        JSON.stringify({ error: "Erro ao criar solicitação de saque" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Log the withdraw request
    await supabaseAdmin.from("action_logs").insert({
      user_id: user.id,
      action_type: "reseller_withdraw_request",
      action_data: {
        bot_id,
        bot_name: bot.bot_name,
        bot_username: bot.bot_username,
        amount: withdrawAmount,
        pix_key,
        requested_at: new Date().toISOString(),
      },
    });

    console.log(`Withdraw request created: R$${withdrawAmount} to ${pix_key}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Solicitação de saque de R$${withdrawAmount.toFixed(2)} criada! Aguarde aprovação do administrador.`,
        amount: withdrawAmount
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in reseller-withdraw:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
