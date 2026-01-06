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
    const { transaction_id } = await req.json();
    
    if (!transaction_id) {
      return new Response(
        JSON.stringify({ error: 'Transaction ID is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create user client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: authHeader } }
    });

    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      console.error('Auth error:', authError);
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Reconciling payment for transaction:', transaction_id, 'user:', user.id);

    // Create admin client
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Get transaction (verify ownership)
    const { data: transaction, error: txError } = await supabase
      .from('transactions')
      .select('*')
      .eq('id', transaction_id)
      .eq('user_id', user.id)
      .single();

    if (txError || !transaction) {
      console.error('Transaction not found or not owned by user:', txError);
      return new Response(
        JSON.stringify({ error: 'Transaction not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Already completed?
    if (transaction.status === 'completed') {
      console.log('Transaction already completed');
      return new Response(
        JSON.stringify({ 
          status: 'completed',
          message: 'Pagamento já foi creditado' 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const mercadoPagoToken = Deno.env.get('MERCADO_PAGO_ACCESS_TOKEN');
    if (!mercadoPagoToken) {
      console.error('MERCADO_PAGO_ACCESS_TOKEN not configured');
      return new Response(
        JSON.stringify({ error: 'Payment gateway not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let payment = null;

    // Try to get payment by payment_id if available
    if (transaction.payment_id) {
      console.log('Fetching payment by payment_id:', transaction.payment_id);
      const paymentResponse = await fetch(
        `https://api.mercadopago.com/v1/payments/${transaction.payment_id}`,
        {
          headers: {
            'Authorization': `Bearer ${mercadoPagoToken}`,
          },
        }
      );

      if (paymentResponse.ok) {
        payment = await paymentResponse.json();
        console.log('Payment found by payment_id:', payment.id, 'status:', payment.status);
      } else {
        console.log('Payment not found by payment_id, will try by external_reference');
      }
    }

    // If not found by payment_id, search by external_reference
    if (!payment) {
      console.log('Searching payment by external_reference:', transaction_id);
      const searchResponse = await fetch(
        `https://api.mercadopago.com/v1/payments/search?external_reference=${transaction_id}`,
        {
          headers: {
            'Authorization': `Bearer ${mercadoPagoToken}`,
          },
        }
      );

      if (searchResponse.ok) {
        const searchData = await searchResponse.json();
        if (searchData.results && searchData.results.length > 0) {
          payment = searchData.results[0];
          console.log('Payment found by external_reference:', payment.id, 'status:', payment.status);
        } else {
          console.log('No payment found for this transaction');
          return new Response(
            JSON.stringify({ 
              status: 'pending',
              message: 'Pagamento ainda não foi identificado pelo Mercado Pago' 
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
      } else {
        console.error('Error searching payment:', await searchResponse.text());
        return new Response(
          JSON.stringify({ error: 'Failed to search payment' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // Check payment status
    if (payment.status === 'approved') {
      console.log('Payment approved, crediting user balance...');

      // Check if already processed by payment_id (idempotency)
      const { data: existingPayment } = await supabaseAdmin
        .from('transactions')
        .select('id')
        .eq('payment_id', payment.id.toString())
        .neq('id', transaction_id)
        .maybeSingle();

      if (existingPayment) {
        console.log(`Payment ${payment.id} already processed in transaction ${existingPayment.id}`);
        return new Response(
          JSON.stringify({ 
            status: 'completed',
            message: 'Pagamento já foi creditado anteriormente'
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Atomic update with status check to prevent race conditions
      const { data: updatedTransaction, error: updateError } = await supabaseAdmin
        .from('transactions')
        .update({
          status: 'completed',
          payment_method: payment.payment_method_id,
          payment_id: payment.id.toString(),
          completed_at: new Date().toISOString(),
          processed_at: new Date().toISOString(),
          metadata: payment,
        })
        .eq('id', transaction_id)
        .eq('status', 'pending') // Only update if still pending
        .select()
        .maybeSingle();

      // If no rows affected, payment was already processed
      if (!updatedTransaction) {
        console.log(`Transaction ${transaction_id} already processed (status not pending)`);
        return new Response(
          JSON.stringify({ 
            status: 'completed',
            message: 'Pagamento já foi creditado anteriormente'
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (updateError) {
        console.error('Error updating transaction:', updateError);
        // Check if it's a unique constraint violation on payment_id
        if (updateError.code === '23505' && updateError.message?.includes('payment_id')) {
          console.log('Payment already processed (unique constraint)');
          return new Response(
            JSON.stringify({ 
              status: 'completed',
              message: 'Pagamento já foi creditado anteriormente'
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        return new Response(
          JSON.stringify({ error: 'Failed to update transaction' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Credit user balance - use bot-specific balance if source_bot_id exists
      if (transaction.source_bot_id) {
        console.log('Crediting bot-specific balance for bot:', transaction.source_bot_id);
        const { error: balanceError } = await supabaseAdmin.rpc('increment_bot_balance', {
          target_user_id: user.id,
          target_bot_id: transaction.source_bot_id,
          amount_delta: transaction.amount
        });

        if (balanceError) {
          console.error('Error crediting bot balance:', balanceError);
          return new Response(
            JSON.stringify({ error: 'Failed to credit balance' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
      } else {
        // Credit global balance (main platform)
        const { error: balanceError } = await supabaseAdmin.rpc('increment_balance', {
          target_user_id: user.id,
          amount_delta: transaction.amount
        });

        if (balanceError) {
          console.error('Error crediting balance:', balanceError);
          return new Response(
            JSON.stringify({ error: 'Failed to credit balance' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
      }

      console.log('Payment reconciled successfully! Balance credited:', transaction.amount, 'bot_id:', transaction.source_bot_id || 'global');

      // Process referral bonus (10%)
      const { data: userProfile } = await supabaseAdmin
        .from('profiles')
        .select('referred_by')
        .eq('id', user.id)
        .single();

      if (userProfile?.referred_by) {
        const bonusAmount = transaction.amount * 0.10;
        
        console.log('Processing referral bonus for referrer:', userProfile.referred_by, 'amount:', bonusAmount);

        // Credit referrer balance
        const { error: referrerBalanceError } = await supabaseAdmin.rpc('increment_balance', {
          target_user_id: userProfile.referred_by,
          amount_delta: bonusAmount
        });

        if (referrerBalanceError) {
          console.error('Error crediting referrer balance:', referrerBalanceError);
        } else {
          // Record the referral earning
          const { error: earningError } = await supabaseAdmin
            .from('referral_earnings')
            .insert({
              referrer_id: userProfile.referred_by,
              referred_user_id: user.id,
              transaction_id: transaction.id,
              amount: bonusAmount
            });

          if (earningError) {
            console.error('Error recording referral earning:', earningError);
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
              description: `Bônus de indicação - 10% da recarga`
            });

          if (bonusTxError) {
            console.error('Error creating bonus transaction:', bonusTxError);
          } else {
            // Create notification for referrer
            const { data: referredUserData } = await supabaseAdmin
              .from('profiles')
              .select('full_name')
              .eq('id', user.id)
              .single();

            const { error: notificationError } = await supabaseAdmin
              .from('notifications')
              .insert({
                user_id: userProfile.referred_by,
                type: 'referral_bonus',
                title: '🎉 Você recebeu uma comissão!',
                message: `${referredUserData?.full_name || 'Um indicado'} fez uma recarga e você ganhou R$ ${bonusAmount.toFixed(2)} de bônus!`,
                read: false
              });

            if (notificationError) {
              console.error('Error creating notification:', notificationError);
            }
            
            console.log('Referral bonus processed successfully!');
          }
        }
      }


      return new Response(
        JSON.stringify({ 
          status: 'completed',
          message: 'Pagamento creditado com sucesso!',
          amount: transaction.amount
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } else {
      console.log('Payment status:', payment.status);
      return new Response(
        JSON.stringify({ 
          status: payment.status,
          message: `Status do pagamento: ${payment.status}`
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
  } catch (error) {
    console.error('Error in reconcile-payment:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
