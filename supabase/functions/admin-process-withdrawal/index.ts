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

    // Check if user is admin
    const { data: adminRole } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (!adminRole) {
      return new Response(
        JSON.stringify({ error: "Admin access required" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { withdrawal_id, action, rejection_reason } = await req.json();

    if (!withdrawal_id || !action) {
      return new Response(
        JSON.stringify({ error: "withdrawal_id and action are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!["approve", "reject"].includes(action)) {
      return new Response(
        JSON.stringify({ error: "Invalid action. Must be 'approve' or 'reject'" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get the withdrawal request
    const { data: withdrawal, error: withdrawalError } = await supabaseAdmin
      .from("withdrawal_requests")
      .select("*, bot:telegram_bots(id, bot_name, bot_username, pending_balance)")
      .eq("id", withdrawal_id)
      .single();

    if (withdrawalError || !withdrawal) {
      return new Response(
        JSON.stringify({ error: "Solicitação de saque não encontrada" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (withdrawal.status !== "pending") {
      return new Response(
        JSON.stringify({ error: "Esta solicitação já foi processada" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const bot = withdrawal.bot;

    if (action === "approve") {
      // Check if bot still has enough balance
      if (bot.pending_balance < withdrawal.amount) {
        return new Response(
          JSON.stringify({ 
            error: `Saldo insuficiente no bot. Disponível: R$${bot.pending_balance.toFixed(2)}, Solicitado: R$${withdrawal.amount.toFixed(2)}` 
          }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Deduct balance from bot
      const { error: updateBotError } = await supabaseAdmin
        .from("telegram_bots")
        .update({ pending_balance: bot.pending_balance - withdrawal.amount })
        .eq("id", withdrawal.bot_id);

      if (updateBotError) {
        console.error("Error updating bot balance:", updateBotError);
        return new Response(
          JSON.stringify({ error: "Erro ao atualizar saldo do bot" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Update withdrawal status
      const { error: updateWithdrawalError } = await supabaseAdmin
        .from("withdrawal_requests")
        .update({
          status: "approved",
          processed_at: new Date().toISOString(),
          processed_by: user.id,
        })
        .eq("id", withdrawal_id);

      if (updateWithdrawalError) {
        console.error("Error updating withdrawal status:", updateWithdrawalError);
        // Try to rollback balance
        await supabaseAdmin
          .from("telegram_bots")
          .update({ pending_balance: bot.pending_balance })
          .eq("id", withdrawal.bot_id);

        return new Response(
          JSON.stringify({ error: "Erro ao atualizar status do saque" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Log the approval
      await supabaseAdmin.from("action_logs").insert({
        user_id: user.id,
        action_type: "admin_approve_withdrawal",
        action_data: {
          withdrawal_id,
          bot_id: withdrawal.bot_id,
          bot_username: bot.bot_username,
          amount: withdrawal.amount,
          pix_key: withdrawal.pix_key,
          requester_id: withdrawal.user_id,
        },
      });

      console.log(`Withdrawal approved: R$${withdrawal.amount} for @${bot.bot_username}`);

      return new Response(
        JSON.stringify({ 
          success: true, 
          message: `Saque de R$${withdrawal.amount.toFixed(2)} aprovado! Faça o PIX para: ${withdrawal.pix_key}`,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    } else {
      // Reject - just update status, don't touch balance
      const { error: updateWithdrawalError } = await supabaseAdmin
        .from("withdrawal_requests")
        .update({
          status: "rejected",
          rejection_reason: rejection_reason || "Solicitação rejeitada pelo administrador",
          processed_at: new Date().toISOString(),
          processed_by: user.id,
        })
        .eq("id", withdrawal_id);

      if (updateWithdrawalError) {
        console.error("Error updating withdrawal status:", updateWithdrawalError);
        return new Response(
          JSON.stringify({ error: "Erro ao atualizar status do saque" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Log the rejection
      await supabaseAdmin.from("action_logs").insert({
        user_id: user.id,
        action_type: "admin_reject_withdrawal",
        action_data: {
          withdrawal_id,
          bot_id: withdrawal.bot_id,
          bot_username: bot.bot_username,
          amount: withdrawal.amount,
          rejection_reason,
          requester_id: withdrawal.user_id,
        },
      });

      console.log(`Withdrawal rejected: R$${withdrawal.amount} for @${bot.bot_username}`);

      return new Response(
        JSON.stringify({ 
          success: true, 
          message: `Saque de R$${withdrawal.amount.toFixed(2)} rejeitado.`,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
  } catch (error) {
    console.error("Error in admin-process-withdrawal:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
