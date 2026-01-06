import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.81.1";
import { checkRateLimit, recordRateLimitAction } from "../_shared/rate-limiter.ts";
import { calculateRiskScore } from "../_shared/risk-calculator.ts";
import { detectSuspiciousPattern } from "../_shared/pattern-detector.ts";
import { applyAutoRestriction } from "../_shared/auto-restrict.ts";
import { logAction } from "../_shared/action-logger.ts";
import { 
  HeroSmsProvider, 
  OnlineSimProvider, 
  isServiceAvailableOnOnlineSim,
  isCountryAvailableOnOnlineSim
} from "../_shared/sms-providers.ts";

const ErrorCodes = {
  INVALID_INPUT: 'INVALID_INPUT',
  UNAUTHORIZED: 'UNAUTHORIZED',
  RATE_LIMITED: 'RATE_LIMITED',
  HIGH_RISK: 'HIGH_RISK',
  SUSPICIOUS_PATTERN: 'SUSPICIOUS_PATTERN',
  USER_RESTRICTED: 'USER_RESTRICTED',
  SERVICE_NOT_FOUND: 'SERVICE_NOT_FOUND',
  PRICE_CHANGED: 'PRICE_CHANGED',
  INSUFFICIENT_BALANCE: 'INSUFFICIENT_BALANCE',
  DEBIT_FAILED: 'DEBIT_FAILED',
  PROVIDER_NO_BALANCE: 'PROVIDER_NO_BALANCE',
  MAX_PRICE_EXCEEDED: 'MAX_PRICE_EXCEEDED',
  NO_NUMBERS_AVAILABLE: 'NO_NUMBERS_AVAILABLE',
  DATABASE_ERROR: 'DATABASE_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR'
} as const;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-fingerprint',
};

interface SmsProviderSettings {
  primary: 'herosms' | 'onlinesim';
  backup: 'herosms' | 'onlinesim' | 'none';
  enable_backup: boolean;
  auto_fallback: boolean;
}

async function getSmsProviderSettings(supabase: any): Promise<SmsProviderSettings> {
  const { data } = await supabase
    .from('system_settings')
    .select('value')
    .eq('key', 'sms_provider')
    .maybeSingle();
  
  const primaryRaw = data?.value?.primary_provider || data?.value?.primary || 'herosms';
  const backupRaw = data?.value?.backup_provider || data?.value?.backup || 'none';
  
  // Handle legacy sms_activate entries
  const primary = primaryRaw === 'sms_activate' ? 'herosms' : primaryRaw;
  const backup = backupRaw === 'sms_activate' ? 'herosms' : backupRaw;
  
  return {
    primary: primary as 'herosms' | 'onlinesim',
    backup: backup as 'herosms' | 'onlinesim' | 'none',
    enable_backup: data?.value?.backup_enabled || data?.value?.enable_backup || false,
    auto_fallback: data?.value?.use_backup_on_failure || data?.value?.auto_fallback || false
  };
}

interface GetNumberAttemptResult {
  success: boolean;
  activationId?: string;
  phoneNumber?: string;
  actualPriceUSD?: number;
  error?: string;
  provider?: 'herosms' | 'onlinesim';
}

