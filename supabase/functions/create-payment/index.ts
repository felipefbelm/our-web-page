import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.81.1";
import { checkRateLimit, recordRateLimitAction } from "../_shared/rate-limiter.ts";
import { calculateRiskScore } from "../_shared/risk-calculator.ts";
import { detectSuspiciousPattern } from "../_shared/pattern-detector.ts";
import { applyAutoRestriction } from "../_shared/auto-restrict.ts";
import { logAction } from "../_shared/action-logger.ts";

const ErrorCodes = {
  INVALID_AMOUNT: 'INVALID_AMOUNT',
  UNAUTHORIZED: 'UNAUTHORIZED',
  RATE_LIMITED: 'RATE_LIMITED',
  HIGH_RISK: 'HIGH_RISK',
  SUSPICIOUS_PATTERN: 'SUSPICIOUS_PATTERN',
  DATABASE_ERROR: 'DATABASE_ERROR',
  PAYMENT_GATEWAY_ERROR: 'PAYMENT_GATEWAY_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR'
} as const;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-fingerprint',
};

serve(async (req) => {
  console.log('=== create-payment function called ===');
  console.log('Request method:', req.method);
  console.log('Request headers:', Object.fromEntries(req.headers.entries()));
  
  if (req.method === 'OPTIONS') {
    console.log('Handling OPTIONS request (CORS preflight)');
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Parsing request body...');
    const { amount, bot_id } = await req.json();
    console.log('Amount received:', amount, 'Bot ID:', bot_id);
    
    // Validate amount
    if (typeof amount !== 'number' || !isFinite(amount)) {
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Valor inválido',
          message: 'O valor da recarga deve ser um número válido.',
          code: ErrorCodes.INVALID_AMOUNT
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    if (amount < 10) {
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Valor mínimo não atingido',
          message: 'O valor mínimo para recarga é R$ 10,00.',
          code: ErrorCodes.INVALID_AMOUNT,
          details: { minimum: 10 }
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    if (amount > 10000) {
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Valor máximo excedido',
          message: 'O valor máximo para recarga é R$ 10.000,00.',
          code: ErrorCodes.INVALID_AMOUNT,
          details: { maximum: 10000 }
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    console.log('Validating authorization...');
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error('No authorization header found');
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Não autenticado',
          message: 'Você precisa estar logado para fazer uma recarga.',
          code: ErrorCodes.UNAUTHORIZED
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    console.log('Creating Supabase client...');
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: authHeader } }
    });

    console.log('Getting authenticated user...');
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError) {
      console.error('Auth error:', authError);
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Não autenticado',
          message: `Falha na autenticação: ${authError.message}`,
          code: ErrorCodes.UNAUTHORIZED
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    if (!user) {
      console.error('No user found after authentication');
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
    console.log('User authenticated:', user.id);

    // Create admin client for anti-spam checks
    console.log('Creating admin Supabase client...');
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // === ANTI-SPAM SYSTEM ===
    console.log('Starting anti-spam checks...');
    
    // Extract metadata
    const ipAddress = req.headers.get('x-forwarded-for')?.split(',')[0] || 
                      req.headers.get('x-real-ip') || 'unknown';
    const userAgent = req.headers.get('user-agent') || 'unknown';
    const fingerprint = req.headers.get('x-fingerprint') || 'unknown';
    
    console.log('Request metadata:', { ipAddress, userAgent: userAgent.substring(0, 50), fingerprint });

    // 1. Rate Limiting (10 recharges per hour, 30 per day)
    console.log('Checking rate limits...');
    const rateLimitCheck = await checkRateLimit(
      supabaseAdmin,
      user.id,
      ipAddress,
      'recharge',
      { perHour: 10, perDay: 30 }
    );
    console.log('Rate limit result:', rateLimitCheck);

    if (!rateLimitCheck.allowed) {
      console.log('Rate limit exceeded for user:', user.id);
      await logAction(supabaseAdmin, user.id, ipAddress, userAgent, fingerprint, 'recharge_rate_limited');
      
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Limite de recargas atingido',
          message: rateLimitCheck.reason || `Por favor, aguarde ${Math.ceil((rateLimitCheck.resetIn || 0) / 60)} minutos e tente novamente.`,
          code: ErrorCodes.RATE_LIMITED,
          resetIn: rateLimitCheck.resetIn
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    console.log('Rate limit check passed');

    // 2. Risk Score
    console.log('Calculating risk score...');
    const riskScore = await calculateRiskScore(supabaseAdmin, user.id);
    console.log('Risk score calculated:', riskScore);
    
    if (riskScore > 80) {
      console.log('High risk score detected, applying restriction');
      await applyAutoRestriction(supabaseAdmin, user.id, `Risk score crítico durante recarga: ${riskScore}`, 120);
      await logAction(supabaseAdmin, user.id, ipAddress, userAgent, fingerprint, 'recharge_blocked_high_risk', { riskScore, amount });
      
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Atividade suspeita detectada',
          message: 'Sua conta foi temporariamente restrita. Entre em contato com o suporte.',
          code: ErrorCodes.HIGH_RISK
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    console.log('Risk score check passed');

    // 3. Pattern Detection
    console.log('Detecting suspicious patterns...');
    const pattern = await detectSuspiciousPattern(
      supabaseAdmin,
      user.id,
      ipAddress,
      userAgent,
      fingerprint
    );
    console.log('Pattern detection result:', pattern);

    if (pattern.suspicious && pattern.reasons.length >= 2) {
      console.log('Suspicious patterns detected, applying restriction');
      await applyAutoRestriction(supabaseAdmin, user.id, pattern.reasons.join(', '), 60);
      await logAction(supabaseAdmin, user.id, ipAddress, userAgent, fingerprint, 'recharge_suspicious_pattern', { reasons: pattern.reasons, amount });
      
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Comportamento suspeito detectado',
          message: 'Sua conta foi temporariamente suspensa. Contate o suporte.',
          code: ErrorCodes.SUSPICIOUS_PATTERN
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    console.log('Pattern detection check passed');

    // === END ANTI-SPAM SYSTEM ===
    console.log('All anti-spam checks passed successfully');

    // Get user profile to ensure we have a valid email and source_bot_id
    console.log('Fetching user profile...');
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('email, source_bot_id')
      .eq('id', user.id)
      .single();
    
    const userSourceBotId = profile?.source_bot_id || null;
    // Prioritize bot_id from request over profile source_bot_id
    const effectiveBotId = bot_id || userSourceBotId;

    if (profileError || !profile) {
      console.error('Profile fetch error:', profileError);
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Erro ao buscar perfil',
          message: 'Não foi possível buscar as informações do seu perfil. Por favor, tente novamente.',
          code: ErrorCodes.DATABASE_ERROR
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create transaction
    console.log('Creating transaction record...');
    const { data: transaction, error: transactionError } = await supabase
      .from('transactions')
      .insert({
        user_id: user.id,
        type: 'recharge',
        amount: amount,
        status: 'pending',
        description: effectiveBotId ? 'Recarga de saldo (via revendedor)' : 'Recarga de saldo',
        source_bot_id: effectiveBotId, // Prioritize request bot_id over profile
      })
      .select()
      .single();

    if (transactionError || !transaction) {
      console.error('Transaction creation error:', transactionError);
      console.error('Transaction error details:', {
        message: transactionError?.message,
        details: transactionError?.details,
        hint: transactionError?.hint,
        code: transactionError?.code
      });
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Erro ao criar transação',
          message: 'Não foi possível criar o registro da transação. Por favor, tente novamente.',
          code: ErrorCodes.DATABASE_ERROR,
          details: transactionError?.message
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    console.log('Transaction created successfully:', transaction.id);

    // Use profile email or user email
    let payerEmail = profile.email || user.email;
    
    // If email is internal/temporary (from Telegram), use a valid fallback email
    if (payerEmail && (
      payerEmail.includes('@chipfacilbot.internal') || 
      payerEmail.includes('@temp.local') ||
      payerEmail.startsWith('pending_')
    )) {
      payerEmail = 'pagamentos@chipfacilbot.com.br';
      console.log('Using fallback email for Telegram user with temporary email:', payerEmail);
    }
    
    console.log('Using payer email:', payerEmail);

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!payerEmail || !emailRegex.test(payerEmail)) {
      console.error('Invalid email format:', payerEmail);
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Email inválido',
          message: 'Seu email não está configurado corretamente. Por favor, atualize seu perfil.',
          code: ErrorCodes.INVALID_AMOUNT
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create Mercado Pago PIX payment
    console.log('Preparing Mercado Pago payment...');
    const mercadoPagoToken = Deno.env.get('MERCADO_PAGO_ACCESS_TOKEN');
    
    if (!mercadoPagoToken) {
      console.error('MERCADO_PAGO_ACCESS_TOKEN not configured');
      throw new Error('Payment gateway not configured');
    }
    
    const pixPayment = {
      transaction_amount: amount,
      description: "Recarga de Saldo",
      payment_method_id: "pix",
      payer: {
        email: payerEmail,
      },
      external_reference: transaction.id,
      notification_url: `${supabaseUrl}/functions/v1/mercadopago-webhook`,
    };


    console.log('Calling Mercado Pago API...');
    console.log('Payment data:', { ...pixPayment, payer: { email: '***' } });
    
    const mpResponse = await fetch('https://api.mercadopago.com/v1/payments', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${mercadoPagoToken}`,
        'Content-Type': 'application/json',
        'X-Idempotency-Key': transaction.id,
      },
      body: JSON.stringify(pixPayment),
    });

    console.log('Mercado Pago API response status:', mpResponse.status);
    const mpData = await mpResponse.json();
    console.log('Mercado Pago response received');

    if (!mpResponse.ok) {
      console.error('Mercado Pago API error:', mpData);
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Erro no gateway de pagamento',
          message: 'Não foi possível processar o pagamento no momento. Por favor, tente novamente.',
          code: ErrorCodes.PAYMENT_GATEWAY_ERROR,
          details: mpData
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    console.log('Payment created successfully at Mercado Pago:', mpData.id);

    // Update transaction with payment_id using admin client (bypass RLS)
    console.log('Updating transaction with payment_id...');
    const { error: updateError } = await supabaseAdmin
      .from('transactions')
      .update({ payment_id: mpData.id.toString() })
      .eq('id', transaction.id);
    
    if (updateError) {
      console.error('Error updating transaction:', updateError);
      // Log but don't fail - the reconciliation will handle it
    } else {
      console.log('Transaction updated successfully with payment_id:', mpData.id);
    }

    // Log successful payment creation
    console.log('Logging successful payment action...');
    await logAction(supabaseAdmin, user.id, ipAddress, userAgent, fingerprint, 'payment_created', { 
      amount,
      payment_id: mpData.id,
      risk_score: riskScore
    });

    // Record rate limit ONLY after successful payment creation
    await recordRateLimitAction(supabaseAdmin, user.id, ipAddress, 'recharge');

    console.log('Payment creation completed successfully');
    console.log('=== create-payment function completed ===');

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          transaction_id: transaction.id,
          payment_id: mpData.id,
          qr_code: mpData.point_of_interaction.transaction_data.qr_code,
          qr_code_base64: mpData.point_of_interaction.transaction_data.qr_code_base64,
          ticket_url: mpData.point_of_interaction.transaction_data.ticket_url,
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('=== ERROR in create-payment function ===');
    console.error('Error type:', error?.constructor?.name);
    console.error('Error message:', error instanceof Error ? error.message : 'Unknown error');
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    console.error('Error details:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    let errorCode: keyof typeof ErrorCodes = 'UNKNOWN_ERROR';
    let statusCode = 500;
    
    if (errorMessage.includes('Unauthorized') || errorMessage.includes('Authentication failed')) {
      errorCode = 'UNAUTHORIZED';
      statusCode = 401;
    }
    
    return new Response(
      JSON.stringify({ 
        success: false,
        error: 'Erro ao criar pagamento',
        message: errorMessage,
        code: errorCode,
        timestamp: new Date().toISOString()
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});