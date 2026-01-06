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
    const body = await req.json();
    
    // Input validation
    if (!body || typeof body !== 'object') {
      console.error('Invalid webhook payload: not an object');
      return new Response(
        JSON.stringify({ error: 'Invalid payload' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const clientIP = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
    console.log(`Mercado Pago webhook received from IP: ${clientIP}`, body);

    // MANDATORY webhook signature validation
    const xSignature = req.headers.get('x-signature');
    const xRequestId = req.headers.get('x-request-id');
    
    if (!xSignature || !xRequestId) {
      console.error('Missing required webhook signature headers', { clientIP });
      return new Response(
        JSON.stringify({ error: 'Unauthorized - missing signature' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Extract and validate signature with normalization
    const signatureParts = xSignature.split(',');
    let ts = '';
    let v1 = '';
    
    for (const part of signatureParts) {
      const [key, value] = part.trim().split('=');
      if (key?.trim() === 'ts') ts = value?.trim() || '';
      if (key?.trim() === 'v1') v1 = value?.trim() || '';
    }

    if (!ts || !v1) {
      console.error('Invalid signature format', { clientIP, xSignature });
      return new Response(
        JSON.stringify({ error: 'Unauthorized - invalid signature format' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    console.log('Signature components:', { ts: ts.substring(0, 10), v1: v1.substring(0, 10), xRequestId });

    const webhookSecret = Deno.env.get('MERCADO_PAGO_WEBHOOK_SECRET');
    
    if (!webhookSecret) {
      console.error('MERCADO_PAGO_WEBHOOK_SECRET not configured');
      return new Response(
        JSON.stringify({ error: 'Server configuration error' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validate signature
    const url = new URL(req.url);
    const params = url.searchParams;
    const dataIdFromQuery = params.get('data.id') || params.get('id');
    const resourceParam = params.get('resource') || '';
    const idFromResource = resourceParam ? resourceParam.split('/').filter(Boolean).pop() ?? '' : '';
    const dataId = dataIdFromQuery || body.data?.id || idFromResource || body.resource || '';
    const manifest = `id:${dataId};request-id:${xRequestId};ts:${ts};`;
    
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(webhookSecret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    
    const signature = await crypto.subtle.sign(
      'HMAC',
      key,
      encoder.encode(manifest)
    );
    
    const expectedSignature = Array.from(new Uint8Array(signature))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    // Compare signatures (case-insensitive) - STRICT VALIDATION
    const isSignatureValid = v1.toLowerCase() === expectedSignature.toLowerCase();
    
    if (!isSignatureValid) {
      console.error('🚫 Webhook signature validation FAILED', { 
        timestamp: new Date().toISOString(),
        clientIP, 
        manifest,
        manifestLength: manifest.length,
        secretPrefix: webhookSecret.substring(0, 8) + '...',
        expected: expectedSignature.substring(0, 20) + '...', 
        received: v1.substring(0, 20) + '...',
        dataId,
        xRequestId,
        payloadType: body.type || body.topic || 'unknown'
      });
      
      return new Response(
        JSON.stringify({ 
          error: 'Unauthorized - invalid signature',
          message: 'Webhook signature validation failed. Please verify your webhook secret configuration.'
        }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Signature validated successfully
    console.log('✅ Webhook signature validated successfully', { 
      timestamp: new Date().toISOString(),
      clientIP,
      dataId,
      xRequestId,
      payloadType: body.type || body.topic || 'unknown'
    });

    // Support both webhook formats: new (body.type) and old (body.topic)
    const isPaymentWebhook = body.type === 'payment' || body.topic === 'payment';
    
    if (!isPaymentWebhook) {
      return new Response(
        JSON.stringify({ received: true, message: 'Not a payment webhook' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get and validate payment ID
    const qpId = params.get('data.id') || params.get('id');
    const resParam = params.get('resource') || (typeof body.resource === 'string' ? body.resource : '');
    const idFromRes = resParam ? resParam.split('/').filter(Boolean).pop() ?? '' : '';
    const paymentId = qpId || body.data?.id || idFromRes;
    
    if (!paymentId || (typeof paymentId !== 'string' && typeof paymentId !== 'number')) {
      console.error('Invalid payment ID in webhook', { clientIP, qpId, resParam, idFromRes, bodySnippet: JSON.stringify(body).slice(0, 200) });
      return new Response(
        JSON.stringify({ error: 'Invalid payment ID' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    const mercadoPagoToken = Deno.env.get('MERCADO_PAGO_ACCESS_TOKEN');
    
    // Get payment details
    const paymentResponse = await fetch(
      `https://api.mercadopago.com/v1/payments/${paymentId}`,
      {
        headers: {
          'Authorization': `Bearer ${mercadoPagoToken}`,
        },
      }
    );

    const payment = await paymentResponse.json();
    console.log('💰 Payment details retrieved', { 
      paymentId, 
      status: payment.status,
      amount: payment.transaction_amount,
      currency: payment.currency_id,
      method: payment.payment_method_id,
      timestamp: new Date().toISOString()
    });

    if (payment.status === 'approved') {
      const transactionId = payment.external_reference;
      
      // Validate transaction ID format (should be UUID)
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!transactionId || !uuidRegex.test(transactionId)) {
        console.error('❌ Invalid transaction ID format', { 
          transactionId, 
          clientIP,
          paymentId,
          timestamp: new Date().toISOString()
        });
        return new Response(
          JSON.stringify({ error: 'Invalid transaction reference' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
      const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
      const supabase = createClient(supabaseUrl, supabaseKey);

      // Get transaction
      const { data: transaction } = await supabase
        .from('transactions')
        .select('*')
        .eq('id', transactionId)
        .single();

      if (transaction) {
        // Check if already processed by payment_id (idempotency)
        const { data: existingPayment } = await supabase
          .from('transactions')
          .select('id')
          .eq('payment_id', paymentId.toString())
          .neq('id', transactionId)
          .maybeSingle();

        if (existingPayment) {
          console.log('⚠️ Duplicate payment detected - idempotency check', {
            paymentId,
            originalTransactionId: existingPayment.id,
            currentTransactionId: transactionId,
            timestamp: new Date().toISOString(),
            action: 'skipped_duplicate'
          });
          return new Response(
            JSON.stringify({ received: true, message: 'Payment already processed' }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Atomic update with status check to prevent race conditions
        const { data: updatedTransaction, error: updateError } = await supabase
          .from('transactions')
          .update({
            status: 'completed',
            payment_method: payment.payment_method_id,
            payment_id: paymentId.toString(),
            completed_at: new Date().toISOString(),
            processed_at: new Date().toISOString(),
            metadata: payment,
          })
          .eq('id', transactionId)
          .eq('status', 'pending') // Only update if still pending
          .select()
          .maybeSingle();

        // If no rows affected, payment was already processed
        if (!updatedTransaction) {
          console.log('⚠️ Transaction already processed - race condition prevented', {
            transactionId,
            paymentId,
            timestamp: new Date().toISOString(),
            action: 'skipped_race_condition'
          });
          return new Response(
            JSON.stringify({ received: true, message: 'Payment already processed' }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        if (updateError) {
          console.error('❌ Error updating transaction', {
            error: updateError,
            transactionId,
            paymentId,
            timestamp: new Date().toISOString()
          });
          // Check if it's a unique constraint violation on payment_id
          if (updateError.code === '23505' && updateError.message?.includes('payment_id')) {
            console.log('⚠️ Payment already processed - unique constraint', {
              paymentId,
              transactionId,
              timestamp: new Date().toISOString()
            });
            return new Response(
              JSON.stringify({ received: true, message: 'Payment already processed' }),
              { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
          throw updateError;
        }

        // Add balance to user atomically
        // For reseller bot transactions, credit bot-specific balance; for main site, credit profile
        if (transaction.source_bot_id) {
          await supabase.rpc('increment_bot_balance', {
            target_user_id: transaction.user_id,
            target_bot_id: transaction.source_bot_id,
            amount_delta: transaction.amount
          });
          console.log('✅ Credited bot-specific balance', {
            userId: transaction.user_id,
            botId: transaction.source_bot_id,
            amount: transaction.amount
          });
        } else {
          await supabase.rpc('increment_balance', {
            target_user_id: transaction.user_id,
            amount_delta: transaction.amount
          });
        }

        console.log('✅ Payment processed successfully', {
          transactionId,
          paymentId,
          userId: transaction.user_id,
          amount: transaction.amount,
          timestamp: new Date().toISOString(),
          action: 'balance_credited'
        });

        // Process referral bonus (10%)
        const { data: userProfile } = await supabase
          .from('profiles')
          .select('referred_by')
          .eq('id', transaction.user_id)
          .single();

        if (userProfile?.referred_by) {
          const bonusAmount = transaction.amount * 0.10;
          
          console.log('🎁 Processing referral bonus', {
            referrerId: userProfile.referred_by,
            referredUserId: transaction.user_id,
            bonusAmount,
            baseAmount: transaction.amount,
            timestamp: new Date().toISOString()
          });

          // Credit referrer balance
          const { error: referrerBalanceError } = await supabase.rpc('increment_balance', {
            target_user_id: userProfile.referred_by,
            amount_delta: bonusAmount
          });

          if (referrerBalanceError) {
            console.error('❌ Error crediting referrer balance', {
              error: referrerBalanceError,
              referrerId: userProfile.referred_by,
              bonusAmount,
              timestamp: new Date().toISOString()
            });
          } else {
            // Record the referral earning
            await supabase
              .from('referral_earnings')
              .insert({
                referrer_id: userProfile.referred_by,
                referred_user_id: transaction.user_id,
                transaction_id: transaction.id,
                amount: bonusAmount
              });

            // Create bonus transaction for referrer
            await supabase
              .from('transactions')
              .insert({
                user_id: userProfile.referred_by,
                type: 'recharge',
                amount: bonusAmount,
                status: 'completed',
                completed_at: new Date().toISOString(),
                description: `Bônus de indicação - 10% da recarga`
              });

            // Create notification for referrer
            const { data: referredUserData } = await supabase
              .from('profiles')
              .select('full_name')
              .eq('id', transaction.user_id)
              .single();

            await supabase
              .from('notifications')
              .insert({
                user_id: userProfile.referred_by,
                type: 'referral_bonus',
                title: '🎉 Você recebeu uma comissão!',
                message: `${referredUserData?.full_name || 'Um indicado'} fez uma recarga e você ganhou R$ ${bonusAmount.toFixed(2)} de bônus!`,
                read: false
              });

            console.log('✅ Referral bonus processed successfully', {
              referrerId: userProfile.referred_by,
              bonusAmount,
              transactionCreated: true,
              notificationSent: true,
              timestamp: new Date().toISOString()
            });

          }
        }
      }
    }

    return new Response(
      JSON.stringify({ received: true, message: 'Webhook processed successfully' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('❌ Critical error in mercadopago-webhook', {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString()
    });
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Unknown error',
        message: 'An error occurred while processing the webhook'
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});