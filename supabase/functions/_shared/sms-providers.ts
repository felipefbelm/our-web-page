/**
 * SMS Provider Abstraction Layer
 * Supports HeroSMS (primary) and OnlineSim (backup/alternative)
 */

// Service code mapping between HeroSMS and OnlineSim
// OnlineSim uses different service names than HeroSMS
export const SERVICE_MAPPING: Record<string, { onlinesim: string | null; name: string }> = {
  // Priority services
  'wa': { onlinesim: 'whatsapp', name: 'WhatsApp' },
  'go': { onlinesim: 'google', name: 'Google' },
  'tg': { onlinesim: 'telegram', name: 'Telegram' },
  
  // Social media
  'ig': { onlinesim: 'instagram', name: 'Instagram' },
  'fb': { onlinesim: 'facebook', name: 'Facebook' },
  'tw': { onlinesim: 'twitter', name: 'Twitter/X' },
  'tk': { onlinesim: 'tiktok', name: 'TikTok' },
  'ds': { onlinesim: 'discord', name: 'Discord' },
  'sn': { onlinesim: 'snapchat', name: 'Snapchat' },
  'li': { onlinesim: 'linkedin', name: 'LinkedIn' },
  'pt': { onlinesim: 'pinterest', name: 'Pinterest' },
  
  // Ride sharing / Delivery
  'ub': { onlinesim: 'uber', name: 'Uber' },
  'nv': { onlinesim: 'ninety_nine', name: '99' },
  'if': { onlinesim: 'ifood', name: 'iFood' },
  'ra': { onlinesim: 'rappi', name: 'Rappi' },
  
  // Dating
  'tn': { onlinesim: 'tinder', name: 'Tinder' },
  'bm': { onlinesim: 'bumble', name: 'Bumble' },
  'bd': { onlinesim: 'badoo', name: 'Badoo' },
  
  // Finance
  'mb': { onlinesim: 'mercadobitcoin', name: 'Mercado Bitcoin' },
  'bn': { onlinesim: 'binance', name: 'Binance' },
  'nk': { onlinesim: 'nubank', name: 'Nubank' },
  'pp': { onlinesim: 'paypal', name: 'PayPal' },
  'pc': { onlinesim: 'picpay', name: 'PicPay' },
  
  // E-commerce
  'am': { onlinesim: 'amazon', name: 'Amazon' },
  'ml': { onlinesim: 'mercadolivre', name: 'Mercado Livre' },
  'sh': { onlinesim: 'shopee', name: 'Shopee' },
  'mg': { onlinesim: 'magalu', name: 'Magazine Luiza' },
  'ae': { onlinesim: 'aliexpress', name: 'AliExpress' },
  
  // Communication
  'vi': { onlinesim: 'viber', name: 'Viber' },
  'we': { onlinesim: 'wechat', name: 'WeChat' },
  'lf': { onlinesim: 'line', name: 'Line' },
  'sg': { onlinesim: 'signal', name: 'Signal' },
  
  // Gaming
  'st': { onlinesim: 'steam', name: 'Steam' },
  
  // Streaming
  'nf': { onlinesim: 'netflix', name: 'Netflix' },
  'sp': { onlinesim: 'spotify', name: 'Spotify' },
  'dp': { onlinesim: 'disneyplus', name: 'Disney+' },
  'hb': { onlinesim: 'hbomax', name: 'HBO Max' },
  
  // Microsoft
  'me': { onlinesim: 'microsoft', name: 'Microsoft' },
  'ol': { onlinesim: 'outlook', name: 'Outlook' },
  
  // Others - may not be available on OnlineSim
  'oi': { onlinesim: null, name: 'OLX' },
  'av': { onlinesim: 'avito', name: 'Avito' },
  'ot': { onlinesim: null, name: 'Outros' },
};

