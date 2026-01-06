import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get JWT from Authorization header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("Missing authorization header");
    }

    // Verify user is admin
    const { data: { user }, error: userError } = await supabase.auth.getUser(
      authHeader.replace("Bearer ", "")
    );

    if (userError || !user) {
      throw new Error("Unauthorized");
    }

    const { data: isAdmin, error: roleError } = await supabase.rpc("has_role", {
      _user_id: user.id,
      _role: "admin",
    });

    if (roleError || !isAdmin) {
      throw new Error("Unauthorized - Admin access required");
    }

    // Parse request body
    const { transaction_id, amount, reason } = await req.json();

    if (!transaction_id) {
      throw new Error("Missing transaction_id");
    }

    // Get transaction details (including source_bot_id for reseller tracking)
    const { data: transaction, error: transactionError } = await supabase
      .from("transactions")
      .select("*")
      .eq("id", transaction_id)
      .single();

    if (transactionError || !transaction) {
      throw new Error("Transaction not found");
    }

    // Determine refund amount
    const refundAmount = amount || transaction.amount;

    if (refundAmount <= 0 || refundAmount > transaction.amount) {
      throw new Error("Invalid refund amount");
    }

    // Refund user balance - check if from reseller bot
    if (transaction.source_bot_id) {
      // Refund to bot-specific balance
      await supabase.rpc("increment_bot_balance", {
        target_user_id: transaction.user_id,
        target_bot_id: transaction.source_bot_id,
        amount_delta: refundAmount,
      });
      console.log(`Refunded ${refundAmount} to bot balance for bot ${transaction.source_bot_id}`);
    } else {
      // Refund to global balance (main platform)
      await supabase.rpc("increment_balance", {
        target_user_id: transaction.user_id,
        amount_delta: refundAmount,
      });
      console.log(`Refunded ${refundAmount} to global balance`);
    }

    // Update original transaction if fully refunded
    if (refundAmount === transaction.amount) {
      await supabase
        .from("transactions")
        .update({
          status: "failed",
          description: `${transaction.description || ""} - Reembolsado por admin`,
        })
        .eq("id", transaction_id);
    }

    // Create refund transaction (with source_bot_id if applicable)
    const { data: refundTransaction, error: refundError } = await supabase
      .from("transactions")
      .insert({
        user_id: transaction.user_id,
        type: "refund",
        amount: refundAmount,
        status: "completed",
        description: reason || `Reembolso manual - Transação ${transaction_id.slice(0, 8)}`,
        payment_method: "admin_refund",
        completed_at: new Date().toISOString(),
        source_bot_id: transaction.source_bot_id || null,
      })
      .select()
      .single();

    if (refundError) {
      throw refundError;
    }

    console.log(`Admin ${user.email} processed refund of ${refundAmount} for transaction ${transaction_id}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        refund: refundTransaction 
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in admin-process-refund:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: message }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
