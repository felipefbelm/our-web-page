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

    // Verify admin role
    const { data: { user }, error: authError } = await supabaseUser.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: isAdmin } = await supabaseAdmin.rpc("has_role", {
      _user_id: user.id,
      _role: "admin",
    });

    if (!isAdmin) {
      return new Response(
        JSON.stringify({ error: "Admin access required" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { action, bot_id, rejection_reason, admin_user_id } = await req.json();

    if (!action || !bot_id) {
      return new Response(
        JSON.stringify({ error: "action and bot_id are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Admin ${user.id} performing ${action} on bot ${bot_id}`);

    let updateData: Record<string, unknown> = {};

    switch (action) {
      case "approve":
        updateData = {
          status: "approved",
          is_active: true,
          approved_by: user.id,
          approved_at: new Date().toISOString(),
          rejection_reason: null,
        };
        break;

      case "reject":
        updateData = {
          status: "rejected",
          is_active: false,
          rejection_reason: rejection_reason || "Solicitação rejeitada pelo administrador",
        };
        break;

      case "suspend":
        updateData = {
          status: "suspended",
          is_active: false,
        };
        break;

      case "reactivate":
        updateData = {
          status: "approved",
          is_active: true,
        };
        break;

      case "delete":
        // Delete bot and related records - handle all foreign key constraints
        console.log(`Deleting bot ${bot_id}...`);
        
        // 1. Clear source_bot_id on profiles
        const { error: profilesError } = await supabaseAdmin
          .from("profiles")
          .update({ source_bot_id: null })
          .eq("source_bot_id", bot_id);
        if (profilesError) console.error("Error clearing profiles:", profilesError);
        
        // 2. Clear source_bot_id on activations
        const { error: activationsError } = await supabaseAdmin
          .from("activations")
          .update({ source_bot_id: null })
          .eq("source_bot_id", bot_id);
        if (activationsError) console.error("Error clearing activations:", activationsError);
        
        // 3. Clear source_bot_id on transactions
        const { error: transactionsError } = await supabaseAdmin
          .from("transactions")
          .update({ source_bot_id: null })
          .eq("source_bot_id", bot_id);
        if (transactionsError) console.error("Error clearing transactions:", transactionsError);
        
        // 4. Delete user_bot_balances
        const { error: balancesError } = await supabaseAdmin
          .from("user_bot_balances")
          .delete()
          .eq("bot_id", bot_id);
        if (balancesError) console.error("Error deleting balances:", balancesError);
        
        // 5. Delete bot_sales
        const { error: salesError } = await supabaseAdmin
          .from("bot_sales")
          .delete()
          .eq("bot_id", bot_id);
        if (salesError) console.error("Error deleting sales:", salesError);
        
        // 6. Delete withdrawal_requests
        const { error: withdrawalsError } = await supabaseAdmin
          .from("withdrawal_requests")
          .delete()
          .eq("bot_id", bot_id);
        if (withdrawalsError) console.error("Error deleting withdrawals:", withdrawalsError);
        
        // 7. Delete bot_admins
        const { error: deleteAdminsError } = await supabaseAdmin
          .from("bot_admins")
          .delete()
          .eq("bot_id", bot_id);
        if (deleteAdminsError) console.error("Error deleting bot admins:", deleteAdminsError);
        
        // 8. Finally delete the bot itself
        const { error: deleteBotError } = await supabaseAdmin
          .from("telegram_bots")
          .delete()
          .eq("id", bot_id);
        
        if (deleteBotError) {
          console.error("Error deleting bot:", deleteBotError);
          return new Response(
            JSON.stringify({ error: "Erro ao excluir bot: " + deleteBotError.message }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        
        console.log(`Bot ${bot_id} deleted successfully`);
        
        return new Response(
          JSON.stringify({ 
            success: true, 
            message: "Bot excluído com sucesso",
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );

      default:
        return new Response(
          JSON.stringify({ error: "Invalid action" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }

    // Get bot details before update (need token for webhook setup and owner_id for default admin)
    const { data: botDetails } = await supabaseAdmin
      .from("telegram_bots")
      .select("bot_token, bot_username, owner_id")
      .eq("id", bot_id)
      .single();

    const { data: updatedBot, error: updateError } = await supabaseAdmin
      .from("telegram_bots")
      .update(updateData)
      .eq("id", bot_id)
      .select(`
        *,
        owner:profiles!telegram_bots_owner_id_fkey(email, full_name)
      `)
      .single();

    if (updateError) {
      console.error("Error updating bot:", updateError);
      return new Response(
        JSON.stringify({ error: "Erro ao atualizar bot" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Bot ${bot_id} ${action}d successfully`);

    // If approved, automatically setup the webhook and create bot admin
    let webhookSetup = null;
    let botAdminCreated = null;

    if (action === "approve") {
      // Create bot admin record - use provided admin_user_id or default to owner_id
      const targetAdminId = admin_user_id || botDetails?.owner_id;
      
      if (targetAdminId) {
        console.log(`Creating bot admin for user ${targetAdminId}`);
        
        const { data: adminRecord, error: adminError } = await supabaseAdmin
          .from("bot_admins")
          .insert({
            bot_id: bot_id,
            user_id: targetAdminId,
            assigned_by: user.id,
          })
          .select()
          .single();

        if (adminError) {
          // Might already exist (unique constraint), that's ok
          if (!adminError.message.includes("duplicate")) {
            console.error("Error creating bot admin:", adminError);
          } else {
            console.log("Bot admin already exists, skipping creation");
          }
        } else {
          botAdminCreated = adminRecord;
          console.log("Bot admin created successfully:", adminRecord.id);
        }
      }

      // Setup webhook
      if (botDetails?.bot_token) {
        console.log("Setting up webhook for approved bot...");
        
        try {
          const webhookResponse = await fetch(
            `${supabaseUrl}/functions/v1/setup-telegram-webhook`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${supabaseServiceKey}`,
              },
              body: JSON.stringify({
                bot_id: bot_id,
                bot_token: botDetails.bot_token,
              }),
            }
          );

          webhookSetup = await webhookResponse.json();
          console.log("Webhook setup result:", webhookSetup);
        } catch (webhookError) {
          console.error("Error setting up webhook:", webhookError);
          webhookSetup = { error: "Failed to setup webhook automatically" };
        }
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Bot ${action === "approve" ? "aprovado" : action === "reject" ? "rejeitado" : action === "suspend" ? "suspenso" : "reativado"} com sucesso`,
        bot: updatedBot,
        webhook_setup: webhookSetup,
        bot_admin_created: botAdminCreated,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in admin-manage-reseller:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