// Country mapping: SMS Activate ID -> OnlineSim country code (E.164 without +)
export const COUNTRY_MAPPING: Record<string, { onlinesim: number; name: string }> = {
  '0': { onlinesim: 7, name: 'Russia' },
  '1': { onlinesim: 380, name: 'Ukraine' },
  '2': { onlinesim: 7, name: 'Kazakhstan' },
  '3': { onlinesim: 86, name: 'China' },
  '4': { onlinesim: 63, name: 'Philippines' },
  '5': { onlinesim: 95, name: 'Myanmar' },
  '6': { onlinesim: 62, name: 'Indonesia' },
  '7': { onlinesim: 60, name: 'Malaysia' },
  '10': { onlinesim: 44, name: 'UK' },
  '12': { onlinesim: 1, name: 'USA' },
  '14': { onlinesim: 972, name: 'Israel' },
  '15': { onlinesim: 852, name: 'Hong Kong' },
  '16': { onlinesim: 48, name: 'Poland' },
  '19': { onlinesim: 20, name: 'Egypt' },
  '22': { onlinesim: 91, name: 'India' },
  '31': { onlinesim: 234, name: 'Nigeria' },
  '32': { onlinesim: 1, name: 'Canada' },
  '33': { onlinesim: 212, name: 'Morocco' },
  '34': { onlinesim: 254, name: 'Kenya' },
  '36': { onlinesim: 92, name: 'Pakistan' },
  '37': { onlinesim: 84, name: 'Vietnam' },
  '39': { onlinesim: 351, name: 'Portugal' },
  '43': { onlinesim: 380, name: 'Ukraine (Virtual)' },
  '52': { onlinesim: 52, name: 'Mexico' },
  '53': { onlinesim: 353, name: 'Ireland' },
  '54': { onlinesim: 66, name: 'Thailand' },
  '56': { onlinesim: 40, name: 'Romania' },
  '57': { onlinesim: 57, name: 'Colombia' },
  '58': { onlinesim: 94, name: 'Sri Lanka' },
  '59': { onlinesim: 880, name: 'Bangladesh' },
  '60': { onlinesim: 51, name: 'Peru' },
  '61': { onlinesim: 54, name: 'Argentina' },
  '62': { onlinesim: 90, name: 'Turkey' },
  '63': { onlinesim: 420, name: 'Czech Republic' },
  '67': { onlinesim: 33, name: 'France' },
  '68': { onlinesim: 34, name: 'Spain' },
  '73': { onlinesim: 55, name: 'Brazil' },
  '74': { onlinesim: 46, name: 'Sweden' },
  '77': { onlinesim: 31, name: 'Netherlands' },
  '78': { onlinesim: 593, name: 'Ecuador' },
  '80': { onlinesim: 56, name: 'Chile' },
  '84': { onlinesim: 855, name: 'Cambodia' },
  '85': { onlinesim: 233, name: 'Ghana' },
  '86': { onlinesim: 373, name: 'Moldova' },
  '87': { onlinesim: 49, name: 'Germany' },
  '88': { onlinesim: 39, name: 'Italy' },
  '93': { onlinesim: 998, name: 'Uzbekistan' },
  '94': { onlinesim: 7, name: 'Russia' },
  '95': { onlinesim: 251, name: 'Ethiopia' },
  '115': { onlinesim: 977, name: 'Nepal' },
  '117': { onlinesim: 256, name: 'Uganda' },
  '137': { onlinesim: 503, name: 'El Salvador' },
  '169': { onlinesim: 506, name: 'Costa Rica' },
  '177': { onlinesim: 505, name: 'Nicaragua' },
};

export interface SmsProviderConfig {
  provider: 'herosms' | 'onlinesim';
  apiKey: string;
}

export interface GetNumberResult {
  success: boolean;
  activationId?: string;
  phoneNumber?: string;
  error?: string;
  actualPriceUSD?: number;
}

