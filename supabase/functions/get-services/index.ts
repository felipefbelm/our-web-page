import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { isServiceAvailableOnOnlineSim, SERVICE_MAPPING, COUNTRY_MAPPING } from "../_shared/sms-providers.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Fetch prices from OnlineSim for Brazil
async function fetchOnlineSimPrices(apiKey: string): Promise<Record<string, { cost: number; count: number }>> {
  const prices: Record<string, { cost: number; count: number }> = {};
  
  try {
    // OnlineSim's getNumbersStats endpoint returns availability and prices per country
    const url = `https://onlinesim.io/api/getNumbersStats.php?apikey=${apiKey}&country=55`; // 55 = Brazil country code
    const response = await fetch(url);
    const data = await response.json();
    
    console.log('[OnlineSim] getNumbersStats response (first 800 chars):', JSON.stringify(data).substring(0, 800));
    
    // OnlineSim response doesn't have response=1 for getNumbersStats, it returns data directly
    // Map OnlineSim service slugs back to SMS-Activate codes
    const reverseMapping: Record<string, string | undefined> = {};
    for (const [code, mapping] of Object.entries(SERVICE_MAPPING)) {
      if (mapping.onlinesim) {
        reverseMapping[mapping.onlinesim.toLowerCase()] = code;
      }
    }
    console.log('[OnlineSim] Reverse mapping sample:', Object.entries(reverseMapping).slice(0, 5));

    const findCodeByServiceName = (serviceNameRaw: unknown): string | undefined => {
      const serviceName = String(serviceNameRaw ?? '').toLowerCase();
      if (!serviceName) return undefined;

      // Match by any meaningful token in our display name (handles e.g. "Twitter/X" vs "Twitter")
      for (const [code, mapping] of Object.entries(SERVICE_MAPPING)) {
        if (!mapping.onlinesim) continue;

        const tokens = String(mapping.name)
          .toLowerCase()
          .split(/[^a-z0-9]+/)
          .filter((t) => t.length >= 3);

        if (tokens.some((t) => serviceName.includes(t))) {
          return code;
        }
      }

      return undefined;
    };

    // Process services from response - keys are like "service_google" and entries may contain a "slug" field
    if (data.services && typeof data.services === 'object') {
      for (const [serviceKey, serviceData] of Object.entries(data.services as Record<string, any>)) {
        if (!serviceData) continue;

        // OnlineSim commonly uses keys like "service_google" but sometimes the slug is numeric (e.g. Facebook)
        const keySlug = serviceKey.startsWith('service_') ? serviceKey.slice('service_'.length) : serviceKey;
        const slug = String(serviceData.slug ?? keySlug).toLowerCase();

        let smsActivateCode = reverseMapping[slug];

        // Fallback: when slug is numeric or non-standard, match by provider's human-readable service name
        if (!smsActivateCode) {
          smsActivateCode = findCodeByServiceName(serviceData.service);
          if (smsActivateCode) {
            console.log(`[OnlineSim] Matched by name "${serviceData.service}" -> ${smsActivateCode} (slug=${slug})`);
          }
        }

        if (!smsActivateCode) continue;

        const cost = parseFloat(String(serviceData.price ?? serviceData.cost ?? '0'));
        const count = parseInt(String(serviceData.count ?? '0'));

        if (cost > 0) {
          prices[smsActivateCode] = { cost, count };
          console.log(`[OnlineSim] Mapped ${slug} -> ${smsActivateCode}: $${cost}, count=${count}`);
        }
      }
    }
    
    console.log(`[OnlineSim] Successfully mapped ${Object.keys(prices).length} services`);
  } catch (error) {
    console.error('[OnlineSim] Error fetching prices:', error);
  }
  
  return prices;
}

