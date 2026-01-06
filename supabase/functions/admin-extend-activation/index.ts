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
    const { activation_id, minutes } = await req.json();

    if (!activation_id || !minutes) {
      throw new Error("Missing required fields");
    }

    // Input validation
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(activation_id)) {
      throw new Error("Invalid activation_id format");
    }

    if (typeof minutes !== 'number' || !isFinite(minutes) || minutes <= 0 || minutes > 1440) {
      throw new Error("Invalid extension time (must be between 1 and 1440 minutes)");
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

    // Only extend pending or waiting activations
    if (!["pending", "waiting"].includes(activation.status)) {
      throw new Error(`Cannot extend activation with status: ${activation.status}`);
    }

    // Calculate new expiration time
    const currentExpiration = activation.expires_at 
      ? new Date(activation.expires_at)
      : new Date();
    
    const newExpiration = new Date(currentExpiration.getTime() + minutes * 60 * 1000);

    // Update activation expiration
    const { data: updatedActivation, error: updateError } = await supabase
      .from("activations")
      .update({
        expires_at: newExpiration.toISOString(),
      })
      .eq("id", activation_id)
      .select()
      .single();

    if (updateError) {
      throw updateError;
    }

    console.log(`Admin ${user.email} extended activation ${activation_id} by ${minutes} minutes`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        activation: updatedActivation,
        extended_minutes: minutes,
        new_expiration: newExpiration.toISOString()
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in admin-extend-activation:", error);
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