export interface CheckSmsResult {
  success: boolean;
  status: 'waiting' | 'received' | 'cancelled' | 'error';
  smsCode?: string;
  error?: string;
}

export interface GetPricesResult {
  success: boolean;
  prices?: Record<string, { cost: number; count: number; name?: string }>;
  error?: string;
}

// HeroSMS Provider (API-compatible with SMS-Activate)
export class HeroSmsProvider {
  private apiKey: string;
  private baseUrl = 'https://hero-sms.com/stubs/handler_api.php';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async getNumber(
    serviceCode: string,
    country: string,
    maxPriceUSD: number,
    operator?: string
  ): Promise<GetNumberResult> {
    const operatorParam = operator && operator !== 'any' ? `&operator=${operator}` : '';
    const url = `${this.baseUrl}?api_key=${this.apiKey}&action=getNumber&service=${serviceCode}&country=${country}${operatorParam}&maxPrice=${maxPriceUSD.toFixed(2)}`;
    
    console.log(`[HeroSMS] Getting number: service=${serviceCode}, country=${country}, maxPrice=${maxPriceUSD}`);
    
    const response = await fetch(url);
    const result = await response.text();
    const xPrice = response.headers.get('X-Price');
    
    console.log(`[HeroSMS] Response: ${result}`);
    
    if (result.includes('ACCESS_NUMBER')) {
      const [, activationId, phoneNumber] = result.split(':');
      return {
        success: true,
        activationId,
        phoneNumber,
        actualPriceUSD: xPrice ? parseFloat(xPrice) : undefined,
      };
    }
    
    return {
      success: false,
      error: result,
    };
  }

  async checkSms(activationId: string): Promise<CheckSmsResult> {
    const url = `${this.baseUrl}?api_key=${this.apiKey}&action=getStatus&id=${activationId}`;
    const response = await fetch(url);
    const result = await response.text();
    
    if (result.includes('STATUS_OK')) {
      const [, smsCode] = result.split(':');
      return { success: true, status: 'received', smsCode };
    } else if (result.includes('STATUS_WAIT_CODE')) {
      return { success: true, status: 'waiting' };
    } else if (result.includes('STATUS_CANCEL')) {
      return { success: true, status: 'cancelled' };
    }
    
    return { success: false, status: 'error', error: result };
  }

  async cancelNumber(activationId: string): Promise<boolean> {
    const url = `${this.baseUrl}?api_key=${this.apiKey}&action=setStatus&status=8&id=${activationId}`;
    await fetch(url);
    return true;
  }

  async getPrices(serviceCode: string): Promise<GetPricesResult> {
    const url = `${this.baseUrl}?api_key=${this.apiKey}&action=getPrices&service=${serviceCode}`;
    const response = await fetch(url);
    const text = await response.text();
    
    if (text.includes('BAD_')) {
      return { success: false, error: text };
    }
    
    const data = JSON.parse(text);
    const prices: Record<string, { cost: number; count: number }> = {};
    
    for (const [countryId, services] of Object.entries(data)) {
      const serviceData = (services as any)[serviceCode] || (services as any)[serviceCode.toLowerCase()];
      if (serviceData) {
        prices[countryId] = {
          cost: serviceData.cost || 0,
          count: serviceData.count || 0,
        };
      }
    }
    
    return { success: true, prices };
  }

  async getBalance(): Promise<{ success: boolean; balance?: number; error?: string }> {
    const url = `${this.baseUrl}?api_key=${this.apiKey}&action=getBalance`;
    const response = await fetch(url);
    const result = await response.text();
    
    if (result.includes('ACCESS_BALANCE')) {
      const balance = parseFloat(result.split(':')[1]);
      return { success: true, balance };
    }
    
    return { success: false, error: result };
  }
}

