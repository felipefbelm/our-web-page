import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { HeroSmsProvider, OnlineSimProvider } from "../_shared/sms-providers.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Determine which provider was used based on transaction metadata
async function getProviderForActivation(supabase: any, activationId: string): Promise<'herosms' | 'onlinesim'> {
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
  
  return 'herosms';
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    console.log('Processing expired activations...');

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Find all activations in waiting_sms status that are older than 15 minutes
    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    
    const { data: expiredActivations, error } = await supabase
      .from('activations')
      .select('*')
      .eq('status', 'waiting_sms')
      .lt('created_at', fifteenMinutesAgo);

    if (error) {
      console.error('Error fetching expired activations:', error);
      throw error;
    }

    if (!expiredActivations || expiredActivations.length === 0) {
      console.log('No expired activations found');
      return new Response(
        JSON.stringify({ message: 'No expired activations', count: 0 }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Found ${expiredActivations.length} expired activation(s)`);

    const heroSmsApiKey = Deno.env.get('HEROSMS_API_KEY');
    const onlineSimApiKey = Deno.env.get('ONLINESIM_API_KEY');
    
    const heroSmsProvider = heroSmsApiKey ? new HeroSmsProvider(heroSmsApiKey) : null;
    const onlineSimProvider = onlineSimApiKey ? new OnlineSimProvider(onlineSimApiKey) : null;
    
    let cancelledCount = 0;

    for (const activation of expiredActivations) {
      try {
        // Determine which provider was used for this activation
        const usedProvider = await getProviderForActivation(supabase, activation.activation_id);
        console.log(`Cancelling activation ${activation.id} on provider: ${usedProvider}`);
        
        // Cancel on the appropriate provider
        if (usedProvider === 'onlinesim' && onlineSimProvider) {
          await onlineSimProvider.cancelNumber(activation.activation_id);
          console.log(`[OnlineSim] Cancelled activation ${activation.activation_id}`);
        } else if (heroSmsProvider) {
          await heroSmsProvider.cancelNumber(activation.activation_id);
          console.log(`[HeroSMS] Cancelled activation ${activation.activation_id}`);
        }

        // Refund user balance - check if from reseller bot
        if (activation.source_bot_id) {
          await supabase.rpc('increment_bot_balance', {
            target_user_id: activation.user_id,
            target_bot_id: activation.source_bot_id,
            amount_delta: activation.price
          });
          console.log(`Refunded ${activation.price} to bot balance for bot ${activation.source_bot_id}`);

          // Reverse reseller metrics
          const { data: sale } = await supabase
            .from('bot_sales')
            .select('bot_profit, price_charged')
            .eq('activation_id', activation.id)
            .maybeSingle();

          if (sale) {
            const { data: bot } = await supabase
              .from('telegram_bots')
              .select('pending_balance, total_sales, total_revenue')
              .eq('id', activation.source_bot_id)
              .single();

            if (bot) {
              await supabase
                .from('telegram_bots')
                .update({
                  total_sales: Math.max(0, (bot.total_sales || 0) - 1),
                  total_revenue: Math.max(0, (bot.total_revenue || 0) - sale.price_charged)
                })
                .eq('id', activation.source_bot_id);

              console.log(`Reversed reseller metrics for bot ${activation.source_bot_id}`);
            }
          }
        } else {
          await supabase.rpc('increment_balance', {
            target_user_id: activation.user_id,
            amount_delta: activation.price
          });
          console.log(`Refunded ${activation.price} to global balance`);
        }

        // Update activation status
        await supabase
          .from('activations')
          .update({ status: 'cancelled' })
          .eq('id', activation.id);

        // Create refund transaction with provider info
        await supabase
          .from('transactions')
          .insert({
            user_id: activation.user_id,
            type: 'refund',
            amount: activation.price,
            status: 'completed',
            description: `Reembolso automático (15min): ${activation.service_name}`,
            completed_at: new Date().toISOString(),
            source_bot_id: activation.source_bot_id || null,
            metadata: { sms_provider: usedProvider }
          });

        cancelledCount++;
        console.log(`Cancelled activation ${activation.id} for user ${activation.user_id}`);
      } catch (err) {
        console.error(`Failed to cancel activation ${activation.id}:`, err);
      }
    }

    return new Response(
      JSON.stringify({ 
        message: 'Auto-cancel completed',
        total: expiredActivations.length,
        cancelled: cancelledCount
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in auto-cancel-expired:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
