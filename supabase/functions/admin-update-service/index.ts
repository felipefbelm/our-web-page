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
    const { service_code, updates } = await req.json();

    if (!service_code || !updates) {
      throw new Error("Missing required fields");
    }

    // Validate updates object
    const allowedFields = ["price", "is_active", "service_name", "icon", "category", "profit_margin"];
    const updateData: Record<string, any> = {};

    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key)) {
        updateData[key] = value;
      }
    }

    if (Object.keys(updateData).length === 0) {
      throw new Error("No valid fields to update");
    }

    // Add last_updated timestamp
    updateData.last_updated = new Date().toISOString();

    // Update service
    const { data: updatedService, error: updateError } = await supabase
      .from("services")
      .update(updateData)
      .eq("service_code", service_code)
      .select()
      .single();

    if (updateError) {
      throw updateError;
    }

    if (!updatedService) {
      throw new Error("Service not found");
    }

    console.log(`Admin ${user.email} updated service ${service_code}:`, updateData);

    return new Response(
      JSON.stringify({ 
        success: true, 
        service: updatedService 
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in admin-update-service:", error);
    
    let message = "Unknown error";
    if (error instanceof Error) {
      message = error.message;
    } else if (typeof error === 'object' && error !== null) {
      // Handle Supabase errors which have a 'message' property
      message = (error as any).message || JSON.stringify(error);
    }
    
    return new Response(
      JSON.stringify({ error: message }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
