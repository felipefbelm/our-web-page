import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { 
  HeroSmsProvider, 
  OnlineSimProvider, 
  SERVICE_MAPPING,
  COUNTRY_MAPPING,
  isServiceAvailableOnOnlineSim,
  isCountryAvailableOnOnlineSim
} from "../_shared/sms-providers.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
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

    const { type, country = '73', service } = body;
    
    const validTypes = ['countries', 'operators', 'availability', 'prices'];
    if (!type || !validTypes.includes(type)) {
      return new Response(
        JSON.stringify({ error: 'Invalid type parameter. Must be: countries, operators, availability, or prices' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!/^\d+$/.test(String(country))) {
      return new Response(
        JSON.stringify({ error: 'Invalid country parameter. Must be numeric.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get provider settings
    const providerSettings = await getSmsProviderSettings(supabase);
    console.log(`Provider settings: primary=${providerSettings.primary}`);

    const heroSmsApiKey = Deno.env.get('HEROSMS_API_KEY');
    const onlineSimApiKey = Deno.env.get('ONLINESIM_API_KEY');

    // Helper: Get exchange rate and margins
    const getMarginAndRate = async (serviceCode?: string) => {
      const { data: exchangeRate } = await supabase
        .from('exchange_rates')
        .select('rate')
        .eq('currency_from', 'USD')
        .eq('currency_to', 'BRL')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      const exchange_rate = Number(exchangeRate?.rate ?? 5.50);
      
      const { data: settings } = await supabase
        .from('system_settings')
        .select('value')
        .eq('key', 'financial')
        .maybeSingle();
      const globalMargin = Number(settings?.value?.profit_margin ?? 0);
      const maxPriceMultiplier = Number(settings?.value?.max_price_multiplier ?? 2.5);
      
      let margin = globalMargin;
      if (serviceCode) {
        const { data: svc } = await supabase
          .from('services')
          .select('profit_margin')
          .eq('service_code', serviceCode)
          .maybeSingle();
        // Use individual margin if explicitly set (including 0), otherwise use global
        if (svc?.profit_margin !== null && svc?.profit_margin !== undefined) {
          margin = Number(svc.profit_margin);
        }
      }
      
      return { exchange_rate, margin, maxPriceMultiplier };
    };

    // ========== COUNTRIES ==========
    if (type === 'countries') {
      // Always use HeroSMS for countries as it's our base mapping
      if (!heroSmsApiKey) throw new Error('Missing HEROSMS_API_KEY');
      
      const res = await fetch(`https://hero-sms.com/stubs/handler_api.php?api_key=${heroSmsApiKey}&action=getCountries&lang=en`);
      const text = await res.text();
      if (text.includes('BAD_')) throw new Error(text);
      const json = JSON.parse(text);
      
      const countries = Object.values(json).map((c: any) => {
        const countryId = String(c.id ?? c);
        return { 
          id: countryId, 
          name: c.eng ?? c.name ?? String(c.id),
          available_on_onlinesim: isCountryAvailableOnOnlineSim(countryId)
        };
      });
      
      return new Response(JSON.stringify({ countries, provider: 'herosms' }), { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      });
    }

    // ========== OPERATORS ==========
    if (type === 'operators') {
      // OnlineSim doesn't have operator selection, use HeroSMS
      if (!heroSmsApiKey) throw new Error('Missing HEROSMS_API_KEY');
      
      const res = await fetch(`https://hero-sms.com/stubs/handler_api.php?api_key=${heroSmsApiKey}&action=getOperators&country=${country}`);
      const text = await res.text();
      if (text.includes('BAD_')) throw new Error(text);
      const json = JSON.parse(text);
      
      let ops: string[] = [];
      if (Array.isArray(json)) {
        ops = json;
      } else if (json?.countryOperators?.[String(country)]) {
        ops = json.countryOperators[String(country)];
      } else if (typeof json === 'object') {
        ops = Object.keys(json);
      }
      
      const operatorNames: Record<string, string> = {
        'vivo': 'Vivo', 'claro': 'Claro', 'tim': 'TIM', 'oi': 'Oi',
        'algartelecom': 'Algar Telecom', 'correios_celular': 'Correios Celular',
        'surf': 'Surf Telecom', 'vodafone': 'Vodafone', 'nlt': 'NLT',
        'arqia': 'Arqia', 'cellular': 'Cellular', 'links_field': 'Links Field'
      };
      
      ops = ops.map(code => operatorNames[code.toLowerCase()] || code);
      return new Response(JSON.stringify({ operators: ops }), { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      });
    }

    // ========== AVAILABILITY ==========
    if (type === 'availability') {
      if (!service) {
        return new Response(JSON.stringify({ error: 'Service code required' }), { 
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        });
      }
      
      const { exchange_rate, margin, maxPriceMultiplier } = await getMarginAndRate(service);
      
      // Calculate price with margin
      const calculatePrice = (costUSD: number) => {
        const base_brl = costUSD * exchange_rate;
        return Number((base_brl * (1 + margin / 100)).toFixed(2));
      };
      
      let price_brl = 0;
      let available_count = 0;
      let price_tier = 'base';
      let usedProvider = providerSettings.primary;
      let serviceAvailableOnProvider = true;
      
      // Check service availability based on provider
      if (providerSettings.primary === 'onlinesim') {
        if (!isServiceAvailableOnOnlineSim(service)) {
          serviceAvailableOnProvider = false;
          console.log(`Service ${service} not available on OnlineSim, falling back to HeroSMS`);
          usedProvider = 'herosms';
        } else if (!isCountryAvailableOnOnlineSim(country)) {
          serviceAvailableOnProvider = false;
          console.log(`Country ${country} not available on OnlineSim, falling back to HeroSMS`);
          usedProvider = 'herosms';
        }
      }
      
      // Fetch from the appropriate provider
      if (usedProvider === 'onlinesim' && onlineSimApiKey && serviceAvailableOnProvider) {
        console.log(`Fetching availability from OnlineSim for ${service} in country ${country}`);
        
        try {
          const onlineSimService = SERVICE_MAPPING[service.toLowerCase()]?.onlinesim;
          const onlineSimCountry = COUNTRY_MAPPING[country]?.onlinesim;
          
          if (onlineSimService && onlineSimCountry) {
            const url = `https://onlinesim.io/api/getTariffs.php?apikey=${onlineSimApiKey}`;
            const res = await fetch(url);
            const data = await res.json();
            
            if (data.response === 1 && data.services) {
              for (const [serviceName, serviceData] of Object.entries(data.services as Record<string, any>)) {
                if (serviceName.toLowerCase() === onlineSimService.toLowerCase()) {
                  const costUSD = parseFloat(serviceData.price) || 0;
                  price_brl = calculatePrice(costUSD);
                  available_count = serviceData.count || 0;
                  break;
                }
              }
            }
          }
        } catch (error) {
          console.error('OnlineSim error:', error);
          // Fall back to HeroSMS
          usedProvider = 'herosms';
        }
      }
      
      // Use HeroSMS (primary or fallback)
      if ((usedProvider === 'herosms' || (available_count === 0 && providerSettings.auto_fallback)) && heroSmsApiKey) {
        console.log(`Fetching availability from HeroSMS for ${service} in country ${country}`);
        usedProvider = 'herosms';
        
        const res = await fetch(`https://hero-sms.com/stubs/handler_api.php?api_key=${heroSmsApiKey}&action=getPrices&country=${country}`);
        const text = await res.text();
        
        if (!text.includes('BAD_')) {
          const pricesData = JSON.parse(text);
          
          const countryCandidates = [String(country), String(Number(country)), '0'];
          let countryData: any = undefined;
          for (const key of countryCandidates) {
            if (pricesData && pricesData[key]) { countryData = pricesData[key]; break; }
          }
          
          const serviceCandidates = [String(service), String(service).toLowerCase(), String(service).toUpperCase()];
          let serviceData: any = undefined;
          for (const s of serviceCandidates) {
            if (countryData && countryData[s]) { serviceData = countryData[s]; break; }
          }
          
          if (serviceData) {
            const baseCost = Number(serviceData.cost ?? '0');
            const baseCount = parseInt(serviceData.count ?? '0');
            
            if (baseCount > 0) {
              price_brl = calculatePrice(baseCost);
              available_count = baseCount;
            } else {
              // Check premium availability
              try {
                const statusRes = await fetch(`https://hero-sms.com/stubs/handler_api.php?api_key=${heroSmsApiKey}&action=getNumbersStatus&country=${country}&operator=any`);
                const statusText = await statusRes.text();
                
                if (!statusText.includes('BAD_')) {
                  const statusData = JSON.parse(statusText);
                  const candidates = [
                    `${service}_${country}`,
                    `${service.toLowerCase()}_${country}`,
                    `${service.toUpperCase()}_${country}`
                  ];

                  for (const key of candidates) {
                    if (statusData[key] && typeof statusData[key] === 'number') {
                      available_count = Number(statusData[key]);
                      price_brl = calculatePrice(baseCost * maxPriceMultiplier);
                      price_tier = 'premium';
                      break;
                    }
                  }
                }
              } catch (e) {
                console.error('Error checking premium tier:', e);
              }
            }
          }
        }
      }
      
      // Check if service is available on OnlineSim for display purposes
      const availableOnOnlineSim = isServiceAvailableOnOnlineSim(service) && isCountryAvailableOnOnlineSim(country);
      
      return new Response(JSON.stringify({ 
        available_count,
        price: price_brl,
        applied_margin: margin,
        exchange_rate,
        price_tier,
        provider: usedProvider,
        available_on_onlinesim: availableOnOnlineSim
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // ========== PRICES ==========
    if (type === 'prices') {
      if (!service) {
        return new Response(JSON.stringify({ error: 'Service code required' }), { 
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        });
      }
      
      // Always use HeroSMS for prices as it has the complete country list
      if (!heroSmsApiKey) throw new Error('Missing HEROSMS_API_KEY');
      
      console.log(`Fetching prices for service ${service}...`);
      const [pricesRes, countriesRes, statusRes] = await Promise.all([
        fetch(`https://hero-sms.com/stubs/handler_api.php?api_key=${heroSmsApiKey}&action=getPrices&service=${service}`),
        fetch(`https://hero-sms.com/stubs/handler_api.php?api_key=${heroSmsApiKey}&action=getCountries&lang=en`),
        fetch(`https://hero-sms.com/stubs/handler_api.php?api_key=${heroSmsApiKey}&action=getNumbersStatus`)
      ]);
      
      const pricesText = await pricesRes.text();
      const countriesText = await countriesRes.text();
      const statusText = await statusRes.text();
      
      if (pricesText.includes('BAD_')) throw new Error(pricesText);
      
      const pricesData = JSON.parse(pricesText);
      
      // Parse real availability
      let realAvailability: Record<string, number> = {};
      try {
        if (!statusText.includes('BAD_')) {
          const statusData = JSON.parse(statusText);
          const serviceLC = service.toLowerCase();
          for (const [key, count] of Object.entries(statusData)) {
            if (typeof count === 'number' || (typeof count === 'string' && !isNaN(Number(count)))) {
              const parts = key.split('_');
              if (parts.length >= 2) {
                const serviceCode = parts[0].toLowerCase();
                const countryId = parts[parts.length - 1];
                if (serviceCode === serviceLC) {
                  realAvailability[countryId] = typeof count === 'number' ? count : Number(count);
                }
              }
            }
          }
        }
      } catch (e) {
        console.error('Error parsing status data:', e);
      }
      
      // Parse country names
      let countryNamesMap: Record<string, string> = {};
      try {
        if (!countriesText.includes('BAD_')) {
          const countriesJson = JSON.parse(countriesText);
          for (const [key, data] of Object.entries(countriesJson)) {
            const countryData = data as { id?: number; eng?: string; name?: string };
            const countryId = String(countryData.id ?? key);
            const countryName = countryData.eng || countryData.name || '';
            if (countryName) {
              countryNamesMap[countryId] = countryName;
            }
          }
        }
      } catch (e) {
        console.error('Error parsing country names:', e);
      }
      
      // Build prices object with OnlineSim availability flag
      const prices: Record<string, { cost: number; count: number; name: string; available_on_onlinesim: boolean }> = {};
      
      if (typeof pricesData === 'object') {
        for (const [countryId, serviceData] of Object.entries(pricesData)) {
          const services = serviceData as Record<string, { cost?: number; count?: number }>;
          const serviceCandidates = [service, service.toLowerCase(), service.toUpperCase()];
          let serviceInfo: { cost?: number; count?: number } | undefined;
          
          for (const s of serviceCandidates) {
            if (services[s]) {
              serviceInfo = services[s];
              break;
            }
          }
          
          if (serviceInfo) {
            const realCount = realAvailability[countryId];
            const baseCount = serviceInfo.count || 0;
            const finalCount = realCount !== undefined ? realCount : baseCount;
            
            prices[countryId] = {
              cost: serviceInfo.cost || 0,
              count: finalCount,
              name: countryNamesMap[countryId] || '',
              available_on_onlinesim: isServiceAvailableOnOnlineSim(service) && isCountryAvailableOnOnlineSim(countryId)
            };
          }
        }
      }
      
      console.log(`Found ${Object.keys(prices).length} countries for ${service}`);
      return new Response(JSON.stringify({ 
        prices,
        service_available_on_onlinesim: isServiceAvailableOnOnlineSim(service)
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    return new Response(JSON.stringify({ error: 'Invalid type' }), { 
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
    });
  } catch (e) {
    console.error('sms-metadata error:', e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : 'Unknown error' }), { 
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
    });
  }
});
