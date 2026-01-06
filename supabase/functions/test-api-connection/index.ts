import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    let provider = 'sms_activate';
    try {
      const body = await req.json();
      provider = body.provider || 'sms_activate';
    } catch { /* default */ }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');
    const { data: { user } } = await supabaseClient.auth.getUser(token);

    if (!user) {
      throw new Error('Unauthorized');
    }

    const { data: isAdmin } = await supabaseClient.rpc('has_role', {
      _user_id: user.id,
      _role: 'admin'
    });

    if (!isAdmin) {
      throw new Error('Forbidden: Admin access required');
    }

    // Test OnlineSim
    if (provider === 'onlinesim') {
      console.log('Testing OnlineSim API connection...');
      const apiKey = Deno.env.get('ONLINESIM_API_KEY');
      if (!apiKey) {
        return new Response(JSON.stringify({ connected: false, message: 'API key do OnlineSim não configurada' }), 
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }

      const response = await fetch(`https://onlinesim.io/api/getBalance.php?apikey=${apiKey}`);
      const data = await response.json();
      console.log('OnlineSim API response:', JSON.stringify(data));
      
      // response can be 1 (number) or "1" (string) for success
      if ((data.response === 1 || data.response === '1') && data.balance !== undefined) {
        return new Response(JSON.stringify({ connected: true, message: 'Conectado ao OnlineSim', balance: parseFloat(data.balance).toFixed(2) }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
      
      // Map common error codes to messages
      const errorMessages: Record<string, string> = {
        'ACCOUNT_BLOCKED': 'Conta bloqueada',
        'ERROR_WRONG_KEY': 'API key inválida',
        'ERROR_NO_KEY': 'API key não fornecida',
      };
      const errorMsg = typeof data.response === 'string' ? (errorMessages[data.response] || data.response) : `Código: ${data.response}`;
      return new Response(JSON.stringify({ connected: false, message: `Erro OnlineSim: ${errorMsg}` }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // Test HeroSMS (default)
    console.log('Testing HeroSMS API connection...');
    const apiKey = Deno.env.get('HEROSMS_API_KEY');
    if (!apiKey) {
      return new Response(JSON.stringify({ connected: false, message: 'HEROSMS_API_KEY não configurada' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const response = await fetch(`https://hero-sms.com/stubs/handler_api.php?api_key=${apiKey}&action=getBalance`);
    const result = await response.text();

    if (result.includes('ACCESS_BALANCE')) {
      const balance = result.split(':')[1];
      return new Response(JSON.stringify({ connected: true, message: 'Conectado ao HeroSMS', balance: parseFloat(balance).toFixed(2) }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    } else if (result.includes('BAD_KEY')) {
      return new Response(JSON.stringify({ connected: false, message: 'API key inválida' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    
    return new Response(JSON.stringify({ connected: false, message: `Erro: ${result}` }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  } catch (error) {
    console.error('Error testing API:', error);
    return new Response(JSON.stringify({ connected: false, message: error instanceof Error ? error.message : 'Erro desconhecido' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});