// OnlineSim Provider
export class OnlineSimProvider {
  private apiKey: string;
  private baseUrl = 'https://onlinesim.io/api';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  // Convert SMS Activate service code to OnlineSim service name
  private getOnlineSimService(smsActivateCode: string): string | null {
    const mapping = SERVICE_MAPPING[smsActivateCode.toLowerCase()];
    return mapping?.onlinesim || null;
  }

  // Convert SMS Activate country ID to OnlineSim country code
  private getOnlineSimCountry(smsActivateCountryId: string): number | null {
    const mapping = COUNTRY_MAPPING[smsActivateCountryId];
    return mapping?.onlinesim || null;
  }

  async getNumber(
    serviceCode: string,
    smsActivateCountryId: string,
    maxPriceUSD: number
  ): Promise<GetNumberResult> {
    const onlineSimService = this.getOnlineSimService(serviceCode);
    const onlineSimCountry = this.getOnlineSimCountry(smsActivateCountryId);
    
    if (!onlineSimService) {
      console.log(`[OnlineSim] Service ${serviceCode} not available on OnlineSim`);
      return { success: false, error: 'SERVICE_NOT_AVAILABLE' };
    }
    
    if (!onlineSimCountry) {
      console.log(`[OnlineSim] Country ${smsActivateCountryId} not mapped for OnlineSim`);
      return { success: false, error: 'COUNTRY_NOT_AVAILABLE' };
    }
    
    const url = `${this.baseUrl}/getNum.php?apikey=${this.apiKey}&service=${onlineSimService}&country=${onlineSimCountry}&number=true`;
    
    console.log(`[OnlineSim] Getting number: service=${onlineSimService}, country=${onlineSimCountry}`);
    
    try {
      const response = await fetch(url);
      const data = await response.json();
      
      console.log(`[OnlineSim] Response:`, JSON.stringify(data));
      
      if (data.response === 1 && data.tzid) {
        // OnlineSim returns tzid (operation ID) and optionally the number
        // We need to get the number from getState if not returned
        let phoneNumber = data.number;
        
        if (!phoneNumber) {
          // Fetch state to get the phone number
          const stateUrl = `${this.baseUrl}/getState.php?apikey=${this.apiKey}&tzid=${data.tzid}`;
          const stateResponse = await fetch(stateUrl);
          const stateData = await stateResponse.json();
          
          if (stateData.response === 1 && Array.isArray(stateData) && stateData.length > 0) {
            phoneNumber = stateData[0].number;
          }
        }
        
        return {
          success: true,
          activationId: String(data.tzid),
          phoneNumber: phoneNumber || '',
        };
      }
      
      // Handle error responses
      const errorMessage = typeof data.response === 'string' ? data.response : 'UNKNOWN_ERROR';
      return { success: false, error: errorMessage };
      
    } catch (error) {
      console.error('[OnlineSim] Error:', error);
      return { success: false, error: 'NETWORK_ERROR' };
    }
  }

