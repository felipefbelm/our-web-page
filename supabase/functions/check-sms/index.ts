import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { HeroSmsProvider, OnlineSimProvider } from "../_shared/sms-providers.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

async function getSmsProviderSettings(supabase: any): Promise<{ primary: 'herosms' | 'onlinesim' }> {
  const { data } = await supabase
    .from('system_settings')
    .select('value')
    .eq('key', 'sms_provider')
    .maybeSingle();
  
  const provider = data?.value?.primary_provider || data?.value?.primary || 'herosms';
  // Handle legacy sms_activate entries
  const normalizedProvider = provider === 'sms_activate' ? 'herosms' : provider;
  return {
    primary: normalizedProvider as 'herosms' | 'onlinesim'
  };
}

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
  const settings = await getSmsProviderSettings(supabase);
  return settings.primary;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    
    if (!body || typeof body !== 'object') {
      return new Response(
        JSON.stringify({ error: 'Invalid request body' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { activation_id } = body;
    
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!activation_id || !uuidRegex.test(activation_id)) {
      return new Response(
        JSON.stringify({ error: 'Invalid activation_id. Must be a valid UUID.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) throw new Error('Unauthorized');

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Get activation
    const { data: activation, error: activationError } = await supabase
      .from('activations')
      .select('*')
      .eq('id', activation_id)
      .maybeSingle();

    if (activationError) {
      console.error('Error fetching activation:', activationError);
      return new Response(
        JSON.stringify({ error: 'Error fetching activation' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!activation) {
      return new Response(
        JSON.stringify({ error: 'Activation not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // SECURITY CHECK: Verify ownership
    if (activation.user_id !== user.id) {
      console.warn(`Unauthorized access attempt: User ${user.id} tried to access activation ${activation_id}`);
      return new Response(
        JSON.stringify({ error: 'Unauthorized: You can only check your own activations' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!activation.activation_id) {
      return new Response(
        JSON.stringify({ error: 'Activation ID not found' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Determine which provider was used for this activation
    const usedProvider = await getProviderForActivation(supabase, activation.activation_id);
    console.log(`Checking SMS status using provider: ${usedProvider}`);
    
    // Create the appropriate provider
    let smsCode: string | undefined;
    let status: 'waiting' | 'received' | 'cancelled' | 'error' = 'waiting';
    
    if (usedProvider === 'onlinesim') {
      const onlineSimApiKey = Deno.env.get('ONLINESIM_API_KEY');
      if (!onlineSimApiKey) {
        return new Response(
          JSON.stringify({ error: 'OnlineSim API key not configured' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      const provider = new OnlineSimProvider(onlineSimApiKey);
      const result = await provider.checkSms(activation.activation_id);
      
      console.log(`[OnlineSim] Check SMS result:`, result);
      
      if (result.success) {
        status = result.status;
        smsCode = result.smsCode;
      } else {
        status = 'error';
      }
    } else {
      // HeroSMS (default)
      const heroSmsApiKey = Deno.env.get('HEROSMS_API_KEY');
      if (!heroSmsApiKey) {
        return new Response(
          JSON.stringify({ error: 'HeroSMS API key not configured' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      const provider = new HeroSmsProvider(heroSmsApiKey);
      const result = await provider.checkSms(activation.activation_id);
      
      console.log(`[HeroSMS] Check SMS result:`, result);
      
      if (result.success) {
        status = result.status;
        smsCode = result.smsCode;
      } else {
        status = 'error';
      }
    }
    
    if (status === 'received' && smsCode) {
      // Update activation with SMS code
      const { data: updatedActivation, error: updateError } = await supabase
        .from('activations')
        .update({
          sms_code: smsCode,
          status: 'completed',
          completed_at: new Date().toISOString(),
        })
        .eq('id', activation_id)
        .select()
        .maybeSingle();

      if (updateError || !updatedActivation) {
        console.error('Error updating activation:', updateError);
        return new Response(
          JSON.stringify({ error: 'Failed to update activation' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // === ADD RESELLER COMMISSION ON SMS RECEIVED ===
      if (activation.source_bot_id) {
        const { data: sale } = await supabase
          .from('bot_sales')
          .select('bot_profit')
          .eq('activation_id', activation_id)
          .maybeSingle();

        if (sale && sale.bot_profit > 0) {
          const { data: bot } = await supabase
            .from('telegram_bots')
            .select('pending_balance')
            .eq('id', activation.source_bot_id)
            .single();

          if (bot) {
            await supabase
              .from('telegram_bots')
              .update({
                pending_balance: parseFloat(((bot.pending_balance || 0) + sale.bot_profit).toFixed(2)),
              })
              .eq('id', activation.source_bot_id);

            console.log(`✅ Reseller commission added: R$ ${sale.bot_profit} to bot ${activation.source_bot_id}`);
          }
        }
      }
      // === END RESELLER COMMISSION ===

      return new Response(
        JSON.stringify({ ...updatedActivation, sms_received: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } else if (status === 'waiting') {
      return new Response(
        JSON.stringify({ ...activation, sms_received: false }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } else {
      return new Response(
        JSON.stringify({ ...activation, sms_received: false, status }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
  } catch (error) {
    console.error('Error in check-sms:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
