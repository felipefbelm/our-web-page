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
    const { user_id, amount, description, bot_id } = await req.json();

    if (!user_id || amount === undefined) {
      throw new Error("Missing required fields");
    }

    // Input validation
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(user_id)) {
      throw new Error("Invalid user_id format");
    }

    if (bot_id && !uuidRegex.test(bot_id)) {
      throw new Error("Invalid bot_id format");
    }

    if (typeof amount !== 'number' || !isFinite(amount)) {
      throw new Error("Invalid amount - must be a valid number");
    }

    if (Math.abs(amount) > 1000000) {
      throw new Error("Amount exceeds maximum allowed value");
    }

    if (description && (typeof description !== 'string' || description.length > 500)) {
      throw new Error("Description too long (max 500 characters)");
    }

    // Adjust balance - either bot-specific or global
    if (bot_id) {
      // Bot-specific balance adjustment
      if (amount > 0) {
        await supabase.rpc("increment_bot_balance", {
          target_user_id: user_id,
          target_bot_id: bot_id,
          amount_delta: amount,
        });
      } else {
        const { data: success } = await supabase.rpc("deduct_bot_balance", {
          target_user_id: user_id,
          target_bot_id: bot_id,
          amount_delta: Math.abs(amount),
        });

        if (!success) {
          throw new Error("Insufficient balance");
        }
      }

      console.log(`Admin ${user.email} adjusted bot balance for user ${user_id}, bot ${bot_id} by ${amount}`);
    } else {
      // Global balance adjustment
      if (amount > 0) {
        await supabase.rpc("increment_balance", {
          target_user_id: user_id,
          amount_delta: amount,
        });
      } else {
        const { data: success } = await supabase.rpc("deduct_balance", {
          target_user_id: user_id,
          amount_delta: Math.abs(amount),
        });

        if (!success) {
          throw new Error("Insufficient balance");
        }
      }

      console.log(`Admin ${user.email} adjusted global balance for user ${user_id} by ${amount}`);
    }

    // Create transaction record
    await supabase.from("transactions").insert({
      user_id,
      type: "recharge",
      amount: Math.abs(amount),
      status: "completed",
      description: description || "Ajuste manual de saldo",
      payment_method: "admin_adjustment",
      source_bot_id: bot_id || null,
    });

    return new Response(
      JSON.stringify({ success: true }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in admin-adjust-balance:", error);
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