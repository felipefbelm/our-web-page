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
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create user client to verify admin role
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: authHeader } }
    });

    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify user is admin
    const { data: roleData } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .single();

    if (!roleData) {
      return new Response(
        JSON.stringify({ error: 'Forbidden - Admin only' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Admin user verified:', user.id, 'Processing retroactive commissions...');

    // Create admin client
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Get all completed recharge transactions
    const { data: completedTransactions, error: txError } = await supabaseAdmin
      .from('transactions')
      .select('id, user_id, amount, created_at')
      .eq('type', 'recharge')
      .eq('status', 'completed')
      .order('created_at', { ascending: true });

    if (txError) {
      console.error('Error fetching transactions:', txError);
      return new Response(
        JSON.stringify({ error: 'Failed to fetch transactions' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let processedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;

    console.log(`Found ${completedTransactions?.length || 0} completed recharge transactions`);

    for (const transaction of completedTransactions || []) {
      // Check if commission already exists for this transaction
      const { data: existingEarning } = await supabaseAdmin
        .from('referral_earnings')
        .select('id')
        .eq('transaction_id', transaction.id)
        .single();

      if (existingEarning) {
        console.log(`Skipping transaction ${transaction.id} - commission already processed`);
        skippedCount++;
        continue;
      }

      // Get user's referrer
      const { data: userProfile } = await supabaseAdmin
        .from('profiles')
        .select('referred_by')
        .eq('id', transaction.user_id)
        .single();

      if (!userProfile?.referred_by) {
        console.log(`Skipping transaction ${transaction.id} - user has no referrer`);
        skippedCount++;
        continue;
      }

      // Process the commission
      const bonusAmount = transaction.amount * 0.10;
      
      console.log(`Processing commission for transaction ${transaction.id}: ${bonusAmount} to referrer ${userProfile.referred_by}`);

      try {
        // Credit referrer balance
        const { error: balanceError } = await supabaseAdmin.rpc('increment_balance', {
          target_user_id: userProfile.referred_by,
          amount_delta: bonusAmount
        });

        if (balanceError) {
          console.error('Error crediting referrer balance:', balanceError);
          errorCount++;
          continue;
        }

        // Record the referral earning
        const { error: earningError } = await supabaseAdmin
          .from('referral_earnings')
          .insert({
            referrer_id: userProfile.referred_by,
            referred_user_id: transaction.user_id,
            transaction_id: transaction.id,
            amount: bonusAmount
          });

        if (earningError) {
          console.error('Error recording referral earning:', earningError);
          errorCount++;
          continue;
        }

        // Create bonus transaction for referrer
        const { error: bonusTxError } = await supabaseAdmin
          .from('transactions')
          .insert({
            user_id: userProfile.referred_by,
            type: 'recharge',
            amount: bonusAmount,
            status: 'completed',
            completed_at: new Date().toISOString(),
            description: `Bônus de indicação - 10% da recarga (retroativo)`
          });

        if (bonusTxError) {
          console.error('Error creating bonus transaction:', bonusTxError);
          errorCount++;
          continue;
        }

        processedCount++;
        console.log(`Successfully processed commission for transaction ${transaction.id}`);
      } catch (error) {
        console.error('Error processing transaction:', transaction.id, error);
        errorCount++;
      }
    }

    const result = {
      total_transactions: completedTransactions?.length || 0,
      processed: processedCount,
      skipped: skippedCount,
      errors: errorCount,
      message: `Processamento concluído: ${processedCount} comissões creditadas, ${skippedCount} já processadas, ${errorCount} erros`
    };

    console.log('Retroactive commission processing completed:', result);

    return new Response(
      JSON.stringify(result),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in process-retroactive-commissions:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