async function tryGetNumber(
  provider: HeroSmsProvider | OnlineSimProvider,
  providerName: 'herosms' | 'onlinesim',
  serviceCode: string,
  country: string,
  maxPriceUSD: number,
  operator?: string
): Promise<GetNumberAttemptResult> {
  console.log(`[${providerName}] Attempting to get number for ${serviceCode} in country ${country}`);
  
  if (providerName === 'onlinesim') {
    // Check if service and country are available on OnlineSim
    if (!isServiceAvailableOnOnlineSim(serviceCode)) {
      console.log(`[OnlineSim] Service ${serviceCode} not available`);
      return { success: false, error: 'SERVICE_NOT_AVAILABLE', provider: providerName };
    }
    if (!isCountryAvailableOnOnlineSim(country)) {
      console.log(`[OnlineSim] Country ${country} not available`);
      return { success: false, error: 'COUNTRY_NOT_AVAILABLE', provider: providerName };
    }
  }
  
  try {
    const result = await provider.getNumber(serviceCode, country, maxPriceUSD, operator);
    
    if (result.success) {
      console.log(`[${providerName}] Success: ${result.phoneNumber}`);
      return {
        success: true,
        activationId: result.activationId,
        phoneNumber: result.phoneNumber,
        actualPriceUSD: result.actualPriceUSD,
        provider: providerName
      };
    }
    
    console.log(`[${providerName}] Failed: ${result.error}`);
    return { success: false, error: result.error, provider: providerName };
  } catch (error) {
    console.error(`[${providerName}] Exception:`, error);
    return { success: false, error: 'NETWORK_ERROR', provider: providerName };
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    let service_code, country, operator, expectedPrice, bot_id, telegram_id;
    
    try {
      const body = await req.json();
      service_code = body.service_code;
      country = body.country || '73';
      operator = body.operator;
      expectedPrice = body.expectedPrice;
      bot_id = body.bot_id;
      telegram_id = body.telegram_id;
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
    
    if (!service_code || typeof service_code !== 'string' || service_code.length > 50) {
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Dados inválidos',
          message: 'O código do serviço é inválido.',
          code: ErrorCodes.INVALID_INPUT
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    if (country && (typeof country !== 'string' || country.length > 10)) {
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Dados inválidos',
          message: 'O código do país é inválido.',
          code: ErrorCodes.INVALID_INPUT
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    if (operator && (typeof operator !== 'string' || operator.length > 50)) {
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Dados inválidos',
          message: 'O operador é inválido.',
          code: ErrorCodes.INVALID_INPUT
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error('❌ Authorization header ausente');
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Não autenticado',
          message: 'Você precisa estar logado para criar uma ativação.',
          code: ErrorCodes.UNAUTHORIZED
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabaseClient = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: authHeader } }
    });

    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) {
      console.error('❌ Auth error:', userError);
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

    console.log(`✅ Usuário autenticado: ${user.id}`);

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // === ANTI-SPAM SYSTEM ===
    const ipAddress = req.headers.get('x-forwarded-for')?.split(',')[0] || 
                      req.headers.get('x-real-ip') || 'unknown';
    const userAgent = req.headers.get('user-agent') || 'unknown';
    const fingerprint = req.headers.get('x-fingerprint') || 'unknown';
    
    console.log('📥 Requisição recebida:', {
      service: service_code,
      country,
      operator: operator || 'any',
      ip: ipAddress,
    });

    // Rate Limiting
    const rateLimitCheck = await checkRateLimit(
      supabaseAdmin,
      user.id,
      ipAddress,
      'activation',
      { perHour: 5, perDay: 20 }
    );

    if (!rateLimitCheck.allowed) {
      await logAction(supabaseAdmin, user.id, ipAddress, userAgent, fingerprint, 'activation_rate_limited');
      
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Limite de ativações atingido',
          message: rateLimitCheck.reason || `Por favor, aguarde ${Math.ceil((rateLimitCheck.resetIn || 0) / 60)} minutos e tente novamente.`,
          code: ErrorCodes.RATE_LIMITED,
          resetIn: rateLimitCheck.resetIn
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Risk Score
    const riskScore = await calculateRiskScore(supabaseAdmin, user.id);
    if (riskScore > 80) {
      await applyAutoRestriction(supabaseAdmin, user.id, `Risk score crítico: ${riskScore}`, 120);
      await logAction(supabaseAdmin, user.id, ipAddress, userAgent, fingerprint, 'activation_blocked_high_risk', { riskScore });
      
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Atividade suspeita detectada',
          message: 'Sua conta foi temporariamente restrita por medidas de segurança.',
          code: ErrorCodes.HIGH_RISK
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Pattern Detection
    const pattern = await detectSuspiciousPattern(
      supabaseAdmin,
      user.id,
      ipAddress,
      userAgent,
      fingerprint
    );

    if (pattern.suspicious && pattern.reasons.length >= 2) {
      await applyAutoRestriction(supabaseAdmin, user.id, pattern.reasons.join(', '), 60);
      await logAction(supabaseAdmin, user.id, ipAddress, userAgent, fingerprint, 'activation_suspicious_pattern', { reasons: pattern.reasons });
      
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Comportamento suspeito detectado',
          message: 'Sua conta foi temporariamente suspensa.',
          code: ErrorCodes.SUSPICIOUS_PATTERN
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check active restrictions
    const { data: activeRestriction } = await supabaseAdmin
      .from('user_restrictions')
      .select('*')
      .eq('user_id', user.id)
      .gte('restricted_until', new Date().toISOString())
      .maybeSingle();

    if (activeRestriction) {
      const restrictedUntil = new Date(activeRestriction.restricted_until);
      const formattedDate = restrictedUntil.toLocaleString('pt-BR', {
        day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
      });
      
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Usuário temporariamente restrito',
          message: `Você está temporariamente impedido de comprar serviços até ${formattedDate}.`,
          code: ErrorCodes.USER_RESTRICTED
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch service details
    const { data: service, error: serviceError } = await supabaseAdmin
      .from('services')
      .select('service_name, price, profit_margin')
      .eq('service_code', service_code)
      .single();

    if (serviceError || !service) {
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Serviço não encontrado',
          message: 'O serviço solicitado não está disponível.',
          code: ErrorCodes.SERVICE_NOT_FOUND
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch price history
    const { data: servicePrice } = await supabaseAdmin
      .from('service_prices')
      .select('last_paid_price_usd, last_price_updated_at')
      .eq('service_code', service_code)
      .eq('country', country)
      .maybeSingle();

    // Get exchange rate
    const { data: exchangeRate } = await supabaseAdmin
      .from('exchange_rates')
      .select('rate')
      .eq('currency_from', 'USD')
      .eq('currency_to', 'BRL')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    const usdToBrl = exchangeRate?.rate || 5.50;
    
    // Get settings
    const [financialSettings, resellerSettings, smsProviderSettings] = await Promise.all([
      supabaseAdmin.from('system_settings').select('value').eq('key', 'financial').maybeSingle(),
      supabaseAdmin.from('system_settings').select('value').eq('key', 'reseller').maybeSingle(),
      getSmsProviderSettings(supabaseAdmin)
    ]);

    const globalMargin = financialSettings.data?.value?.profit_margin || 0;
    const pwaDiscount = financialSettings.data?.value?.pwaDiscount || 0;
    const resellerDiscount = resellerSettings.data?.value?.resellerDiscount || 0;
    
    // Get user profile
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('balance, is_pwa_user, source_bot_id')
      .eq('id', user.id)
      .single();
    
    const userSourceBotId = profile?.source_bot_id || null;
    
    // === RESELLER BOT HANDLING ===
    let resellerBot: { id: string; profit_margin: number; owner_id: string } | null = null;
    let resellerMargin = 0;
    
    if (bot_id) {
      const { data: botData } = await supabaseAdmin
        .from('telegram_bots')
        .select('id, profit_margin, owner_id')
        .eq('id', bot_id)
        .eq('status', 'approved')
        .eq('is_active', true)
        .maybeSingle();
      
      if (botData) {
        resellerBot = botData;
        resellerMargin = botData.profit_margin || 0;
        console.log(`✅ Reseller bot found: margin=${resellerMargin}%`);
      }
    }
    
    // Calculate price
    let priceToChargeBRL: number;
    let priceToChargeUSD: number;
    // Use individual margin if explicitly set (including 0), otherwise use global
    let marginOriginal = (service.profit_margin !== null && service.profit_margin !== undefined) ? Number(service.profit_margin) : globalMargin;
    let totalMargin = marginOriginal + resellerMargin;
    let isPWAUser = profile?.is_pwa_user || false;
    let priceBeforeDiscountBRL = 0;
    let basePriceBRL = 0;
    
    if (expectedPrice && expectedPrice > 0) {
      priceToChargeBRL = expectedPrice;
      priceToChargeUSD = priceToChargeBRL / usdToBrl;
      priceBeforeDiscountBRL = priceToChargeBRL;
      
      if (totalMargin > 0) {
        basePriceBRL = priceToChargeBRL / (1 + totalMargin / 100);
      } else {
        basePriceBRL = priceToChargeBRL;
      }
    } else {
      if (servicePrice?.last_paid_price_usd) {
        priceToChargeUSD = servicePrice.last_paid_price_usd;
        basePriceBRL = priceToChargeUSD * usdToBrl;
      } else {
        try {
          const { data: apiData } = await supabaseAdmin.functions.invoke("sms-metadata", {
            body: { type: "availability", service: service_code, country }
          });
          
          if (apiData?.price > 0) {
            basePriceBRL = Number(apiData.price);
            priceToChargeUSD = basePriceBRL / usdToBrl;
          } else {
            priceToChargeUSD = parseFloat(service.price);
            basePriceBRL = priceToChargeUSD * usdToBrl;
          }
        } catch (error) {
          priceToChargeUSD = parseFloat(service.price);
          basePriceBRL = priceToChargeUSD * usdToBrl;
        }
      }
      
      priceBeforeDiscountBRL = parseFloat((basePriceBRL * (1 + totalMargin / 100)).toFixed(2));
      
      if (!resellerBot && isPWAUser && pwaDiscount > 0) {
        priceToChargeBRL = parseFloat((priceBeforeDiscountBRL * (1 - pwaDiscount / 100)).toFixed(2));
      } else {
        priceToChargeBRL = priceBeforeDiscountBRL;
      }
    }
    
    const service_name = service.service_name;
    console.log(`💰 Cobrando: R$ ${priceToChargeBRL.toFixed(2)}`);

    // Check user balance
    const effectiveBotId = bot_id || userSourceBotId;
    let availableBalance: number;
    
    if (effectiveBotId) {
      const { data: botBalance } = await supabaseAdmin.rpc('get_bot_balance', {
        target_user_id: user.id,
        target_bot_id: effectiveBotId
      });
      availableBalance = parseFloat(botBalance || '0');
    } else {
      availableBalance = parseFloat(profile?.balance || '0');
    }

    if (availableBalance < priceToChargeBRL) {
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Saldo insuficiente',
          message: `Você precisa de R$ ${priceToChargeBRL.toFixed(2)} mas tem apenas R$ ${availableBalance.toFixed(2)}`,
          code: ErrorCodes.INSUFFICIENT_BALANCE
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Debit customer
    let deductSuccess: boolean;
    
    if (effectiveBotId) {
      const { data } = await supabaseAdmin.rpc('deduct_bot_balance', {
        target_user_id: user.id,
        target_bot_id: effectiveBotId,
        amount_delta: priceToChargeBRL
      });
      deductSuccess = !!data;
    } else {
      const { data } = await supabaseAdmin.rpc('deduct_balance', {
        target_user_id: user.id,
        amount_delta: priceToChargeBRL
      });
      deductSuccess = !!data;
    }

    if (!deductSuccess) {
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Erro ao processar pagamento',
          message: 'Não foi possível debitar o valor da sua conta.',
          code: ErrorCodes.DEBIT_FAILED
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Deducted R$ ${priceToChargeBRL} from user balance`);

    // Calculate max price for API
    const effectiveMargin = marginOriginal || globalMargin || 110;
    const costBasisBRL = priceToChargeBRL / (1 + effectiveMargin / 100);
    const costBasisUSD = costBasisBRL / usdToBrl;
    const maxPriceMultiplier = financialSettings.data?.value?.max_price_multiplier || 1.5;
    const maxPriceUSD = costBasisUSD * maxPriceMultiplier;
    
    console.log(`💰 maxPrice=$${maxPriceUSD.toFixed(2)} (${maxPriceMultiplier}x)`);

    // === SMS PROVIDER LOGIC WITH FALLBACK ===
    console.log(`🔧 SMS Provider Settings: primary=${smsProviderSettings.primary}, backup=${smsProviderSettings.backup}, fallback=${smsProviderSettings.auto_fallback}`);
    
    const heroSmsApiKey = Deno.env.get('HEROSMS_API_KEY');
    const onlineSimApiKey = Deno.env.get('ONLINESIM_API_KEY');
    
    const heroSmsProvider = heroSmsApiKey ? new HeroSmsProvider(heroSmsApiKey) : null;
    const onlineSimProvider = onlineSimApiKey ? new OnlineSimProvider(onlineSimApiKey) : null;

    let attemptResult: GetNumberAttemptResult = { success: false, error: 'NO_PROVIDER' };
    let usedProvider: 'herosms' | 'onlinesim' = smsProviderSettings.primary;
    let xPriceCaptured = false;
    let actualPriceUSD: number | null = null;
    
    // Try primary provider
    if (smsProviderSettings.primary === 'herosms' && heroSmsProvider) {
      attemptResult = await tryGetNumber(heroSmsProvider, 'herosms', service_code, country, maxPriceUSD, operator);
      usedProvider = 'herosms';
      if (attemptResult.actualPriceUSD) {
        actualPriceUSD = attemptResult.actualPriceUSD;
        xPriceCaptured = true;
      }
    } else if (smsProviderSettings.primary === 'onlinesim' && onlineSimProvider) {
      attemptResult = await tryGetNumber(onlineSimProvider, 'onlinesim', service_code, country, maxPriceUSD);
      usedProvider = 'onlinesim';
    }
    
    // Try backup if primary failed and fallback is enabled
    // DEBUG: Log fallback settings and error for troubleshooting
    console.log(`🔍 Fallback check: success=${attemptResult.success}, error="${attemptResult.error}", enable_backup=${smsProviderSettings.enable_backup}, auto_fallback=${smsProviderSettings.auto_fallback}, backup=${smsProviderSettings.backup}`);
    
    if (!attemptResult.success && smsProviderSettings.enable_backup && smsProviderSettings.auto_fallback && smsProviderSettings.backup !== 'none') {
      // Use includes/startsWith for more robust error matching (provider may return variants like "NO_BALANCE:0.00")
      const errorStr = (attemptResult.error || '').toUpperCase();
      const shouldTryBackup = errorStr.includes('NO_NUMBERS') || 
                               errorStr.includes('NO_BALANCE') ||
                               errorStr.includes('NETWORK_ERROR') ||
                               errorStr.includes('SERVICE_NOT_AVAILABLE') ||
                               errorStr.includes('COUNTRY_NOT_AVAILABLE') ||
                               errorStr.includes('NO_NUMBER') ||  // Alternative format
                               errorStr.includes('WRONG_SERVICE') ||
                               errorStr.includes('WRONG_COUNTRY') ||
                               errorStr.includes('NO_ACTIVATION') ||
                               errorStr === 'UNKNOWN_ERROR';
      
      console.log(`🔍 shouldTryBackup=${shouldTryBackup} for error="${errorStr}"`);
      
      if (shouldTryBackup) {
        console.log(`🔄 Primary provider failed with "${attemptResult.error}", attempting backup: ${smsProviderSettings.backup}`);
        
        if (smsProviderSettings.backup === 'herosms' && heroSmsProvider) {
          console.log(`🔄 Trying HeroSMS as backup...`);
          attemptResult = await tryGetNumber(heroSmsProvider, 'herosms', service_code, country, maxPriceUSD, operator);
          usedProvider = 'herosms';
          console.log(`🔄 HeroSMS backup result: success=${attemptResult.success}, error=${attemptResult.error}`);
          if (attemptResult.actualPriceUSD) {
            actualPriceUSD = attemptResult.actualPriceUSD;
            xPriceCaptured = true;
          }
        } else if (smsProviderSettings.backup === 'onlinesim' && onlineSimProvider) {
          console.log(`🔄 Trying OnlineSim as backup...`);
          attemptResult = await tryGetNumber(onlineSimProvider, 'onlinesim', service_code, country, maxPriceUSD);
          usedProvider = 'onlinesim';
          console.log(`🔄 OnlineSim backup result: success=${attemptResult.success}, error=${attemptResult.error}`);
        } else {
          console.log(`⚠️ Backup provider ${smsProviderSettings.backup} not available or not initialized`);
        }
      } else {
        console.log(`⚠️ Error "${errorStr}" not in fallback list, skipping backup attempt`);
      }
    } else if (!attemptResult.success) {
      console.log(`⚠️ Fallback not attempted: enable_backup=${smsProviderSettings.enable_backup}, auto_fallback=${smsProviderSettings.auto_fallback}, backup=${smsProviderSettings.backup}`);
    }

    // Refund helper function
    const refundCustomer = async () => {
      if (effectiveBotId) {
        await supabaseAdmin.rpc('increment_bot_balance', {
          target_user_id: user.id,
          target_bot_id: effectiveBotId,
          amount_delta: priceToChargeBRL
        });
      } else {
        await supabaseAdmin.rpc('increment_balance', {
          target_user_id: user.id,
          amount_delta: priceToChargeBRL
        });
      }
    };
    
    // Handle specific errors
    if (!attemptResult.success) {
      await refundCustomer();
      
      if (attemptResult.error === 'NO_BALANCE') {
        await logAction(supabaseAdmin, user.id, ipAddress, userAgent, fingerprint, 'activation_provider_no_balance', { service_code, country });
        return new Response(
          JSON.stringify({ 
            success: false,
            error: 'Serviço temporariamente indisponível',
            message: 'Sem saldo no provedor. Seu saldo foi reembolsado. Tente novamente em alguns minutos.',
            code: ErrorCodes.PROVIDER_NO_BALANCE
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      if (attemptResult.error === 'MAX_PRICE_EXCEEDED') {
        const maxPriceBRL = maxPriceUSD * usdToBrl * (1 + marginOriginal / 100);
        return new Response(
          JSON.stringify({ 
            success: false,
            error: 'Preço excede o limite máximo',
            message: `Preço atual excede o limite máximo (R$ ${maxPriceBRL.toFixed(2)}).`,
            code: ErrorCodes.MAX_PRICE_EXCEEDED
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Números indisponíveis',
          message: 'Não há números disponíveis para este serviço no momento.',
          code: ErrorCodes.NO_NUMBERS_AVAILABLE
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    const activationId = attemptResult.activationId!;
    const phoneNumber = attemptResult.phoneNumber!;
    
    console.log(`✅ Successfully obtained number: ${phoneNumber} from ${usedProvider}`);
    
    // Update service_prices if we captured actual price (only for SMS Activate)
    if (xPriceCaptured && actualPriceUSD !== null) {
      await supabaseAdmin
        .from('service_prices')
        .upsert({
          service_code: service_code,
          country: country,
          last_paid_price_usd: actualPriceUSD,
          last_price_updated_at: new Date().toISOString()
        }, { onConflict: 'service_code,country' });
    }

    // Create activation record
    let activation;
    try {
      const { data, error: activationError } = await supabaseAdmin
        .from('activations')
        .insert({
          user_id: user.id,
          service_code,
          service_name,
          phone_number: phoneNumber,
          activation_id: activationId,
          price: priceToChargeBRL,
          status: 'waiting_sms',
          expires_at: new Date(Date.now() + 20 * 60 * 1000).toISOString(),
          source_bot_id: bot_id || userSourceBotId,
        })
        .select()
        .single();

      if (activationError) throw activationError;
      activation = data;
    } catch (dbError) {
      console.error('Database error creating activation:', dbError);
      await refundCustomer();
      
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Erro no banco de dados',
          message: 'Não foi possível criar a ativação. Seu saldo foi reembolsado.',
          code: ErrorCodes.DATABASE_ERROR
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create transaction with provider info
    await supabaseAdmin
      .from('transactions')
      .insert({
        user_id: user.id,
        type: 'purchase',
        amount: priceToChargeBRL,
        status: 'completed',
        description: `Ativação ${service_name}${resellerBot ? ' (via revendedor)' : ''}`,
        source_bot_id: bot_id || userSourceBotId,
        metadata: {
          activation_id: activationId,
          service_code,
          country,
          operator: operator || 'any',
          sms_provider: usedProvider,
          charged_price_usd: priceToChargeUSD,
          actual_api_cost_usd: xPriceCaptured ? actualPriceUSD : null,
          exchange_rate_used: usdToBrl,
          margin_applied: marginOriginal,
          reseller_margin_applied: resellerMargin,
          total_margin_applied: totalMargin,
          bot_id: resellerBot?.id || null,
          pwa_user: isPWAUser,
        },
        completed_at: new Date().toISOString(),
      });

    // === RESELLER COMMISSION HANDLING ===
    if (resellerBot && activation) {
      const platformFullPriceBRL = basePriceBRL * (1 + marginOriginal / 100);
      const resellerCostBRL = platformFullPriceBRL * (1 - resellerDiscount / 100);
      const resellerProfitBRL = parseFloat((priceToChargeBRL - resellerCostBRL).toFixed(2));
      const estimatedApiCostBRL = basePriceBRL;
      const platformRevenueBRL = parseFloat((resellerCostBRL - estimatedApiCostBRL).toFixed(2));
      
      await supabaseAdmin
        .from('bot_sales')
        .insert({
          bot_id: resellerBot.id,
          activation_id: activation.id,
          customer_telegram_id: telegram_id || 0,
          price_charged: priceToChargeBRL,
          base_price: resellerCostBRL,
          reseller_margin: resellerMargin,
          bot_profit: resellerProfitBRL,
          platform_revenue: platformRevenueBRL,
        });
      
      const { data: currentBot } = await supabaseAdmin
        .from('telegram_bots')
        .select('total_sales, total_revenue')
        .eq('id', resellerBot.id)
        .single();
      
      if (currentBot) {
        await supabaseAdmin
          .from('telegram_bots')
          .update({
            total_sales: (currentBot.total_sales || 0) + 1,
            total_revenue: parseFloat(((currentBot.total_revenue || 0) + priceToChargeBRL).toFixed(2)),
          })
          .eq('id', resellerBot.id);
      }
    }

    // Record rate limit action AFTER successful activation
    await recordRateLimitAction(supabaseAdmin, user.id, ipAddress, 'activation');
    
    // Log success
    await logAction(supabaseAdmin, user.id, ipAddress, userAgent, fingerprint, 'activation_created', {
      activation_id: activationId,
      service_code,
      price: priceToChargeBRL,
      sms_provider: usedProvider
    });

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          id: activation.id,
          activation_id: activationId,
          phone_number: phoneNumber,
          service_name,
          service_code,
          price: priceToChargeBRL,
          status: 'waiting_sms',
          created_at: activation.created_at,
          expires_at: activation.expires_at,
          sms_provider: usedProvider,
        },
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('❌ ERROR in create-activation:', error);
    
    return new Response(
      JSON.stringify({ 
        success: false,
        error: 'Erro ao criar ativação',
        message: error instanceof Error ? error.message : 'Erro desconhecido.',
        code: ErrorCodes.UNKNOWN_ERROR
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
