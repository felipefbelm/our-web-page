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

    console.log("Fetching USD to BRL exchange rate...");

    // Fetch current USD to BRL rate from AwesomeAPI (Brazilian API)
    const response = await fetch("https://economia.awesomeapi.com.br/json/last/USD-BRL");
    
    if (!response.ok) {
      throw new Error(`Failed to fetch exchange rate: ${response.statusText}`);
    }

    const data = await response.json();
    const rate = parseFloat(data.USDBRL.bid); // 'bid' is the buy rate

    if (!rate || isNaN(rate)) {
      throw new Error("Invalid exchange rate received");
    }

    console.log(`Current USD to BRL rate: ${rate}`);

    // Insert new exchange rate
    const { data: exchangeRate, error: insertError } = await supabase
      .from("exchange_rates")
      .insert({
        currency_from: "USD",
        currency_to: "BRL",
        rate: rate,
      })
      .select()
      .single();

    if (insertError) {
      throw insertError;
    }

    console.log("Exchange rate updated successfully:", exchangeRate);

    // Get all services and update their prices based on new rate
    const { data: services, error: servicesError } = await supabase
      .from("services")
      .select("*");

    if (servicesError) {
      console.error("Error fetching services:", servicesError);
    } else {
      console.log(`Found ${services?.length || 0} services in database`);
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        rate: rate,
        updated_at: exchangeRate.created_at 
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in update-exchange-rate:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
