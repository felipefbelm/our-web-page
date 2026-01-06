import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.81.1";
import { checkRateLimit } from "../_shared/rate-limiter.ts";
import { logAction } from "../_shared/action-logger.ts";
import { HeroSmsProvider, OnlineSimProvider } from "../_shared/sms-providers.ts";

const ErrorCodes = {
  INVALID_INPUT: 'INVALID_INPUT',
  UNAUTHORIZED: 'UNAUTHORIZED',
  RATE_LIMITED: 'RATE_LIMITED',
  NOT_FOUND: 'NOT_FOUND',
  ALREADY_CANCELLED: 'ALREADY_CANCELLED',
  ALREADY_COMPLETED: 'ALREADY_COMPLETED',
  CANNOT_CANCEL: 'CANNOT_CANCEL',
  DATABASE_ERROR: 'DATABASE_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR'
} as const;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-fingerprint',
};

// Determine which provider was used based on activation metadata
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
  
  // Default to herosms if not found
  return 'herosms';
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    let activation_id;
    
    try {
      const body = await req.json();
      activation_id = body.activation_id;
    } catch (parseError) {
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Dados inválidos',
          message: 'Não foi possível processar os dados enviados.',
          code: ErrorCodes.INVALID_INPUT
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    if (!activation_id || typeof activation_id !== 'string') {
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Dados inválidos',
          message: 'ID da ativação é obrigatório.',
          code: ErrorCodes.INVALID_INPUT
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Não autenticado',
          message: 'Você precisa estar logado para cancelar uma ativação.',
          code: ErrorCodes.UNAUTHORIZED
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) {
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Não autenticado',
          message: 'Sua sessão expirou. Por favor, faça login novamente.',
          code: ErrorCodes.UNAUTHORIZED
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // === ANTI-SPAM SYSTEM ===
    const ipAddress = req.headers.get('x-forwarded-for')?.split(',')[0] || 
                      req.headers.get('x-real-ip') || 'unknown';
    const userAgent = req.headers.get('user-agent') || 'unknown';
    const fingerprint = req.headers.get('x-fingerprint') || 'unknown';

    // Rate Limiting
    const rateLimitCheck = await checkRateLimit(
      supabase,
      user.id,
      ipAddress,
      'cancel',
      { perHour: 3, perDay: 10 }
    );

    if (!rateLimitCheck.allowed) {
      await logAction(supabase, user.id, ipAddress, userAgent, fingerprint, 'cancel_rate_limited');
      
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Limite de cancelamentos atingido',
          message: rateLimitCheck.reason || `Por favor, aguarde ${Math.ceil((rateLimitCheck.resetIn || 0) / 60)} minutos.`,
          code: ErrorCodes.RATE_LIMITED,
          resetIn: rateLimitCheck.resetIn
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get activation
    const { data: activation, error: fetchError } = await supabase
      .from('activations')
      .select('*')
      .eq('id', activation_id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (!activation) {
      console.error('Activation not found:', { activation_id, user_id: user.id, fetchError });
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Ativação não encontrada',
          message: 'A ativação solicitada não existe ou já foi processada.',
          code: ErrorCodes.NOT_FOUND
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (activation.status === 'cancelled') {
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Ativação já cancelada',
          message: 'Esta ativação já foi cancelada anteriormente.',
          code: ErrorCodes.ALREADY_CANCELLED,
          activation 
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (activation.status === 'completed') {
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Ativação já concluída',
          message: 'Não é possível cancelar uma ativação que já foi concluída.',
          code: ErrorCodes.ALREADY_COMPLETED,
          activation 
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (activation.status !== 'waiting_sms') {
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Cancelamento não disponível',
          message: 'Esta ativação não pode ser cancelada no momento.',
          code: ErrorCodes.CANNOT_CANCEL,
          activation 
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Determine which provider was used and cancel on it
    const usedProvider = await getProviderForActivation(supabase, activation.activation_id);
    console.log(`Cancelling activation on provider: ${usedProvider}`);
    
    if (usedProvider === 'onlinesim') {
      const onlineSimApiKey = Deno.env.get('ONLINESIM_API_KEY');
      if (onlineSimApiKey) {
        const provider = new OnlineSimProvider(onlineSimApiKey);
        await provider.cancelNumber(activation.activation_id);
        console.log(`[OnlineSim] Cancelled activation ${activation.activation_id}`);
      }
    } else {
      const heroSmsApiKey = Deno.env.get('HEROSMS_API_KEY');
      if (heroSmsApiKey) {
        const provider = new HeroSmsProvider(heroSmsApiKey);
        await provider.cancelNumber(activation.activation_id);
        console.log(`[HeroSMS] Cancelled activation ${activation.activation_id}`);
      }
    }

    // Refund user balance
    if (activation.source_bot_id) {
      await supabase.rpc('increment_bot_balance', {
        target_user_id: user.id,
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
          const wasCompleted = activation.status === 'completed';
          
          await supabase
            .from('telegram_bots')
            .update({
              pending_balance: wasCompleted ? Math.max(0, (bot.pending_balance || 0) - sale.bot_profit) : bot.pending_balance,
              total_sales: Math.max(0, (bot.total_sales || 0) - 1),
              total_revenue: Math.max(0, (bot.total_revenue || 0) - sale.price_charged),
            })
            .eq('id', activation.source_bot_id);

          console.log(`Reversed reseller metrics for bot ${activation.source_bot_id}`);
        }
      }
    } else {
      await supabase.rpc('increment_balance', {
        target_user_id: user.id,
        amount_delta: activation.price
      });
      console.log(`Refunded ${activation.price} to global balance`);
    }

    // Update activation
    const { data: updatedActivation } = await supabase
      .from('activations')
      .update({ status: 'cancelled' })
      .eq('id', activation_id)
      .select()
      .single();

    // Create refund transaction
    await supabase
      .from('transactions')
      .insert({
        user_id: user.id,
        type: 'refund',
        amount: activation.price,
        status: 'completed',
        description: `Reembolso: ${activation.service_name}`,
        completed_at: new Date().toISOString(),
        source_bot_id: activation.source_bot_id || null,
      });

    // Log cancellation
    await logAction(supabase, user.id, ipAddress, userAgent, fingerprint, 'activation_cancelled', { 
      activation_id,
      refund_amount: activation.price,
      sms_provider: usedProvider
    });

    return new Response(
      JSON.stringify({ success: true, data: updatedActivation }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('❌ ERROR in cancel-activation:', error);
    
    return new Response(
      JSON.stringify({ 
        success: false,
        error: 'Erro ao cancelar ativação',
        message: error instanceof Error ? error.message : 'Erro desconhecido.',
        code: ErrorCodes.UNKNOWN_ERROR
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