  async checkSms(tzid: string): Promise<CheckSmsResult> {
    const url = `${this.baseUrl}/getState.php?apikey=${this.apiKey}&tzid=${tzid}&message_to_code=1`;
    
    try {
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.response === 1 && Array.isArray(data) && data.length > 0) {
        const operation = data[0];
        
        // OnlineSim response field values:
        // "TZ_NUM_WAIT" - waiting for SMS
        // "TZ_NUM_ANSWER" - SMS received
        // "TZ_OVER_EMPTY" - expired without SMS
        // "TZ_OVER_OK" - completed successfully
        
        if (operation.response === 'TZ_NUM_ANSWER' && operation.msg) {
          return { 
            success: true, 
            status: 'received', 
            smsCode: operation.msg 
          };
        } else if (operation.response === 'TZ_NUM_WAIT') {
          return { success: true, status: 'waiting' };
        } else if (operation.response === 'TZ_OVER_EMPTY' || operation.response === 'TZ_OVER_OK') {
          return { success: true, status: 'cancelled' };
        }
      }
      
      // Check for waiting status in different format
      if (Array.isArray(data)) {
        for (const op of data) {
          if (op.tzid === parseInt(tzid)) {
            if (op.msg) {
              return { success: true, status: 'received', smsCode: op.msg };
            }
            return { success: true, status: 'waiting' };
          }
        }
      }
      
      return { success: true, status: 'waiting' };
      
    } catch (error) {
      console.error('[OnlineSim] Check SMS Error:', error);
      return { success: false, status: 'error', error: 'NETWORK_ERROR' };
    }
  }

  async cancelNumber(tzid: string): Promise<boolean> {
    // OnlineSim uses setOperationRevise to cancel
    const url = `${this.baseUrl}/setOperationRevise.php?apikey=${this.apiKey}&tzid=${tzid}`;
    
    try {
      await fetch(url);
      return true;
    } catch (error) {
      console.error('[OnlineSim] Cancel Error:', error);
      return false;
    }
  }

  async getPrices(serviceCode: string): Promise<GetPricesResult> {
    const onlineSimService = this.getOnlineSimService(serviceCode);
    
    if (!onlineSimService) {
      return { success: false, error: 'SERVICE_NOT_AVAILABLE' };
    }
    
    const url = `${this.baseUrl}/getTariffs.php?apikey=${this.apiKey}&filter_service=${onlineSimService}`;
    
    try {
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.response !== 1) {
        return { success: false, error: 'API_ERROR' };
      }
      
      // Convert OnlineSim format to our format
      const prices: Record<string, { cost: number; count: number; name?: string }> = {};
      
      // OnlineSim returns services grouped by country
      // We need to convert their country codes back to SMS Activate IDs
      for (const [smsActivateId, mapping] of Object.entries(COUNTRY_MAPPING)) {
        const onlineSimCountry = mapping.onlinesim;
        
        // Look for this country in the services
        if (data.services) {
          for (const [serviceName, serviceData] of Object.entries(data.services as Record<string, any>)) {
            if (serviceName.toLowerCase() === onlineSimService.toLowerCase()) {
              // Check if this service is available for this country
              // OnlineSim getTariffs doesn't filter by country, so we need to check availability
              prices[smsActivateId] = {
                cost: parseFloat(serviceData.price) || 0,
                count: serviceData.count || 0,
                name: mapping.name,
              };
            }
          }
        }
      }
      
      return { success: true, prices };
      
    } catch (error) {
      console.error('[OnlineSim] Get Prices Error:', error);
      return { success: false, error: 'NETWORK_ERROR' };
    }
  }

  async getBalance(): Promise<{ success: boolean; balance?: number; error?: string }> {
    const url = `${this.baseUrl}/getBalance.php?apikey=${this.apiKey}`;
    
    try {
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.response === 1 && typeof data.balance !== 'undefined') {
        return { success: true, balance: parseFloat(data.balance) };
      }
      
      return { success: false, error: data.response || 'UNKNOWN_ERROR' };
    } catch (error) {
      console.error('[OnlineSim] Get Balance Error:', error);
      return { success: false, error: 'NETWORK_ERROR' };
    }
  }
}

// Provider Factory
export function createSmsProvider(config: SmsProviderConfig): HeroSmsProvider | OnlineSimProvider {
  if (config.provider === 'onlinesim') {
    return new OnlineSimProvider(config.apiKey);
  }
  return new HeroSmsProvider(config.apiKey);
}

// Check if a service is available on OnlineSim
export function isServiceAvailableOnOnlineSim(serviceCode: string): boolean {
  const mapping = SERVICE_MAPPING[serviceCode.toLowerCase()];
  return mapping?.onlinesim !== null && mapping?.onlinesim !== undefined;
}

// Check if a country is available on OnlineSim
export function isCountryAvailableOnOnlineSim(smsActivateCountryId: string): boolean {
  return COUNTRY_MAPPING[smsActivateCountryId] !== undefined;
}
