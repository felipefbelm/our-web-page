import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, serviceKey);

    // Fetch financial and reseller settings in parallel
    const [financialResult, resellerResult] = await Promise.all([
      supabase
        .from('system_settings')
        .select('value')
        .eq('key', 'financial')
        .maybeSingle(),
      supabase
        .from('system_settings')
        .select('value')
        .eq('key', 'reseller')
        .maybeSingle()
    ]);

    if (financialResult.error) throw financialResult.error;

    const profit_margin = Number(financialResult.data?.value?.profit_margin ?? 0);
    const pwa_discount = Number(financialResult.data?.value?.pwaDiscount ?? 0);
    const max_price_multiplier = financialResult.data?.value?.max_price_multiplier != null
      ? Number(financialResult.data.value.max_price_multiplier)
      : null;
    const reseller_discount = Number(resellerResult.data?.value?.resellerDiscount ?? 0);

    return new Response(
      JSON.stringify({ profit_margin, pwa_discount, max_price_multiplier, reseller_discount }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (e) {
    console.error('public-settings error:', e);
    // Return safe defaults
    return new Response(
      JSON.stringify({ profit_margin: 0, pwa_discount: 0, max_price_multiplier: null, reseller_discount: 0 }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );
  }
});
