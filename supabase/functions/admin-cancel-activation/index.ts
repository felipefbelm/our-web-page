import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { HeroSmsProvider, OnlineSimProvider } from "../_shared/sms-providers.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Determine which provider was used based on activation metadata
async function getProviderForActivation(supabase: any, activationId: string): Promise<'herosms' | 'onlinesim'> {
  // Check the transaction metadata for the provider used
  const { data: transaction } = await supabase
    .from('transactions')
    .select('metadata')
    .eq('type', 'purchase')
    // Use ->> to compare as text (works whether activation_id is stored as number or string in JSON)
    .filter('metadata->>activation_id', 'eq', activationId)
    .maybeSingle();
  
  if (transaction?.metadata?.sms_provider) {
    // Handle legacy sms_activate entries
    if (transaction.metadata.sms_provider === 'sms_activate') {
      return 'herosms';
    }
    return transaction.metadata.sms_provider;
  }
  
  // Fallback: check provider settings
  const { data: providerSettings } = await supabase
    .from('system_settings')
    .select('value')
    .eq('key', 'sms_provider')
    .maybeSingle();
  
  const provider = providerSettings?.value?.primary_provider || 'herosms';
  return provider === 'sms_activate' ? 'herosms' : provider;
}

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
    const { activation_id, reason } = await req.json();

    if (!activation_id) {
      throw new Error("Missing activation_id");
    }

    // Input validation
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(activation_id)) {
      throw new Error("Invalid activation_id format");
    }

    if (reason && (typeof reason !== 'string' || reason.length > 1000)) {
      throw new Error("Reason too long (max 1000 characters)");
    }

    // Get activation details
    const { data: activation, error: activationError } = await supabase
      .from("activations")
      .select("*")
      .eq("id", activation_id)
      .single();

    if (activationError || !activation) {
      throw new Error("Activation not found");
    }

    // Only prevent re-cancelling already cancelled activations
    if (activation.status === "cancelled") {
      throw new Error("Activation already cancelled");
    }

    // Check if activation was completed (had received SMS)
    const wasCompleted = activation.status === "completed";

    // Cancel on the correct SMS provider API if activation_id exists
    if (activation.activation_id) {
      const usedProvider = await getProviderForActivation(supabase, activation.activation_id);
      console.log(`[admin-cancel] Cancelling on provider: ${usedProvider}`);
      
      try {
        if (usedProvider === 'onlinesim') {
          const onlineSimApiKey = Deno.env.get("ONLINESIM_API_KEY");
          if (onlineSimApiKey) {
            const provider = new OnlineSimProvider(onlineSimApiKey);
            await provider.cancelNumber(activation.activation_id);
            console.log(`[OnlineSim] Cancelled activation ${activation.activation_id}`);
          }
        } else {
          const heroSmsApiKey = Deno.env.get("HEROSMS_API_KEY");
          if (heroSmsApiKey) {
            const provider = new HeroSmsProvider(heroSmsApiKey);
            await provider.cancelNumber(activation.activation_id);
            console.log(`[HeroSMS] Cancelled activation ${activation.activation_id}`);
          }
        }
      } catch (apiError) {
        console.error("Error cancelling on SMS provider API:", apiError);
        // Continue with refund even if API call fails
      }
    }

    // Refund user balance - check if from reseller bot
    if (activation.source_bot_id) {
      // Refund to bot-specific balance
      await supabase.rpc("increment_bot_balance", {
        target_user_id: activation.user_id,
        target_bot_id: activation.source_bot_id,
        amount_delta: activation.price,
      });
      console.log(`Refunded ${activation.price} to bot balance for bot ${activation.source_bot_id}`);

      // === REVERSE RESELLER COMMISSION (only if activation was completed) ===
      const { data: sale } = await supabase
        .from("bot_sales")
        .select("bot_profit, price_charged")
        .eq("activation_id", activation.id)
        .maybeSingle();

      if (sale) {
        const { data: bot } = await supabase
          .from("telegram_bots")
          .select("pending_balance, total_sales, total_revenue")
          .eq("id", activation.source_bot_id)
          .single();

        if (bot) {
          // Reverse pending_balance if activation was completed (SMS was received)
          await supabase
            .from("telegram_bots")
            .update({
              pending_balance: wasCompleted ? Math.max(0, (bot.pending_balance || 0) - sale.bot_profit) : bot.pending_balance,
              total_sales: Math.max(0, (bot.total_sales || 0) - 1),
              total_revenue: Math.max(0, (bot.total_revenue || 0) - sale.price_charged),
            })
            .eq("id", activation.source_bot_id);

          console.log(`Reversed reseller metrics${wasCompleted ? ' and commission' : ''} for bot ${activation.source_bot_id}`);
        }
      }
      // === END REVERSE RESELLER COMMISSION ===
    } else {
      // Refund to global balance (main platform)
      await supabase.rpc("increment_balance", {
        target_user_id: activation.user_id,
        amount_delta: activation.price,
      });
      console.log(`Refunded ${activation.price} to global balance`);
    }

    // Update activation status
    const { data: updatedActivation, error: updateError } = await supabase
      .from("activations")
      .update({
        status: "cancelled",
        completed_at: new Date().toISOString(),
      })
      .eq("id", activation_id)
      .select()
      .single();

    if (updateError) {
      throw updateError;
    }

    // Create refund transaction (with source_bot_id if applicable)
    await supabase.from("transactions").insert({
      user_id: activation.user_id,
      type: "refund",
      amount: activation.price,
      status: "completed",
      description: reason || `Admin cancelou ativação ${activation.service_name}`,
      payment_method: "admin_refund",
      completed_at: new Date().toISOString(),
      source_bot_id: activation.source_bot_id || null,
    });

    console.log(`Admin ${user.email} cancelled activation ${activation_id} for user ${activation.user_id}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        activation: updatedActivation 
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in admin-cancel-activation:", error);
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
