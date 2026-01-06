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
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const { data: theme, error } = await supabase
      .from('app_theme')
      .select('*')
      .eq('is_active', true)
      .maybeSingle();

    if (error) throw error;

    // Return default theme if none is active
    if (!theme) {
      return new Response(
        JSON.stringify({
          id: 'default',
          theme_name: 'Original',
          theme_data: {
            bg_color: '#0a0a0a',
            text_color: '#ffffff',
            button_color: '#9b87f5',
            button_text_color: '#ffffff',
            secondary_bg_color: '#1a1a1a',
            colorScheme: 'dark'
          },
          is_active: true
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify(theme),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (e) {
    console.error('public-theme error:', e);
    const errorMessage = e instanceof Error ? e.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