// Fetch prices from HeroSMS for Brazil
async function fetchHeroSmsPrices(apiKey: string): Promise<Record<string, { cost: number; count: number }>> {
  const prices: Record<string, { cost: number; count: number }> = {};
  
  try {
    const response = await fetch(
      `https://hero-sms.com/stubs/handler_api.php?api_key=${apiKey}&action=getPrices&country=73`
    );
    const text = await response.text();
    
    if (text.includes('BAD_') || !text.trim().startsWith('{')) {
      console.error('[HeroSMS] Error response:', text.substring(0, 100));
      return prices;
    }
    
    const data = JSON.parse(text);
    const brazilPrices = data["73"] || {};
    
    for (const [code, priceInfo] of Object.entries(brazilPrices as Record<string, any>)) {
      if (priceInfo) {
        prices[code] = {
          cost: parseFloat(priceInfo.cost?.toString() || '0'),
          count: parseInt(priceInfo.count?.toString() || '0'),
        };
      }
    }
  } catch (error) {
    console.error('[HeroSMS] Error fetching prices:', error);
  }
  
  return prices;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const heroSmsApiKey = Deno.env.get('HEROSMS_API_KEY');
    const onlineSimApiKey = Deno.env.get('ONLINESIM_API_KEY');
    
    if (!heroSmsApiKey) {
      throw new Error('HEROSMS_API_KEY not configured');
    }

    // Get Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get SMS provider settings FIRST
    const { data: providerSettings } = await supabase
      .from('system_settings')
      .select('value')
      .eq('key', 'sms_provider')
      .maybeSingle();
    
    const rawProvider = providerSettings?.value?.primary_provider || 'herosms';
    const primaryProvider = rawProvider === 'sms_activate' ? 'herosms' : rawProvider;
    console.log(`Primary SMS provider: ${primaryProvider}`);

    // Fetch services list from HeroSMS (always needed for service names)
    const servicesResponse = await fetch(
      `https://hero-sms.com/stubs/handler_api.php?api_key=${heroSmsApiKey}&action=getServicesList&lang=en`
    );
    
    if (!servicesResponse.ok) {
      throw new Error(`HeroSMS API returned status ${servicesResponse.status}`);
    }
    
    const servicesText = await servicesResponse.text();
    
    if (servicesText.includes('BAD_KEY') || 
        servicesText.includes('BAD_ACTION') || 
        servicesText.includes('Ошибка') || 
        servicesText.includes('Error') ||
        !servicesText.trim().startsWith('{')) {
      throw new Error(`HeroSMS API error: ${servicesText.substring(0, 100)}`);
    }
    
    let servicesList;
    try {
      servicesList = JSON.parse(servicesText);
    } catch (parseError) {
      console.error('Failed to parse services response:', servicesText.substring(0, 200));
      const errorMsg = parseError instanceof Error ? parseError.message : String(parseError);
      throw new Error(`Invalid JSON response from HeroSMS API: ${errorMsg}`);
    }
    
    if (servicesList.status !== 'success' || !servicesList.services) {
      throw new Error('Invalid response from getServicesList');
    }

    // Fetch prices based on primary provider
    let primaryPrices: Record<string, { cost: number; count: number }> = {};
    let fallbackPrices: Record<string, { cost: number; count: number }> = {};
    
    if (primaryProvider === 'onlinesim' && onlineSimApiKey) {
      console.log('[get-services] Fetching prices from OnlineSim (primary)...');
      primaryPrices = await fetchOnlineSimPrices(onlineSimApiKey);
      console.log(`[OnlineSim] Got prices for ${Object.keys(primaryPrices).length} services`);
      
      // Also fetch HeroSMS as fallback for services not on OnlineSim
      console.log('[get-services] Fetching prices from HeroSMS (fallback)...');
      fallbackPrices = await fetchHeroSmsPrices(heroSmsApiKey);
      console.log(`[HeroSMS] Got prices for ${Object.keys(fallbackPrices).length} services`);
    } else {
      console.log('[get-services] Fetching prices from HeroSMS (primary)...');
      primaryPrices = await fetchHeroSmsPrices(heroSmsApiKey);
      console.log(`[HeroSMS] Got prices for ${Object.keys(primaryPrices).length} services`);
    }

    // Preserve existing admin-configured fields
    // Supabase has a hard limit, so we need to paginate
    let allExistingServices: any[] = [];
    let offset = 0;
    const pageSize = 1000;
    
    while (true) {
      const { data: page, error: pageError } = await supabase
        .from('services')
        .select('service_code, is_active, profit_margin, category, icon, price')
        .range(offset, offset + pageSize - 1);
      
      if (pageError) {
        console.error('Failed to fetch existing services - aborting sync to preserve admin configs:', pageError);
        throw new Error('Cannot sync services: failed to fetch existing configurations');
      }
      
      if (!page || page.length === 0) break;
      
      allExistingServices = allExistingServices.concat(page);
      offset += pageSize;
      
      // Safety check to prevent infinite loop
      if (offset > 10000) break;
    }
    
    const existingMap = new Map<string, any>(allExistingServices.map((s: any) => [s.service_code, s]));
    console.log(`Preserving admin configs for ${existingMap.size} existing services`);

    // Map services with their prices
    const servicesToCache = servicesList.services.map((service: any) => {
      const existing = existingMap.get(service.code);
      const isAvailableOnOnlineSim = isServiceAvailableOnOnlineSim(service.code);
      
      // Determine which price to use
      let priceInfo = primaryPrices[service.code];
      let priceSource = primaryProvider;
      
      // If OnlineSim is primary but doesn't have this service, use HeroSMS
      if (primaryProvider === 'onlinesim' && !priceInfo && !isAvailableOnOnlineSim) {
        priceInfo = fallbackPrices[service.code];
        priceSource = 'herosms';
      }
      
      // If still no price from primary, try fallback
      if (!priceInfo && primaryProvider === 'onlinesim') {
        priceInfo = fallbackPrices[service.code];
        priceSource = 'herosms';
      }

      const apiCost = priceInfo?.cost || 0;
      const existingPrice = existing?.price ? parseFloat(existing.price.toString()) : 0;
      const finalPrice = apiCost > 0 ? apiCost : existingPrice;

      // Debug log for priority services
      if (['wa', 'tg', 'go'].includes(service.code)) {
        console.log(`Service ${service.code}: source=${priceSource}, apiCost=${apiCost}, existingPrice=${existingPrice}, finalPrice=${finalPrice}, existingMargin=${existing?.profit_margin}`);
      }

      const normalizedServiceName = service.code === 'go' ? 'Google' : service.name;

      return {
        service_code: service.code,
        service_name: normalizedServiceName,
        category: existing?.category ?? 'geral',
        price: finalPrice,
        available_count: priceInfo?.count || 0,
        is_active: existing?.is_active ?? true,
        profit_margin: existing?.profit_margin ?? null,
        icon: existing?.icon ?? null,
        last_updated: new Date().toISOString(),
      };
    });

    // Upsert services
    const { error } = await supabase
      .from('services')
      .upsert(servicesToCache, { onConflict: 'service_code' });

    if (error) {
      console.error('Error caching services:', error);
    }

    // Get exchange rate
    const { data: exchangeRate } = await supabase
      .from('exchange_rates')
      .select('rate')
      .eq('currency_from', 'USD')
      .eq('currency_to', 'BRL')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    const usdToBrl = exchangeRate?.rate || 5.50;
    console.log('Using exchange rate USD to BRL:', usdToBrl);

    // Get financial settings
    const { data: financialSettings } = await supabase
      .from('system_settings')
      .select('value')
      .eq('key', 'financial')
      .maybeSingle();

    const { data: resellerSettings } = await supabase
      .from('system_settings')
      .select('value')
      .eq('key', 'reseller')
      .maybeSingle();

    const globalMargin = financialSettings?.value?.profit_margin || 0;
    const pwaDiscount = financialSettings?.value?.pwaDiscount || 0;
    const resellerDiscount = resellerSettings?.value?.reseller_discount || 0;
    console.log('Global profit margin:', globalMargin, '%');

    // Convert prices to BRL
    const activeServices = servicesToCache.filter((s: any) => s.is_active);
    
    const servicesInBRL = activeServices.map((service: any) => {
      const priceUSD = parseFloat(service.price) || 0;
      const basePrice = priceUSD * usdToBrl;
      
      // Use individual margin if explicitly set (including 0), otherwise use global
      const hasIndividualMargin = service.profit_margin !== null && service.profit_margin !== undefined;
      const margin = hasIndividualMargin ? Number(service.profit_margin) : globalMargin;
      
      // Debug log for priority services
      if (['wa', 'tg', 'go'].includes(service.service_code)) {
        console.log(`[Margin Debug] ${service.service_code}: profit_margin=${service.profit_margin}, hasIndividual=${hasIndividualMargin}, appliedMargin=${margin}%`);
      }
      
      const finalPrice = basePrice * (1 + margin / 100);
      const resellerPrice = finalPrice * (1 - resellerDiscount / 100);
      const availableOnOnlineSim = isServiceAvailableOnOnlineSim(service.service_code);
      
      return {
        ...service,
        price: parseFloat(finalPrice.toFixed(2)),
        reseller_price: parseFloat(resellerPrice.toFixed(2)),
        reseller_discount: resellerDiscount,
        base_price_usd: priceUSD,
        base_price_brl: parseFloat(basePrice.toFixed(2)),
        applied_margin: margin,
        exchange_rate: usdToBrl,
        available_on_onlinesim: availableOnOnlineSim,
        unavailable_on_primary: primaryProvider === 'onlinesim' && !availableOnOnlineSim
      };
    }).sort((a: any, b: any) => a.service_name.localeCompare(b.service_name));

    return new Response(
      JSON.stringify({
        services: servicesInBRL,
        primary_provider: primaryProvider
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in get-services:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
